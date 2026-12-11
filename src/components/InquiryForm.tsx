"use client";

import { useState } from "react";

export function InquiryForm() {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Unable to send your message right now.");
        return;
      }
      setStatus("success");
      setFeedback(
        "Thank you. Your inquiry has been received by Charles & Grace Beauty Studio."
      );
      setCustomerName("");
      setCustomerPhone("");
      setCustomerEmail("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback("Network error. Please call us on 077 625 8462.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-deep-burgundy">
          Full name *
        </span>
        <input
          type="text"
          required
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder="Your full name"
          className="w-full px-0 py-3 bg-transparent border-0 border-b border-outline-variant text-body-md text-on-surface focus:border-deep-burgundy focus:ring-0 focus:outline-none"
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
          className="w-full px-0 py-3 bg-transparent border-0 border-b border-outline-variant text-body-md text-on-surface tabular-nums focus:border-deep-burgundy focus:ring-0 focus:outline-none"
        />
      </label>

      <label className="sm:col-span-2 flex flex-col gap-1.5">
        <span className="font-label text-label-md text-deep-burgundy">
          Email address (optional)
        </span>
        <input
          type="email"
          value={customerEmail}
          onChange={(e) => setCustomerEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full px-0 py-3 bg-transparent border-0 border-b border-outline-variant text-body-md text-on-surface focus:border-deep-burgundy focus:ring-0 focus:outline-none"
        />
      </label>

      <label className="sm:col-span-2 flex flex-col gap-1.5">
        <span className="font-label text-label-md text-deep-burgundy">
          Message *
        </span>
        <textarea
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your bridal date, private booking, or service question..."
          className="w-full px-0 py-3 bg-transparent border-0 border-b border-outline-variant text-body-md text-on-surface focus:border-deep-burgundy focus:ring-0 focus:outline-none resize-none"
        />
      </label>

      <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center justify-center px-7 py-3.5 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood disabled:opacity-60 font-label text-label-lg transition-colors cursor-pointer"
        >
          {status === "submitting" ? "Sending..." : "Send Message"}
        </button>

        {feedback && (
          <p
            role="status"
            className={`font-body text-body-sm ${
              status === "success" ? "text-success" : "text-error"
            }`}
          >
            {feedback}
          </p>
        )}
      </div>
    </form>
  );
}
