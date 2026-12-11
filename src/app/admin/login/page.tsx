"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowLeft } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("priyankacharles06@gmail.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center items-center px-5 py-12">
      <div className="w-full max-w-md bg-surface-container-low border border-outline-variant rounded-sm p-7 sm:p-9 flex flex-col gap-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full border border-champagne-gold bg-deep-burgundy text-champagne-gold font-display text-lg flex items-center justify-center">
              C&amp;G
            </span>
            <div className="flex flex-col">
              <span className="font-display text-xl text-deep-burgundy leading-none">
                Owner Console
              </span>
              <span className="font-label text-[11px] text-rosewood uppercase tracking-widest mt-1">
                Charles &amp; Grace Studio
              </span>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-body-sm text-deep-burgundy hover:text-oxblood"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Site</span>
          </Link>
        </div>

        <div className="border-t border-outline-variant pt-5">
          <h1 className="font-headline text-headline-md text-deep-burgundy">
            Studio Owner Sign In
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            Manage appointments, services, pricing, gallery uploads, offers, and settings from desktop or phone.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-deep-burgundy">
              Studio Email
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-4 py-3 rounded-sm bg-surface border border-outline-variant text-body-md"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-deep-burgundy">
              Password
            </span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter owner password"
              className="px-4 py-3 rounded-sm bg-surface border border-outline-variant text-body-md"
            />
          </label>

          {error && (
            <p className="font-body text-body-sm text-error bg-error/10 border border-error/30 rounded-sm px-3.5 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-sm bg-deep-burgundy text-warm-ivory hover:bg-oxblood font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>{loading ? "Signing In..." : "Access Owner Dashboard"}</span>
          </button>
        </form>

        <p className="font-body text-body-sm text-on-surface-variant border-t border-outline-variant pt-4">
          Configured via <code className="text-deep-burgundy">OWNER_EMAIL</code> &amp;{" "}
          <code className="text-deep-burgundy">OWNER_INITIAL_PASSWORD</code> environment variables.
        </p>
      </div>
    </div>
  );
}
