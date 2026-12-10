import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "حریم خصوصی",
  description: `${SITE.name} چه اطلاعاتی جمع‌آوری می‌کند، چرا و چگونه از آن‌ها محافظت می‌کند؛ حقوق شما به‌عنوان کاربر.`,
  alternates: { canonical: "/privacy" },
};

const SECTIONS = [
  {
    title: "۱. اطلاعاتی که جمع‌آوری می‌کنیم",
    body: [
      "اطلاعات تماس شما: نام، شماره موبایل و ایمیل که در فرم تماس وارد می‌کنید.",
      "اطلاعات پرونده: مدارک حمل، فاکتور، بارنامه و اطلاعات پرداخت — تنها برای انجام همان پرونده نگهداری می‌شوند.",
      "اطلاعات فنی محدود: مانند نوع مرورگر و صفحه‌هایی که بازدید کرده‌اید، فقط برای بهبود سایت.",
    ],
  },
  {
    title: "۲. چرا از اطلاعات شما استفاده می‌کنیم؟",
    body: [
      "برای پاسخ به پیام‌های شما؛ برای انجام پرونده بازرگانی شما؛ برای ارسال اطلاع‌رسانی وضعیت پرونده (فقط به شماره‌ای که داده‌اید)؛ و برای بهبود کیفیت خدمات.",
      "هرگز از اطلاعات شما برای ارسال تبلیغات ناخواسته استفاده نمی‌کنیم؛ مگر اینکه صراحتاً درخواست کرده باشید.",
    ],
  },
  {
    title: "۳. نگهداری و امنیت",
    body: [
      "اطلاعات روی سرورهای امن و تحت کنترل شرکت نگهداری می‌شود؛ دسترسی به آن فقط برای کارشناسان مجاز پرونده شما امکان‌پذیر است.",
      "ارتباطات سایت از طریق پروتکل امن HTTPS انجام می‌شود. اسناد پرونده پس از مختومه شدن، طبق مقررات نگهداری و سپس به‌صورت امن معدوم می‌شوند.",
    ],
  },
  {
    title: "۴. کوکی‌ها",
    body: [
      "از کوکی‌های ضروری برای عملکرد سایت (مثل وضعیت نشست) و به‌صورت حداقلی برای آمار بازدید استفاده می‌کنیم. غیرفعال‌کردن کوکی‌ها در تنظیمات مرورگر، عملکرد اصلی سایت را مختل نمی‌کند.",
    ],
  },
  {
    title: "۵. اشتراک با اشخاص ثالث",
    body: [
      "اطلاعات شما هرگز فروخته نمی‌شود. تنها مراجع قانونی (گمرک، بانک مرکزی، سازمان توسعه تجارت) یا کارگزاران و حمل‌کنندگانی که برای پرونده‌ی شما نیازمند آن هستند، به میزان لازم به اطلاعات دسترسی دارند.",
    ],
  },
  {
    title: "۶. حقوق شما",
    body: [
      "شما حق دارید بدانید چه اطلاعاتی از شما داریم؛ درخواست اصلاح یا حذف آن‌ها را ثبت کنید؛ و از فرآیندهای خودکار مبتنی بر اطلاعاتتان مطلع شوید. برای اعمال این حقوق کافی است به ایمیل شرکت پیام دهید.",
    ],
  },
  {
    title: "۷. تغییرات این سیاست",
    body: [
      "هر تغییر مهمی در این سند، در همین صفحه و با تاریخ جدید منتشر می‌شود. ادامه استفاده از سایت، به‌معنای اطلاع از نسخه جدید است.",
    ],
  },
  {
    title: "۸. تماس درباره حریم خصوصی",
    body: [
      `برای هر سوال یا درخواست مرتبط با حریم خصوصی: ایمیل ${SITE.email} یا تلفن ${SITE.phoneDisplay}.`,
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        breadcrumb={[{ label: "خانه", href: "/" }, { label: "حریم خصوصی" }]}
        title="حریم خصوصی"
        subtitle="آخرین به‌روزرسانی: ۱۴۰۴/۰۷/۱۲"
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:px-8">
        <nav aria-label="فهرست" className="rounded-2xl border border-primary-100 bg-primary-50/60 p-5">
          <p className="text-sm font-extrabold text-primary-800">در این صفحه می‌خوانید</p>
          <ul className="mt-2 grid gap-1 text-sm text-neutral-700 sm:grid-cols-2">
            {SECTIONS.map((s) => (
              <li key={s.title}>
                <a href={`#${s.title.replace(/[^۰-۹]/g, "")}`} className="inline-flex min-h-8 items-center py-1.5 transition hover:text-primary-700">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="mt-8 space-y-8">
          {SECTIONS.map((section) => (
            <section key={section.title} aria-label={section.title}>
              <h2 id={section.title.replace(/[^۰-۹]/g, "")} className="border-r-4 border-secondary-500 pr-3 text-xl font-extrabold text-primary-800">
                {section.title}
              </h2>
              {section.body.map((paragraph, i) => (
                <p key={i} className="mt-3 leading-8 text-neutral-700">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </article>
      </div>
    </>
  );
}
