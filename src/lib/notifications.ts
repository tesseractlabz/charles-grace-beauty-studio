export interface EmailDispatchResult {
  status: "sent" | "queued" | "failed";
  error?: string;
}

/**
 * Sends a transactional notification email via Resend when RESEND_API_KEY
 * is configured; otherwise leaves the record as "queued" in the studio log.
 */
export async function dispatchEmailNotification(input: {
  to: string;
  subject: string;
  message: string;
}): Promise<EmailDispatchResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { status: "queued" };
  }

  const from =
    process.env.NOTIFICATION_FROM_EMAIL?.trim() || "studio@charlesgrace.lk";
  const recipient = input.to.trim();
  if (!recipient || !recipient.includes("@")) {
    return { status: "failed", error: "Invalid recipient email address." };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `Charles & Grace Beauty Studio <${from}>`,
        to: [recipient],
        subject: input.subject,
        text: `${input.message}\n\nCharles & Grace Beauty Studio\nNo. 77B, Manning Place, Wellawatte, Colombo 6\nTel / WhatsApp: 077 625 8462`,
      }),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "Resend API error");
      return { status: "failed", error: errText };
    }
    return { status: "sent" };
  } catch (err) {
    return {
      status: "failed",
      error: err instanceof Error ? err.message : "Email dispatch failed",
    };
  }
}
