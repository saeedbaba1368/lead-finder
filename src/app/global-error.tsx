"use client";

import { useEffect } from "react";

/**
 * Last-resort boundary: replaces the root layout, so globals.css/Tailwind may
 * not be available. Everything here is inline-styled on purpose; the message
 * stays Persian and RTL. Errors reaching this file mean the layout itself failed.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("global error:", error);
  }, [error]);

  return (
    <html lang="fa" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f3f8fe",
          color: "#0b1f3a",
          fontFamily: "Vazirmatn, Tahoma, 'Segoe UI', system-ui, sans-serif",
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: 480, textAlign: "center" }}>
          <p style={{ fontSize: 56, fontWeight: 800, color: "#f2ae00", margin: 0 }}>!</p>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: "12px 0 0" }}>سایت موقتاً در دسترس نیست</h1>
          <p style={{ lineHeight: 1.9, color: "#5b6270", margin: "12px 0 0" }}>
            خطای غیرمنتظره‌ای رخ داد. لطفاً صفحه را دوباره بارگذاری کنید. اگر مشکل ادامه داشت با
            پشتیبانی تماس بگیرید.
          </p>
          {error.digest && (
            <p style={{ fontSize: 12, color: "#5b6270", marginTop: 12 }} dir="ltr">
              {error.digest}
            </p>
          )}
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 24,
              height: 48,
              padding: "0 24px",
              border: 0,
              borderRadius: 12,
              background: "#1656b0",
              color: "#fff",
              fontSize: 16,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            بارگذاری دوباره
          </button>
        </main>
      </body>
    </html>
  );
}
