import { NextResponse } from "next/server";
import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { generateTrackingCode, isValidMobile, normalizeMobile } from "@/lib/format";

export const dynamic = "force-dynamic";

const VALID_KINDS = new Set(["inquiry", "contact"]);
const VALID_SERVICES = new Set(["import", "export", "customs-clearance", "currency-obligations", "consultation"]);

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  // Honeypot — silently accept to fool bots
  if (typeof body.website === "string" && body.website.length > 0) {
    return NextResponse.json({ ok: true, trackingCode: "0000" }, { status: 201 });
  }

  const kind = VALID_KINDS.has(String(body.kind)) ? String(body.kind) : "inquiry";
  const name = String(body.name ?? "").trim();
  const mobile = normalizeMobile(String(body.mobile ?? ""));
  const company = body.company ? String(body.company).trim().slice(0, 160) : null;
  const email = body.email ? String(body.email).trim().slice(0, 160) : null;
  const service = body.service ? String(body.service).slice(0, 64) : null;
  const subject = body.subject ? String(body.subject).trim().slice(0, 80) : null;
  const goodsType = body.goodsType ? String(body.goodsType).trim().slice(0, 160) : null;
  const originCountry = body.originCountry ? String(body.originCountry).trim().slice(0, 80) : null;
  const approxValue = body.approxValue ? String(body.approxValue).trim().slice(0, 80) : null;
  const message = body.message ? String(body.message).trim().slice(0, 4000) : null;

  if (name.length < 3) {
    return NextResponse.json({ ok: false, error: "لطفاً نام و نام خانوادگی را کامل وارد کنید." }, { status: 422 });
  }
  if (!isValidMobile(mobile)) {
    return NextResponse.json({ ok: false, error: "شماره موبایل معتبر نیست." }, { status: 422 });
  }
  if (kind === "inquiry" && (!service || !VALID_SERVICES.has(service))) {
    return NextResponse.json({ ok: false, error: "لطفاً نوع خدمت را انتخاب کنید." }, { status: 422 });
  }
  if (kind === "contact" && (!message || message.length < 5)) {
    return NextResponse.json({ ok: false, error: "متن پیام را کامل‌تر بنویسید." }, { status: 422 });
  }

  try {
    const trackingCode = generateTrackingCode();
    await db.insert(inquiries).values({
      trackingCode,
      kind,
      name: name.slice(0, 140),
      mobile,
      email,
      company,
      service,
      subject,
      goodsType,
      originCountry,
      approxValue,
      message,
    });
    return NextResponse.json({ ok: true, trackingCode }, { status: 201 });
  } catch (err) {
    console.error("inquiry insert failed:", err);
    return NextResponse.json(
      { ok: false, error: "ثبت درخواست با مشکل مواجه شد. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
