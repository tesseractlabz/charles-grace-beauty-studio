"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import type { Review, Service } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ReviewsClient({
  initialReviews,
  stats,
  services,
}: {
  initialReviews: Review[];
  stats: {
    totalApproved: number;
    averageRating: number;
    distribution: Record<number, number>;
  };
  services: Service[];
}) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [bookingRef, setBookingRef] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage("");
    setIsError(false);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          serviceId: serviceId || null,
          bookingRef,
          rating,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setIsError(true);
        setMessage(data.error || "Unable to submit review.");
        return;
      }
      setMessage(
        data.message ||
          "Thank you. Your reflection has been submitted for owner verification."
      );
      setCustomerName("");
      setCustomerEmail("");
      setServiceId("");
      setBookingRef("");
      setRating(5);
      setComment("");
    } catch {
      setIsError(true);
      setMessage("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
      {/* Left: Verified Rating Statistics & Approved Reviews */}
      <div className="lg:col-span-7 flex flex-col gap-8">
        <div className="bg-surface-container-low border border-outline-variant rounded-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
              Verified Studio Rating
            </span>
            <div className="flex items-baseline gap-3">
              <span className="font-display text-display-md text-deep-burgundy tabular-nums">
                {stats.totalApproved > 0 ? stats.averageRating.toFixed(1) : "—"}
              </span>
              <span className="font-body text-body-md text-on-surface-variant">
                / 5.0 ({stats.totalApproved} verified{" "}
                {stats.totalApproved === 1 ? "review" : "reviews"})
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 min-w-[180px]">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = stats.distribution[star] || 0;
              const pct =
                stats.totalApproved > 0
                  ? Math.round((count / stats.totalApproved) * 100)
                  : 0;
              return (
                <div
                  key={star}
                  className="flex items-center gap-2 text-xs font-label text-on-surface-variant tabular-nums"
                >
                  <span className="w-6">{star}★</span>
                  <div className="flex-1 h-1.5 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-champagne-gold"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-6 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {initialReviews.length === 0 ? (
          <div className="bg-surface-container-low border border-outline-variant rounded-sm p-10 text-center flex flex-col items-center gap-3">
            <div className="flex items-center gap-1 text-champagne-gold">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="w-5 h-5 fill-champagne-gold/30" />
              ))}
            </div>
            <h2 className="font-headline text-headline-md text-deep-burgundy">
              Only Genuine Client Reflections
            </h2>
            <p className="font-body text-body-md text-on-surface-variant max-w-md">
              We never publish fabricated testimonials. Verified reviews from Charles &amp; Grace guests appear here once reviewed and approved by the studio owner.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {initialReviews.map((rev) => (
              <article
                key={rev.id}
                className="bg-surface-container-low border border-outline-variant rounded-sm p-6 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-champagne-gold">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={cn(
                          "w-4 h-4",
                          n <= rev.rating
                            ? "fill-champagne-gold text-champagne-gold"
                            : "text-outline-variant"
                        )}
                      />
                    ))}
                  </div>
                  {rev.serviceTitle && (
                    <span className="font-label text-label-sm uppercase tracking-wider text-rosewood">
                      {rev.serviceTitle}
                    </span>
                  )}
                </div>
                <p className="font-body text-body-md text-on-surface leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
                <div className="flex items-center justify-between text-body-sm text-on-surface-variant pt-1">
                  <strong className="text-deep-burgundy font-title">
                    {rev.customerName}
                  </strong>
                  <span className="tabular-nums">
                    {rev.createdAt.slice(0, 10)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Right: Submit a Review Form */}
      <div className="lg:col-span-5 bg-surface-container-low border border-outline-variant rounded-sm p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md uppercase tracking-widest text-rosewood">
            Share Your Experience
          </span>
          <h2 className="font-headline text-headline-md text-deep-burgundy">
            Write a Studio Review
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            All submissions are moderated by the owner to ensure authenticity.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-deep-burgundy">
              Your Rating *
            </span>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={`Rate ${n} stars`}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={cn(
                      "w-7 h-7 transition-colors",
                      n <= rating
                        ? "fill-champagne-gold text-champagne-gold"
                        : "text-outline-variant"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-deep-burgundy">
              Your Name *
            </span>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Your name"
              className="px-4 py-2.5 rounded-sm bg-surface border border-outline-variant text-body-md"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-deep-burgundy">
              Service Experienced (optional)
            </span>
            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="px-4 py-2.5 rounded-sm bg-surface border border-outline-variant text-body-md"
            >
              <option value="">General Studio Visit</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-deep-burgundy">
              Booking Reference (optional)
            </span>
            <input
              type="text"
              value={bookingRef}
              onChange={(e) => setBookingRef(e.target.value)}
              placeholder="CG-2026-XXXX"
              className="px-4 py-2.5 rounded-sm bg-surface border border-outline-variant text-body-md uppercase tabular-nums"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-deep-burgundy">
              Your Reflection *
            </span>
            <textarea
              rows={4}
              required
              minLength={10}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share how your appointment felt..."
              className="px-4 py-2.5 rounded-sm bg-surface border border-outline-variant text-body-md resize-none"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-lg transition-colors cursor-pointer"
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>

          {message && (
            <p
              className={cn(
                "font-body text-body-sm",
                isError ? "text-error" : "text-success"
              )}
            >
              {message}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
