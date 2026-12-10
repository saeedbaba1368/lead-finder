"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Loader2, AlertCircle, ShieldCheck } from "lucide-react";
import { SITE } from "@/lib/site";

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!password || loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        router.refresh();
      } else {
        setError(data?.error ?? "ورود ناموفق بود.");
      }
    } catch {
      setError("اتصال برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md rounded-3xl border border-primary-100 bg-white p-8 shadow-lift">
      <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary-50">
        <LockKeyhole className="size-8 text-primary-700" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-center text-2xl font-extrabold text-primary-900">پنل مدیریت {SITE.shortName}</h1>
      <p className="mt-1.5 flex items-center justify-center gap-1.5 text-center text-xs text-neutral-600">
        <ShieldCheck className="size-4 text-secondary-700" aria-hidden="true" />
        دسترسی فقط برای مدیران سایت است.
      </p>

      <label htmlFor="admin-password" className="mt-6 block text-sm font-bold text-neutral-800">
        رمز عبور مدیر
      </label>
      <input
        id="admin-password"
        type="password"
        autoComplete="current-password"
        autoFocus
        dir="ltr"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mt-1.5 h-13 w-full rounded-xl border border-neutral-300 px-4 py-3 text-left outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-500/15"
        placeholder="••••••••••"
      />
      {error && (
        <p role="alert" className="mt-3 flex items-center gap-2 rounded-xl border border-error/30 bg-red-50 px-4 py-2.5 text-sm font-semibold text-error">
          <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={loading || !password}
        className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-primary-700 font-extrabold text-white transition hover:bg-primary-800 disabled:opacity-50"
      >
        {loading && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
        ورود به پنل
      </button>
    </form>
  );
}
