import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { isAdmin } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

const VALID_STATUSES = new Set(["new", "contacted", "in_progress", "done"]);

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: "دسترسی غیرمجاز است." }, { status: 401 });
  }

  const { id } = await params;
  const inquiryId = Number(id);
  if (!Number.isInteger(inquiryId)) {
    return NextResponse.json({ ok: false, error: "شناسه نامعتبر است." }, { status: 400 });
  }

  let body: { status?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const status = String(body.status ?? "");
  if (!VALID_STATUSES.has(status)) {
    return NextResponse.json({ ok: false, error: "وضعیت نامعتبر است." }, { status: 422 });
  }

  try {
    const [updated] = await db
      .update(inquiries)
      .set({ status })
      .where(eq(inquiries.id, inquiryId))
      .returning({ id: inquiries.id, status: inquiries.status });
    if (!updated) {
      return NextResponse.json({ ok: false, error: "رکورد یافت نشد." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, status: updated.status });
  } catch (err) {
    console.error("status update failed:", err);
    return NextResponse.json({ ok: false, error: "ثبت وضعیت با مشکل مواجه شد." }, { status: 500 });
  }
}
