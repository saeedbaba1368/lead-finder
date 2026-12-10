import type { Metadata } from "next";
import { desc, count, eq } from "drizzle-orm";
import { Inbox, Sparkles, CalendarCheck2, LogOut, ShieldCheck } from "lucide-react";
import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { isAdmin } from "@/lib/adminAuth";
import AdminLogin from "@/components/admin/AdminLogin";
import AdminTable, { type AdminInquiry } from "@/components/admin/AdminTable";
import Logo from "@/components/site/Logo";
import { faDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "پنل مدیریت",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authed = await isAdmin();

  if (!authed) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-primary-50 px-4 py-16">
        <Logo className="scale-110" />
        <AdminLogin />
      </div>
    );
  }

  let rows: AdminInquiry[] = [];
  let total = 0;
  let fresh = 0;
  let today = 0;
  try {
    const result = await db
      .select()
      .from(inquiries)
      .orderBy(desc(inquiries.createdAt))
      .limit(300);
    rows = result.map((r) => ({
      ...r,
      createdAt: new Date(r.createdAt).toISOString(),
    }));
    const [t] = await db.select({ value: count() }).from(inquiries);
    total = t?.value ?? rows.length;
    const [n] = await db.select({ value: count() }).from(inquiries).where(eq(inquiries.status, "new"));
    fresh = n?.value ?? 0;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    today = rows.filter((r) => new Date(r.createdAt) >= todayStart).length;
  } catch (err) {
    console.error("admin query failed:", err);
  }

  return (
    <div className="min-h-dvh bg-neutral-100">
      {/* Admin top bar */}
      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo className="origin-right scale-75" />
            <span className="hidden h-6 w-px bg-neutral-200 sm:block" aria-hidden="true" />
            <span className="hidden items-center gap-1.5 text-xs font-extrabold text-secondary-800 sm:flex">
              <ShieldCheck className="size-4" aria-hidden="true" />
              پنل مدیریت درخواست‌ها
            </span>
          </div>
          <form action="/api/admin/logout" method="post">
            <LogoutButton />
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-primary-900 md:text-3xl">درخواست‌های مشتریان</h1>
            <p className="mt-1 text-sm text-neutral-600">درخواست‌های خدمات و پیام‌های تماس ثبت‌شده از طریق سایت</p>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
          <StatCard icon={Inbox} label="کل درخواست‌ها" value={total} tone="blue" />
          <StatCard icon={Sparkles} label="جدید (نیازمند اقدام)" value={fresh} tone="amber" />
          <StatCard icon={CalendarCheck2} label="ثبت‌شده امروز" value={today} tone="green" />
        </div>

        <div className="mt-6">
          <AdminTable inquiries={rows} />
        </div>
      </main>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Inbox;
  label: string;
  value: number;
  tone: "blue" | "amber" | "green";
}) {
  const tones = {
    blue: "bg-primary-50 text-primary-700",
    amber: "bg-accent-100 text-warning",
    green: "bg-secondary-50 text-secondary-800",
  } as const;
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-soft sm:p-5">
      <span className={`flex size-11 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon className="size-6" strokeWidth={1.7} aria-hidden="true" />
      </span>
      <p className="mt-3 text-2xl font-extrabold text-primary-900 sm:text-3xl">{faDigits(value)}</p>
      <p className="mt-0.5 text-[0.7rem] font-semibold leading-5 text-neutral-600 sm:text-xs">{label}</p>
    </div>
  );
}

/** Logout uses a POST form to avoid prefetch-triggered logouts. */
function LogoutButton() {
  return (
    <button
      type="submit"
      className="flex h-12 items-center gap-2 rounded-xl border border-neutral-300 px-4 text-sm font-bold text-neutral-700 transition hover:border-error hover:text-error"
    >
      <LogOut className="size-5" aria-hidden="true" />
      خروج
    </button>
  );
}
