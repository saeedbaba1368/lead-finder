"use client";

import { useMemo, useState } from "react";
import { Search, Phone, Building2, StickyNote, CheckCircle2 } from "lucide-react";
import { SERVICES } from "@/lib/services";
import { faDigits, persianDate } from "@/lib/format";
import { cn } from "@/lib/cn";

export type AdminInquiry = {
  id: number;
  trackingCode: string;
  kind: string;
  name: string;
  mobile: string;
  email: string | null;
  company: string | null;
  service: string | null;
  subject: string | null;
  goodsType: string | null;
  originCountry: string | null;
  approxValue: string | null;
  message: string | null;
  status: string;
  createdAt: string; // ISO
};

const STATUS_META: Record<string, { label: string; cls: string }> = {
  new: { label: "جدید", cls: "bg-accent-100 text-warning border-accent-600/40" },
  contacted: { label: "تماس گرفته شد", cls: "bg-primary-100 text-primary-800 border-primary-500/40" },
  in_progress: { label: "در حال پیگیری", cls: "bg-secondary-100 text-secondary-800 border-secondary-700/30" },
  done: { label: "مختومه", cls: "bg-neutral-100 text-neutral-600 border-neutral-300" },
};

export default function AdminTable({ inquiries }: { inquiries: AdminInquiry[] }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [kindFilter, setKindFilter] = useState<string>("all");
  const [rows, setRows] = useState(inquiries);
  const [savingId, setSavingId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().replace(/[يى]/g, "ی").replace(/ك/g, "ک").toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (kindFilter !== "all" && r.kind !== kindFilter) return false;
      if (!q) return true;
      const hay = [r.name, r.mobile, r.trackingCode, r.company ?? "", r.service ?? "", r.message ?? "", r.goodsType ?? "", r.subject ?? ""]
        .join(" ")
        .replace(/[يى]/g, "ی")
        .replace(/ك/g, "ک")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [rows, query, statusFilter, kindFilter]);

  async function changeStatus(id: number, status: string) {
    setSavingId(id);
    const prev = rows;
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, status } : r)));
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) setRows(prev);
    } catch {
      setRows(prev);
    } finally {
      setSavingId(null);
    }
  }

  const serviceLabel = (slug: string | null) =>
    slug ? SERVICES.find((s) => s.slug === slug)?.title ?? (slug === "consultation" ? "مشاوره" : slug) : "—";

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex h-13 flex-1 items-center gap-2 rounded-2xl border border-neutral-300 bg-white px-4 py-3 outline-none focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/15">
          <Search className="size-5 shrink-0 text-neutral-400" aria-hidden="true" />
          <label htmlFor="admin-search" className="sr-only">جستجو در درخواست‌ها</label>
          <input
            id="admin-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو: نام، موبایل، شماره پیگیری…"
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-neutral-400"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select aria-label="فیلتر نوع" value={kindFilter} onChange={(e) => setKindFilter(e.target.value)} className="h-13 rounded-2xl border border-neutral-300 bg-white px-4 py-3 font-semibold text-neutral-800">
            <option value="all">همه انواع</option>
            <option value="inquiry">درخواست‌های قبلی</option>
            <option value="contact">پیام تماس</option>
          </select>
          <select aria-label="فیلتر وضعیت" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-13 rounded-2xl border border-neutral-300 bg-white px-4 py-3 font-semibold text-neutral-800">
            <option value="all">همه وضعیت‌ها</option>
            <option value="new">جدید</option>
            <option value="contacted">تماس گرفته شد</option>
            <option value="in_progress">در حال پیگیری</option>
            <option value="done">مختومه</option>
          </select>
        </div>
      </div>

      <p className="mt-3 text-xs font-semibold text-neutral-500" role="status">
        {faDigits(filtered.length)} رکورد از {faDigits(rows.length)}
      </p>

      {/* Cards (mobile) */}
      <div className="mt-4 space-y-3 md:hidden">
        {filtered.map((r) => (
          <article key={r.id} className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-soft">
            <div className="flex items-center justify-between gap-2">
              <span className="font-extrabold text-primary-900">{r.name}</span>
              <span className={cn("inline-flex h-7 items-center rounded-full border px-3 text-[0.7rem] font-bold", STATUS_META[r.status]?.cls)}>
                {STATUS_META[r.status]?.label ?? r.status}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-600">
              <a dir="ltr" href={`tel:${r.mobile}`} className="flex items-center gap-1 font-bold text-primary-700"><Phone className="size-4" />{r.mobile}</a>
              <span dir="ltr">پیگیری: {faDigits(r.trackingCode)}</span>
              <span>{persianDate(r.createdAt)}</span>
            </div>
            {(r.company || r.goodsType) && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-neutral-700">
                <Building2 className="size-4 shrink-0 text-neutral-400" />
                {[r.company, r.goodsType].filter(Boolean).join(" — ")}
              </p>
            )}
            <p className="mt-1 text-xs font-semibold text-neutral-500">نوع: {r.kind === "inquiry" ? `استعلام — ${serviceLabel(r.service)}` : `پیام — ${r.subject ?? ""}`}</p>
            {r.message && (
              <p className="mt-2 flex items-start gap-1.5 text-xs leading-6 text-neutral-700">
                <StickyNote className="mt-0.5 size-4 shrink-0 text-neutral-400" />
                {r.message}
              </p>
            )}
            <select
              aria-label="تغییر وضعیت"
              value={r.status}
              disabled={savingId === r.id}
              onChange={(e) => changeStatus(r.id, e.target.value)}
              className="mt-3 h-11 w-full rounded-xl border border-neutral-300 bg-neutral-50 px-3 text-sm font-bold text-neutral-800"
            >
              {Object.entries(STATUS_META).map(([value, meta]) => (
                <option key={value} value={value}>{meta.label}</option>
              ))}
            </select>
          </article>
        ))}
        {filtered.length === 0 && <EmptyState />}
      </div>

      {/* Table (desktop) */}
      <div className="thin-scroll mt-4 hidden overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-soft md:block">
        <table className="w-full min-w-[980px] text-sm">
          <thead className="bg-primary-50 text-right text-primary-900">
            <tr>
              <th scope="col" className="px-4 py-3 font-extrabold">نام / شرکت</th>
              <th scope="col" className="px-4 py-3 font-extrabold">موبایل</th>
              <th scope="col" className="px-4 py-3 font-extrabold">نوع / خدمت</th>
              <th scope="col" className="px-4 py-3 font-extrabold">شماره پیگیری</th>
              <th scope="col" className="px-4 py-3 font-extrabold">تاریخ</th>
              <th scope="col" className="px-4 py-3 font-extrabold">وضعیت</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {filtered.map((r) => (
              <tr key={r.id} className="align-top transition-colors hover:bg-primary-50/40">
                <td className="px-4 py-3">
                  <p className="font-extrabold text-primary-900">{r.name}</p>
                  {r.company && <p className="mt-0.5 text-xs text-neutral-500">{r.company}</p>}
                  {r.message && <p className="mt-1 max-w-64 text-xs leading-6 text-neutral-600 line-clamp-2" title={r.message}>{r.message}</p>}
                </td>
                <td className="px-4 py-3">
                  <a dir="ltr" href={`tel:${r.mobile}`} className="font-bold text-primary-700 hover:underline">{r.mobile}</a>
                  {r.email && <p dir="ltr" className="mt-0.5 text-xs text-neutral-500">{r.email}</p>}
                </td>
                <td className="px-4 py-3 text-neutral-800">
                  {r.kind === "inquiry" ? serviceLabel(r.service) : `پیام — ${r.subject ?? ""}`}
                  {r.goodsType && <p className="mt-0.5 text-xs text-neutral-500">کالا: {r.goodsType}{r.originCountry ? ` از ${r.originCountry}` : ""}</p>}
                </td>
                <td dir="ltr" className="px-4 py-3 font-mono text-xs font-bold text-neutral-700">{faDigits(r.trackingCode)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-neutral-700">{persianDate(r.createdAt)}</td>
                <td className="px-4 py-3">
                  <select
                    aria-label={`تغییر وضعیت ${r.name}`}
                    value={r.status}
                    disabled={savingId === r.id}
                    onChange={(e) => changeStatus(r.id, e.target.value)}
                    className={cn(
                      "h-11 w-40 cursor-pointer rounded-xl border px-3 text-xs font-bold outline-none",
                      STATUS_META[r.status]?.cls
                    )}
                  >
                    {Object.entries(STATUS_META).map(([value, meta]) => (
                      <option key={value} value={value}>{meta.label}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10">
                  <EmptyState />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center py-8 text-center">
      <CheckCircle2 className="size-10 text-secondary-600" strokeWidth={1.6} aria-hidden="true" />
      <p className="mt-3 font-extrabold text-primary-900">درخواستی با این مشخصات پیدا نشد.</p>
      <p className="mt-1 text-sm text-neutral-600">فیلترها یا عبارت جستجو را تغییر دهید.</p>
    </div>
  );
}
