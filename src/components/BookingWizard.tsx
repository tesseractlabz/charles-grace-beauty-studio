"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  UserCheck,
} from "lucide-react";
import {
  format12HourTime,
  formatDisplayDate,
  formatLkr,
} from "@/lib/colombo-time";
import type {
  Appointment,
  AvailableSlot,
  Service,
  StaffMember,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export function BookingWizard({
  services,
  staff,
  initialServiceId,
  colomboToday,
}: {
  services: Service[];
  staff: StaffMember[];
  initialServiceId?: string;
  colomboToday: string;
}) {
  const [mode, setMode] = useState<"book" | "manage">("book");
  const [step, setStep] = useState(1);

  const defaultService =
    services.find((s) => s.id === initialServiceId) || services[0];

  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    defaultService?.id || ""
  );
  const [selectedStaffId, setSelectedStaffId] = useState<string>("any");
  const [appointmentDate, setAppointmentDate] = useState<string>(colomboToday);
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [holidayTitle, setHolidayTitle] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string>("");

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedAppt, setConfirmedAppt] = useState<Appointment | null>(null);

  // Manage existing booking state
  const [lookupRef, setLookupRef] = useState("");
  const [lookupContact, setLookupContact] = useState("");
  const [lookupResult, setLookupResult] = useState<Appointment | null>(null);
  const [lookupError, setLookupError] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState(colomboToday);
  const [rescheduleSlots, setRescheduleSlots] = useState<AvailableSlot[]>([]);
  const [rescheduleHoliday, setRescheduleHoliday] = useState<string | null>(null);
  const [rescheduleLoadingSlots, setRescheduleLoadingSlots] = useState(false);
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [serviceCatFilter, setServiceCatFilter] = useState<string>("all");

  const serviceCategoryOptions = Array.from(
    new Map(
      services
        .filter((s) => s.categorySlug && s.categoryName)
        .map((s) => [s.categorySlug!, s.categoryName!])
    ).entries()
  );

  const visibleServices =
    serviceCatFilter === "all"
      ? services
      : services.filter((s) => s.categorySlug === serviceCatFilter);

  const selectedService = services.find((s) => s.id === selectedServiceId);
  const selectedStaffObj = staff.find((s) => s.id === selectedStaffId);

  async function fetchSlots(
    date: string,
    srvId: string,
    stfId: string
  ): Promise<void> {
    if (!date || !srvId) return;
    setLoadingSlots(true);
    setErrorMsg("");
    try {
      const res = await fetch(
        `/api/availability?date=${encodeURIComponent(date)}&serviceId=${encodeURIComponent(srvId)}&staffId=${encodeURIComponent(stfId)}`
      );
      const data = await res.json();
      if (data.isHoliday) {
        setHolidayTitle(data.holidayTitle || "Studio Holiday");
        setSlots([]);
      } else {
        setHolidayTitle(null);
        setSlots(data.slots || []);
      }
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }

  function goToStep(nextStep: number) {
    setStep(nextStep);
    if (nextStep === 4) {
      void fetchSlots(appointmentDate, selectedServiceId, selectedStaffId);
    }
  }

  async function handleConfirmBooking() {
    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedServiceId,
          staffId: selectedStaffId,
          appointmentDate,
          startTime: selectedTime,
          customerName,
          customerPhone,
          customerEmail,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.error || "Unable to reserve this slot. Please pick another time."
        );
        if (res.status === 409) {
          setStep(4);
          void fetchSlots(appointmentDate, selectedServiceId, selectedStaffId);
        }
        return;
      }
      setConfirmedAppt(data.appointment);
      setStep(7);
    } catch {
      setErrorMsg("Network error. Please call 077 625 8462.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLookup(
    action: "view" | "cancel" | "reschedule",
    extra?: { newDate?: string; newTime?: string }
  ) {
    setLookupLoading(true);
    setLookupError("");
    try {
      const res = await fetch("/api/bookings/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingRef: lookupRef,
          contact: lookupContact,
          action,
          ...extra,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || "Lookup failed.");
        return;
      }
      setLookupResult(data.appointment);
      if (action === "view" && data.appointment) {
        setRescheduleDate(data.appointment.appointmentDate);
        setRescheduleTime("");
        setRescheduleLoadingSlots(true);
        try {
          const avRes = await fetch(
            `/api/availability?date=${encodeURIComponent(data.appointment.appointmentDate)}&serviceId=${encodeURIComponent(data.appointment.serviceId)}&staffId=${encodeURIComponent(data.appointment.staffId)}`
          );
          const avData = await avRes.json();
          setRescheduleHoliday(avData.isHoliday ? avData.holidayTitle || "Studio Holiday" : null);
          setRescheduleSlots(avData.slots || []);
        } finally {
          setRescheduleLoadingSlots(false);
        }
      }
    } catch {
      setLookupError("Network error while retrieving appointment.");
    } finally {
      setLookupLoading(false);
    }
  }

  async function loadRescheduleSlots(newDate: string) {
    setRescheduleDate(newDate);
    setRescheduleTime("");
    if (!lookupResult) return;
    setRescheduleLoadingSlots(true);
    try {
      const res = await fetch(
        `/api/availability?date=${encodeURIComponent(newDate)}&serviceId=${encodeURIComponent(lookupResult.serviceId)}&staffId=${encodeURIComponent(lookupResult.staffId)}`
      );
      const data = await res.json();
      setRescheduleHoliday(data.isHoliday ? data.holidayTitle || "Studio Holiday" : null);
      setRescheduleSlots(data.slots || []);
    } finally {
      setRescheduleLoadingSlots(false);
    }
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-6">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode("book")}
            className={cn(
              "px-5 py-2.5 rounded-sm font-label text-label-md transition-colors cursor-pointer",
              mode === "book"
                ? "bg-deep-burgundy text-warm-ivory"
                : "bg-surface-container-low text-deep-burgundy border border-outline-variant"
            )}
          >
            New Appointment
          </button>
          <button
            type="button"
            onClick={() => setMode("manage")}
            className={cn(
              "px-5 py-2.5 rounded-sm font-label text-label-md transition-colors cursor-pointer",
              mode === "manage"
                ? "bg-deep-burgundy text-warm-ivory"
                : "bg-surface-container-low text-deep-burgundy border border-outline-variant"
            )}
          >
            Reschedule / Cancel Existing
          </button>
        </div>
        <span className="font-label text-label-md text-on-surface-variant tabular-nums">
          All times in Sri Lanka Time (Asia/Colombo)
        </span>
      </div>

      {mode === "manage" ? (
        <section className="bg-surface-container-low border border-outline-variant rounded-sm p-6 sm:p-8 flex flex-col gap-6 max-w-2xl">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-deep-burgundy">
              Manage Your Reservation
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Enter your booking reference (e.g., CG-2026-1234) and the email or phone number used when booking.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-deep-burgundy">
                Booking Reference
              </span>
              <input
                type="text"
                value={lookupRef}
                onChange={(e) => setLookupRef(e.target.value)}
                placeholder="CG-2026-XXXX"
                className="px-4 py-3 rounded-sm bg-surface border border-outline-variant text-body-md uppercase tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-deep-burgundy">
                Email or Phone
              </span>
              <input
                type="text"
                value={lookupContact}
                onChange={(e) => setLookupContact(e.target.value)}
                placeholder="you@example.com or 077..."
                className="px-4 py-3 rounded-sm bg-surface border border-outline-variant text-body-md"
              />
            </label>
          </div>
          <div>
            <button
              type="button"
              disabled={lookupLoading}
              onClick={() => handleLookup("view")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-md cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{lookupLoading ? "Searching..." : "Find Booking"}</span>
            </button>
          </div>

          {lookupError && (
            <p className="font-body text-body-sm text-error flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{lookupError}</span>
            </p>
          )}

          {lookupResult && (
            <div className="border-t border-outline-variant pt-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    {lookupResult.bookingRef}
                  </span>
                  <h3 className="font-headline text-headline-md text-deep-burgundy">
                    {lookupResult.serviceTitle}
                  </h3>
                </div>
                <span
                  className={cn(
                    "px-3 py-1 rounded-full font-label text-label-md uppercase",
                    lookupResult.status === "confirmed"
                      ? "bg-success text-on-success"
                      : lookupResult.status === "pending"
                        ? "bg-warning text-on-warning"
                        : "bg-error text-on-error"
                  )}
                >
                  {lookupResult.status}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-body-sm">
                <div>
                  <span className="text-on-surface-variant">Specialist:</span>{" "}
                  <strong className="text-deep-burgundy">
                    {lookupResult.staffName}
                  </strong>
                </div>
                <div className="tabular-nums">
                  <span className="text-on-surface-variant">Date &amp; Time:</span>{" "}
                  <strong className="text-deep-burgundy">
                    {formatDisplayDate(lookupResult.appointmentDate)} •{" "}
                    {format12HourTime(lookupResult.startTime)}
                  </strong>
                </div>
              </div>

              {lookupResult.status !== "cancelled" &&
                lookupResult.status !== "completed" &&
                lookupResult.status !== "rejected" && (
                  <div className="bg-surface border border-outline-variant rounded-sm p-4 flex flex-col gap-4">
                    <span className="font-label text-label-md text-deep-burgundy">
                      Reschedule to a New Date/Time
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="date"
                        min={colomboToday}
                        value={rescheduleDate}
                        onChange={(e) => loadRescheduleSlots(e.target.value)}
                        className="px-3 py-2.5 rounded-sm bg-surface-container-low border border-outline-variant tabular-nums"
                      />
                      <select
                        value={rescheduleTime}
                        onChange={(e) => setRescheduleTime(e.target.value)}
                        disabled={rescheduleLoadingSlots || rescheduleSlots.length === 0}
                        className="px-3 py-2.5 rounded-sm bg-surface-container-low border border-outline-variant tabular-nums"
                      >
                        <option value="">
                          {rescheduleLoadingSlots
                            ? "Loading open slots..."
                            : rescheduleHoliday
                              ? `Closed — ${rescheduleHoliday}`
                              : rescheduleSlots.length === 0
                                ? "No open slots on this date"
                                : "Select open time slot"}
                        </option>
                        {rescheduleSlots.map((sl) => (
                          <option key={sl.startTime} value={sl.startTime}>
                            {sl.displayLabel}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={!rescheduleTime || lookupLoading}
                        onClick={() =>
                          handleLookup("reschedule", {
                            newDate: rescheduleDate,
                            newTime: rescheduleTime,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood disabled:opacity-50 font-label text-label-md cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span>Save New Time</span>
                      </button>
                      <button
                        type="button"
                        disabled={lookupLoading}
                        onClick={() => handleLookup("cancel")}
                        className="px-5 py-2.5 rounded-sm border border-error text-error hover:bg-error hover:text-white font-label text-label-md transition-colors cursor-pointer"
                      >
                        Cancel Appointment
                      </button>
                    </div>
                  </div>
                )}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* 7-Step Progress Bar */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md uppercase tracking-widest text-oxblood">
                7-Step Studio Reservation
              </span>
              <span className="font-label text-label-md px-3.5 py-1.5 rounded-sm bg-surface-container-low border border-outline-variant text-deep-burgundy tabular-nums">
                Step {step} of 7
              </span>
            </div>
            <div className="grid grid-cols-7 gap-2" aria-label="Booking progress">
              {[1, 2, 3, 4, 5, 6, 7].map((idx) => (
                <div
                  key={idx}
                  className={cn(
                    "h-1.5 rounded-full transition-colors duration-300",
                    idx <= step ? "bg-deep-burgundy" : "bg-surface-container"
                  )}
                />
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="bg-error/10 border border-error/40 text-error rounded-sm px-5 py-3.5 flex items-center gap-2.5 text-body-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Step 1: Select Service */}
          {step === 1 && (
            <section className="flex flex-col gap-6">
              <h2 className="font-headline text-headline-lg text-deep-burgundy">
                1. Select a Service
              </h2>
              {serviceCategoryOptions.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setServiceCatFilter("all")}
                    className={cn(
                      "px-3.5 py-1.5 rounded-sm font-label text-label-sm uppercase tracking-wider cursor-pointer transition-colors",
                      serviceCatFilter === "all"
                        ? "bg-deep-burgundy text-warm-ivory"
                        : "bg-surface-container-low text-deep-burgundy border border-outline-variant hover:border-champagne-gold"
                    )}
                  >
                    All ({services.length})
                  </button>
                  {serviceCategoryOptions.map(([slug, name]) => (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => setServiceCatFilter(slug)}
                      className={cn(
                        "px-3.5 py-1.5 rounded-sm font-label text-label-sm uppercase tracking-wider cursor-pointer transition-colors",
                        serviceCatFilter === slug
                          ? "bg-deep-burgundy text-warm-ivory"
                          : "bg-surface-container-low text-deep-burgundy border border-outline-variant hover:border-champagne-gold"
                      )}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleServices.map((srv) => {
                  const selected = srv.id === selectedServiceId;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => {
                        if (srv.id !== selectedServiceId) {
                          setSelectedServiceId(srv.id);
                          setSelectedTime("");
                        }
                      }}
                      className={cn(
                        "text-left p-5 rounded-sm transition-all cursor-pointer flex flex-col gap-2 bg-surface-container-low",
                        selected
                          ? "border-2 border-deep-burgundy shadow-sm"
                          : "border border-outline-variant hover:border-champagne-gold"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-headline text-headline-md text-deep-burgundy">
                          {srv.title}
                        </span>
                        <span className="font-title text-title-md text-oxblood shrink-0 tabular-nums">
                          {formatLkr(srv.priceLkr, srv.isPlaceholderPrice)}
                        </span>
                      </div>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {srv.categoryName} • {srv.durationMinutes} mins
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  disabled={!selectedServiceId}
                  onClick={() => setStep(2)}
                  className="px-7 py-3.5 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-lg cursor-pointer"
                >
                  Continue to Specialist
                </button>
              </div>
            </section>
          )}

          {/* Step 2: Select Staff (Optional) */}
          {step === 2 && (
            <section className="flex flex-col gap-6">
              <h2 className="font-headline text-headline-lg text-deep-burgundy">
                2. Select a Specialist (Optional)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => {
                    if (selectedStaffId !== "any") {
                      setSelectedStaffId("any");
                      setSelectedTime("");
                    }
                  }}
                  className={cn(
                    "text-left p-5 rounded-sm bg-surface-container-low flex flex-col gap-2 cursor-pointer",
                    selectedStaffId === "any"
                      ? "border-2 border-deep-burgundy"
                      : "border border-outline-variant hover:border-champagne-gold"
                  )}
                >
                  <span className="font-title text-title-lg text-deep-burgundy">
                    Any Available Specialist
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Maximizes open slots across our Colombo 6 team
                  </span>
                </button>
                {staff.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      if (selectedStaffId !== st.id) {
                        setSelectedStaffId(st.id);
                        setSelectedTime("");
                      }
                    }}
                    className={cn(
                      "text-left p-5 rounded-sm bg-surface-container-low flex flex-col gap-2 cursor-pointer",
                      selectedStaffId === st.id
                        ? "border-2 border-deep-burgundy"
                        : "border border-outline-variant hover:border-champagne-gold"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {st.avatarUrl && (
                        <img
                          src={st.avatarUrl}
                          alt={st.name}
                          className="w-10 h-10 rounded-full object-cover border border-champagne-gold/50 shrink-0"
                        />
                      )}
                      <div>
                        <span className="font-title text-title-lg text-deep-burgundy block leading-snug">
                          {st.name}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant block">
                          {st.roleTitle}
                        </span>
                      </div>
                    </div>
                    {st.specialty && (
                      <span className="font-label text-label-sm uppercase tracking-wider text-rosewood">
                        {st.specialty}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-6 py-3 rounded-sm border border-deep-burgundy text-deep-burgundy font-label text-label-lg cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-7 py-3.5 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-lg cursor-pointer"
                >
                  Choose Date
                </button>
              </div>
            </section>
          )}

          {/* Step 3: Choose Date */}
          {step === 3 && (
            <section className="flex flex-col gap-6">
              <h2 className="font-headline text-headline-lg text-deep-burgundy">
                3. Choose an Available Date
              </h2>
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-6 max-w-md flex flex-col gap-4">
                <label className="flex flex-col gap-2">
                  <span className="font-label text-label-md text-deep-burgundy flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-rosewood" />
                    <span>Preferred Date (Asia/Colombo)</span>
                  </span>
                  <input
                    type="date"
                    min={colomboToday}
                    value={appointmentDate}
                    onChange={(e) => {
                      setAppointmentDate(e.target.value);
                      setSelectedTime("");
                    }}
                    className="px-4 py-3 rounded-sm bg-surface border border-outline-variant text-body-md text-on-surface tabular-nums focus:border-deep-burgundy focus:outline-none"
                  />
                </label>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Salon holidays, non-working Mondays, and already reserved slots are automatically blocked by server validation.
                </p>
              </div>
              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-3 rounded-sm border border-deep-burgundy text-deep-burgundy font-label text-label-lg cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={!appointmentDate}
                  onClick={() => goToStep(4)}
                  className="px-7 py-3.5 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-lg cursor-pointer"
                >
                  View Available Slots
                </button>
              </div>
            </section>
          )}

          {/* Step 4: Live Time Slots */}
          {step === 4 && (
            <section className="flex flex-col gap-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-headline text-headline-lg text-deep-burgundy">
                  4. Select an Available Time Slot
                </h2>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {formatDisplayDate(appointmentDate)} • {selectedService?.durationMinutes} mins
                </span>
              </div>

              {loadingSlots ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-12 rounded-sm bg-surface-container animate-pulse"
                    />
                  ))}
                </div>
              ) : holidayTitle ? (
                <div className="bg-surface-container-low border border-outline-variant rounded-sm p-6">
                  <p className="font-headline text-headline-md text-deep-burgundy">
                    Studio Closed — {holidayTitle}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">
                    Please go back and select another date.
                  </p>
                </div>
              ) : slots.length === 0 ? (
                <div className="bg-surface-container-low border border-outline-variant rounded-sm p-6">
                  <p className="font-headline text-headline-md text-deep-burgundy">
                    No open time slots on this date
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">
                    Note that Mondays are reserved for private bridal bookings only. Please select Tuesday–Sunday or try &quot;Any Available Specialist&quot;.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                  {slots.map((slot) => {
                    const active = selectedTime === slot.startTime;
                    return (
                      <button
                        key={slot.startTime}
                        type="button"
                        onClick={() => setSelectedTime(slot.startTime)}
                        className={cn(
                          "py-3.5 px-4 rounded-sm font-label text-label-md transition-colors cursor-pointer flex flex-col items-center gap-0.5",
                          active
                            ? "bg-deep-burgundy text-warm-ivory border border-deep-burgundy"
                            : "bg-surface-container-low text-deep-burgundy border border-outline-variant hover:border-champagne-gold"
                        )}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {slot.displayLabel}
                        </span>
                        {selectedStaffId === "any" && (
                          <span
                            className={cn(
                              "text-[11px]",
                              active
                                ? "text-champagne-gold"
                                : "text-on-surface-variant"
                            )}
                          >
                            {slot.staffName.split(" ")[0]}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-3 rounded-sm border border-deep-burgundy text-deep-burgundy font-label text-label-lg cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={!selectedTime}
                  onClick={() => setStep(5)}
                  className="px-7 py-3.5 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood disabled:opacity-50 font-label text-label-lg cursor-pointer"
                >
                  Your Details
                </button>
              </div>
            </section>
          )}

          {/* Step 5: Customer Information */}
          {step === 5 && (
            <section className="flex flex-col gap-6">
              <h2 className="font-headline text-headline-lg text-deep-burgundy">
                5. Your Contact Details
              </h2>
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-deep-burgundy">
                    Full name *
                  </span>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nadeesha Perera"
                    className="px-4 py-3 rounded-sm bg-surface border border-outline-variant text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-deep-burgundy">
                    Phone number *
                  </span>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="077 000 0000"
                    className="px-4 py-3 rounded-sm bg-surface border border-outline-variant text-body-md tabular-nums"
                  />
                </label>
                <label className="md:col-span-2 flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-deep-burgundy">
                    Email address *
                  </span>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="px-4 py-3 rounded-sm bg-surface border border-outline-variant text-body-md"
                  />
                </label>
                <label className="md:col-span-2 flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-deep-burgundy">
                    Notes or Preferences (optional)
                  </span>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Bridal saree draping notes, allergies, or preferred look..."
                    className="px-4 py-3 rounded-sm bg-surface border border-outline-variant text-body-md"
                  />
                </label>
              </div>
              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-6 py-3 rounded-sm border border-deep-burgundy text-deep-burgundy font-label text-label-lg cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={
                    customerName.trim().length < 2 ||
                    customerPhone.trim().length < 7 ||
                    !customerEmail.includes("@")
                  }
                  onClick={() => setStep(6)}
                  className="px-7 py-3.5 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood disabled:opacity-50 font-label text-label-lg cursor-pointer"
                >
                  Review Booking
                </button>
              </div>
            </section>
          )}

          {/* Step 6: Review Details */}
          {step === 6 && selectedService && (
            <section className="flex flex-col gap-6">
              <h2 className="font-headline text-headline-lg text-deep-burgundy">
                6. Review Booking Summary
              </h2>
              <div className="bg-surface-container-low border border-outline-variant rounded-sm p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <span className="font-label text-label-md uppercase text-on-surface-variant">
                    Service
                  </span>
                  <p className="font-headline text-headline-md text-deep-burgundy mt-1">
                    {selectedService.title}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {selectedService.durationMinutes} minutes
                  </p>
                </div>
                <div>
                  <span className="font-label text-label-md uppercase text-on-surface-variant">
                    Specialist
                  </span>
                  <p className="font-title text-title-md text-deep-burgundy mt-1 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-rosewood" />
                    <span>
                      {selectedStaffObj?.name || "Any Available Specialist"}
                    </span>
                  </p>
                </div>
                <div>
                  <span className="font-label text-label-md uppercase text-on-surface-variant">
                    Date &amp; Time (Asia/Colombo)
                  </span>
                  <p className="font-title text-title-md text-deep-burgundy mt-1 tabular-nums">
                    {formatDisplayDate(appointmentDate)} •{" "}
                    {format12HourTime(selectedTime)}
                  </p>
                </div>
                <div>
                  <span className="font-label text-label-md uppercase text-on-surface-variant">
                    Estimated Studio Rate
                  </span>
                  <p className="font-title text-title-md text-oxblood mt-1 tabular-nums">
                    {formatLkr(
                      selectedService.priceLkr,
                      selectedService.isPlaceholderPrice
                    )}{" "}
                    (Pay at Studio)
                  </p>
                </div>
                <div className="sm:col-span-2 border-t border-outline-variant pt-4 text-body-sm text-on-surface-variant">
                  Guest: <strong className="text-deep-burgundy">{customerName}</strong> •{" "}
                  {customerPhone} • {customerEmail}
                </div>
              </div>
              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="px-6 py-3 rounded-sm border border-deep-burgundy text-deep-burgundy font-label text-label-lg cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmBooking}
                  className="px-7 py-3.5 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood disabled:opacity-60 font-label text-label-lg cursor-pointer"
                >
                  {submitting ? "Confirming..." : "Confirm Appointment"}
                </button>
              </div>
            </section>
          )}

          {/* Step 7: Confirmation */}
          {step === 7 && confirmedAppt && (
            <section className="bg-deep-burgundy text-warm-ivory border border-champagne-gold rounded-sm p-8 lg:p-10 flex flex-col gap-5">
              <div className="flex items-center gap-3 text-champagne-gold">
                <CheckCircle2 className="w-7 h-7" />
                <span className="font-label text-label-md uppercase tracking-widest">
                  {confirmedAppt.status === "confirmed"
                    ? "Appointment Confirmed"
                    : "Booking Request Received"}
                </span>
              </div>
              <h2 className="font-display text-display-md-mobile md:text-display-md text-warm-ivory">
                We Look Forward to Welcoming You
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-primary-container/60 border border-champagne-gold/30 rounded-sm p-5 text-body-md">
                <div>
                  <span className="text-champagne-gold text-xs uppercase font-label">
                    Booking Reference
                  </span>
                  <p className="font-title text-title-lg text-warm-ivory tabular-nums">
                    {confirmedAppt.bookingRef}
                  </p>
                </div>
                <div>
                  <span className="text-champagne-gold text-xs uppercase font-label">
                    Status
                  </span>
                  <p className="font-title text-title-lg text-warm-ivory capitalize">
                    {confirmedAppt.status}
                  </p>
                </div>
                <div>
                  <span className="text-champagne-gold text-xs uppercase font-label">
                    Service &amp; Specialist
                  </span>
                  <p className="text-warm-ivory/90">
                    {confirmedAppt.serviceTitle} • {confirmedAppt.staffName}
                  </p>
                </div>
                <div className="tabular-nums">
                  <span className="text-champagne-gold text-xs uppercase font-label">
                    Date &amp; Time (Asia/Colombo)
                  </span>
                  <p className="text-warm-ivory/90">
                    {formatDisplayDate(confirmedAppt.appointmentDate)} •{" "}
                    {format12HourTime(confirmedAppt.startTime)}
                  </p>
                </div>
              </div>
              <p className="font-body text-body-sm text-on-primary-container">
                No. 77B, Manning Place, Wellawatte, Colombo 6 • Questions? Call 077 625 8462. Save your booking reference to reschedule or cancel online anytime.
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-sm bg-champagne-gold text-on-accent font-label text-label-lg hover:bg-warm-ivory transition-colors"
                >
                  Return to Studio Home
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedAppt(null);
                    setSelectedTime("");
                    setStep(1);
                  }}
                  className="px-6 py-3 rounded-sm border border-champagne-gold/50 text-warm-ivory font-label text-label-lg hover:bg-oxblood cursor-pointer"
                >
                  Book Another Service
                </button>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
