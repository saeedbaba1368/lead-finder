"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { AlertCircle, Loader2, SendHorizonal } from "lucide-react";
import { enDigits, isValidMobile, normalizeMobile } from "@/lib/format";
import { SITE } from "@/lib/site";
import FormSuccess from "./FormSuccess";
import { cn } from "@/lib/cn";

const inputBase =
  "h-[52px] md:h-12 w-full rounded-lg border border-neutral-300 bg-white px-4 text-[1rem] outline-none transition placeholder:text-neutral-400/80 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/15";

const SUBJECTS = [
  { value: "consultation", label: "مشاوره رایگان" },
  { value: "partnership", label: "همکاری و نمایندگی" },
  { value: "tracking", label: "پیگیری پرونده" },
  { value: "other", label: "سایر موارد" },
];

function FieldLabel({ htmlFor, children, required }: { htmlFor: string; children: ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-bold text-neutral-900">
      {children}
      {required && <span className="mr-1 text-error" aria-hidden="true">*</span>}
    </label>
  );
}

export default function ContactForm() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState(SUBJECTS[0].value);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [trackingCode, setTrackingCode] = useState<string | null>(null);

  const errors = {
    name: name.trim().length >= 3 ? "" : "لطفاً نام و نام خانوادگی را کامل وارد کنید.",
    mobile: isValidMobile(mobile) ? "" : `لطفاً شماره موبایل را به‌درستی وارد کنید (مثلاً ${SITE.mobileDisplay}).`,
    message: message.trim().length >= 5 ? "" : "لطفاً متن پیام را کامل‌تر بنویسید.",
  };
  const isValid = !errors.name && !errors.mobile && !errors.message;
  const emailValid = email.trim() === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  const touch = (k: string) => setTouched((t) => ({ ...t, [k]: true }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched({ name: true, mobile: true, message: true });
    if (!isValid || !emailValid || submitting) return;
    setSubmitting(true);
    setServerError("");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "contact",
          name: name.trim(),
          mobile: normalizeMobile(mobile),
          email: email.trim() || undefined,
          subject: SUBJECTS.find((s) => s.value === subject)?.label ?? subject,
          message: message.trim(),
          website,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) setTrackingCode(data.trackingCode);
      else setServerError(data?.error ?? "ارسال با مشکل مواجه شد. لطفاً دوباره تلاش کنید.");
    } catch {
      setServerError("اتصال برقرار نشد. لطفاً اتصال اینترنت خود را بررسی کنید.");
    } finally {
      setSubmitting(false);
    }
  }

  if (trackingCode) {
    return (
      <FormSuccess
        trackingCode={trackingCode}
        onReset={() => {
          setTrackingCode(null);
          setName(""); setMobile(""); setEmail(""); setMessage(""); setSubject(SUBJECTS[0].value);
          setTouched({});
        }}
      />
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">وب‌سایت</label>
        <input id="contact-website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor="contact-name" required>نام و نام خانوادگی</FieldLabel>
          <input
            id="contact-name" type="text" autoComplete="name" required
            placeholder="مثلاً علی رضایی"
            value={name} onChange={(e) => setName(e.target.value)} onBlur={() => touch("name")}
            aria-invalid={touched.name && !!errors.name}
            aria-describedby={touched.name && errors.name ? "contact-name-err" : undefined}
            className={cn(inputBase, touched.name && errors.name ? "border-error bg-red-50/40" : "border-neutral-300")}
          />
          {touched.name && errors.name && (
            <p id="contact-name-err" role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-error">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />{errors.name}
            </p>
          )}
        </div>
        <div>
          <FieldLabel htmlFor="contact-mobile" required>شماره موبایل</FieldLabel>
          <input
            id="contact-mobile" type="tel" inputMode="numeric" autoComplete="tel" dir="ltr" required
            placeholder="09xxxxxxxxx"
            value={mobile} onChange={(e) => setMobile(enDigits(e.target.value))} onBlur={() => touch("mobile")}
            aria-invalid={touched.mobile && !!errors.mobile}
            aria-describedby={touched.mobile && errors.mobile ? "contact-mobile-err" : undefined}
            className={cn(inputBase, "text-right", touched.mobile && errors.mobile ? "border-error bg-red-50/40" : "border-neutral-300")}
          />
          {touched.mobile && errors.mobile && (
            <p id="contact-mobile-err" role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-error">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />{errors.mobile}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4">
        <FieldLabel htmlFor="contact-email">ایمیل (اختیاری)</FieldLabel>
        <input
          id="contact-email" type="email" inputMode="email" autoComplete="email" dir="ltr"
          placeholder="name@company.com"
          value={email} onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!emailValid}
          className={cn(inputBase, "text-left", !emailValid ? "border-error bg-red-50/40" : "border-neutral-300")}
        />
        {!emailValid && (
          <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-error">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />فرمت ایمیل واردشده معتبر نیست.
          </p>
        )}
      </div>

      <div className="mt-4">
        <FieldLabel htmlFor="contact-subject" required>موضوع</FieldLabel>
        <select id="contact-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={cn(inputBase, "appearance-none")}>
          {SUBJECTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      <div className="mt-4">
        <FieldLabel htmlFor="contact-message" required>پیام شما</FieldLabel>
        <textarea
          id="contact-message" rows={4} required
          placeholder="موضوع را شرح دهید؛ مثلاً نوع کالا، مبدأ و مقصد، زمان تقریبی…"
          value={message} onChange={(e) => setMessage(e.target.value)} onBlur={() => touch("message")}
          aria-invalid={touched.message && !!errors.message}
          aria-describedby={touched.message && errors.message ? "contact-message-err" : undefined}
          className="w-full resize-y rounded-lg border border-neutral-300 bg-white p-4 leading-7 outline-none transition placeholder:text-neutral-400/80 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/15"
        />
        {touched.message && errors.message && (
          <p id="contact-message-err" role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-error">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />{errors.message}
          </p>
        )}
      </div>

      {serverError && (
        <p role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-error/30 bg-red-50 px-4 py-3 text-sm font-medium leading-6 text-error">
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />{serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || !emailValid}
        aria-busy={submitting}
        className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-lg border border-accent-600/70 bg-accent-500 text-lg font-extrabold text-primary-900 shadow-cta transition hover:bg-accent-600 disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            در حال ارسال…
          </>
        ) : (
          <>
            ارسال پیام
            <SendHorizonal className="size-5 -scale-x-100" aria-hidden="true" />
          </>
        )}
      </button>
      <p className="mt-3 text-center text-xs leading-6 text-neutral-600">
        اطلاعات شما محرمانه می‌ماند و هرگز در اختیار اشخاص ثالث قرار نمی‌گیرد.
      </p>
    </form>
  );
}
