/* ------------------------------------------------------------------ */
/*  Formatting helpers — Persian digits, Jalali dates, mobile utils    */
/* ------------------------------------------------------------------ */

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const FA_RANGE = "۰۱۲۳۴۵۶۷۸۹";
const AR_RANGE = "٠١٢٣٤٥٦٧٨٩";

/** Convert latin digits in a string/number to Persian digits. */
export function faDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

/** Normalize Persian/Arabic digits in user input to latin digits. */
export function enDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(FA_RANGE.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_RANGE.indexOf(d)));
}

/** Number with Persian thousands separator and digits — e.g. ۲٬۵۰۰ */
export function formatNumberFa(n: number): string {
  return n.toLocaleString("fa-IR");
}

/** ۱۲ مهر ۱۴۰۳ */
export function persianDate(date: Date | string): string {
  return new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

/** ۱۴۰۳/۰۷/۱۲ (LTR short form) */
export function persianDateShort(date: Date | string): string {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
}

/** Current Jalali year as a number, e.g. 1404 */
export function jalaliYear(): number {
  const parts = new Intl.DateTimeFormat("en-u-ca-persian", { year: "numeric" }).formatToParts(
    new Date()
  );
  const raw = parts.find((p) => p.type === "year")?.value ?? "1404";
  const digits = raw.replace(/\D/g, "");
  return Number(digits) || 1404;
}

/** Normalize a mobile number to 09xxxxxxxxx (latin digits). */
export function normalizeMobile(raw: string): string {
  let s = enDigits(raw).trim().replace(/[\s\-().]/g, "");
  if (s.startsWith("+98")) s = "0" + s.slice(3);
  else if (s.startsWith("0098")) s = "0" + s.slice(4);
  else if (s.startsWith("98") && s.length >= 12) s = "0" + s.slice(2);
  return s;
}

export function isValidMobile(raw: string): boolean {
  return /^09\d{9}$/.test(normalizeMobile(raw));
}

/** Unique tracking code like 1404 + 8 random digits → shown with fa digits. */
export function generateTrackingCode(): string {
  const random = Math.floor(Math.random() * 100_000_000)
    .toString()
    .padStart(8, "0");
  return `${jalaliYear()}${random}`;
}

/** Very small **bold** parser for article body text. */
export function splitBold(text: string): { text: string; bold: boolean }[] {
  const parts = text.split("**");
  return parts
    .map((part, i) => ({ text: part, bold: i % 2 === 1 }))
    .filter((p) => p.text.length > 0);
}
