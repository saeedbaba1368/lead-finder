/* Public business settings — edit the values in this file to update the site. */

export type SocialKey = "linkedin" | "instagram" | "telegram" | "whatsapp";

const company = {
  name: "گروه بازرگانی سپنتا",
  nameEn: "Sepanta Holding",
  tagline: "تجارت جهانی، با خیال راحت",
  founded: 1388,
  foundedGregorian: "2009",
  teamSize: 42,
} as const;

const brandName = company.name.trim().split(/\s+/).at(-1) ?? company.name;
const contactNumber = "9981989330";

/**
 * Centralized production site URL.
 * Overridable per environment through NEXT_PUBLIC_SITE_URL (takes precedence) or
 * SITE_URL; both are documented in .env.example. The built-in default is the
 * confirmed production domain, so no environment variable is required to be correct.
 */
const productionSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.SITE_URL ||
  "https://sepantaholding.com"
).replace(/\/+$/, "");

export const siteConfig = {
  company,
  contact: {
    countryCode: "+98",
    phone: { raw: contactNumber, areaCodeLength: 0 },
    // The same line is used for the mobile number and WhatsApp.
    mobile: { raw: contactNumber },
    email: "info@sepantaholding.com",
    responseWorkingHours: 2,
  },
  addresses: [
    {
      key: "headquarters",
      label: "دفتر مرکزی",
      city: "تهران",
      country: "IR",
      street: "ولیعصر",
      landmark: "بالاتر از پارک ساعی",
      building: `ساختمان ${brandName}`,
      floor: 4,
      mapQuery: "Tehran Valiasr Iran",
    },
    {
      key: "port-office",
      label: "دفتر",
      city: "بندرعباس",
      parts: ["بلوار ساحلی", "مجتمع بندری شهید رجایی", `دفتر هماهنگی ${brandName}`],
    },
  ],
  hours: {
    weekdays: { label: "شنبه تا چهارشنبه", opens: 8, closes: 17 },
    thursday: { label: "پنجشنبه‌ها", opens: 8, closes: 13 },
  },
  socials: [
    { key: "linkedin", label: "لینکدین", url: "https://www.linkedin.com/company/sepanta-holding" },
    { key: "instagram", label: "اینستاگرام", url: "https://www.instagram.com/sepantaholding" },
    { key: "telegram", label: "تلگرام", url: "https://t.me/sepantaholding" },
  ] satisfies { key: SocialKey; label: string; url: string }[],
  urls: {
    site: productionSiteUrl,
    onlineClearance: "https://sepantaonline.ir",
    onlineClearanceLabel: "ترخیص آنلاین منطقه آزاد",
    neshanMap: "https://neshan.ir/maps",
    brandMark: "/icon.svg",
  },
  stats: {
    experience: { value: 15, suffix: "+", label: "سال تجربه در تجارت بین‌الملل" },
    clearances: { value: 2500, suffix: "+", label: "پرونده ترخیص موفق" },
    clients: { value: 800, suffix: "+", label: "مشتری فعال در سراسر کشور" },
    countries: { value: 12, suffix: "", label: "کشور طرف تجارت" },
  },
  team: [
    { name: "مهندس بهرام سپنتا", role: "مدیرعامل و بنیان‌گذار", initials: "ب.س", tone: "blue" },
    { name: "کاوه امینی", role: "مدیر تیم ترخیص", initials: "ک.ا", tone: "green" },
    { name: "نگار صالحی", role: "کارشناس ارشد بازرگانی بین‌الملل", initials: "ن.ص", tone: "amber" },
    { name: "مهسا رضایی", role: "کارشناس رفع تعهدات ارزی", initials: "م.ر", tone: "blue" },
  ],
  licenses: [
    "کارت بازرگانی معتبر",
    "پروانه حق‌العمل‌کاری گمرک",
    "عضویت اتاق بازرگانی، صنایع، معادن و کشاورزی ایران",
    "عضویت انجمن کارگزاران گمرکی",
    "مجوز شرکت حمل و نقل بین‌المللی",
    "نماد اعتماد الکترونیکی (اینماد)",
  ],
  clientLogos: [
    "پتروشیمی مهران",
    "فولاد کویر",
    "آریا لبنیات",
    "پارس‌خودرو",
    "نگین زعفران",
    "پارسیان طب",
    "زر دانه کیمیا",
    "کاوه صنعت",
    "زعفران بهرامی",
    "خودرو سازان آسیا",
  ],
  testimonials: [
    {
      name: "مهندس رضا کریمی",
      role: "مدیر بازرگانی یک شرکت قطعات صنعتی",
      text: `محموله‌مان در گمرک بندرعباس گیر کرده بود و نگران دموراژ بودیم. تیم ${brandName} ظرف سه روز کار را تمام کرد و هر مرحله را لحظه‌به‌لحظه به ما گزارش داد.`,
      initials: "ر.ک",
      tone: "blue",
    },
    {
      name: "سارا محمدی",
      role: "بنیان‌گذار یک برند صادراتی زعفران",
      text: "برای اولین صادراتمان هیچ تجربه‌ای نداشتیم. از ثبت سفارش تا رفع تعهد ارزی کنارمان بودند و همه‌چیز را ساده و شفاف توضیح دادند.",
      initials: "س.م",
      tone: "green",
    },
    {
      name: "علی رستمی",
      role: "مدیرعامل شرکت واردات تجهیزات پزشکی",
      text: "شفافیت در هزینه‌ها برای ما مهم‌ترین چیز بود. هیچ هزینه پنهانی نداشتیم و دقیقاً همان مبلغی را پرداخت کردیم که اول اعلام شده بود.",
      initials: "ع.ر",
      tone: "amber",
    },
  ],
} as const;

export type SiteConfig = typeof siteConfig;

/** Converts Latin digits without changing spacing or punctuation. */
export function toPersianDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (digit) => String.fromCharCode(0x06f0 + Number(digit)));
}

/** Convert a configured number to international form without duplicating the country code. */
export function internationalNumber(raw: string, countryCode: string = siteConfig.contact.countryCode): string {
  const code = countryCode.replace(/\D/g, "");
  const digits = raw.replace(/\D/g, "");
  let national = digits;
  if (code && national.startsWith(code)) national = national.slice(code.length);
  else if (code && national.startsWith(`00${code}`)) national = national.slice(code.length + 2);
  else national = national.replace(/^0/, "");
  return `${countryCode}${national}`;
}

export function telHref(raw: string, countryCode: string = siteConfig.contact.countryCode): string {
  return `tel:${internationalNumber(raw, countryCode)}`;
}

export function whatsappHref(raw: string, countryCode: string = siteConfig.contact.countryCode): string {
  return `https://wa.me/${internationalNumber(raw, countryCode).replace(/^\+/, "")}`;
}

/** Show the number with Persian digits; use areaCodeLength only for landline hyphenation. */
export function formatPhoneDisplay(raw: string, areaCodeLength = 0): string {
  const digits = toPersianDigits(raw.replace(/\D/g, ""));
  return areaCodeLength > 0 && areaCodeLength < digits.length
    ? `${digits.slice(0, areaCodeLength)}-${digits.slice(areaCodeLength)}`
    : digits;
}

const [headquarters, portOffice] = siteConfig.addresses;
const joinAddress = (...parts: string[]) => parts.join("، ");
const headOfficeBuilding = joinAddress(headquarters.building, `طبقه ${toPersianDigits(headquarters.floor)}`);
const headOfficeStreet = joinAddress(`خیابان ${headquarters.street}`, headquarters.landmark, headOfficeBuilding);
const headOfficeShort = joinAddress(headquarters.city, headquarters.street);

export const OFFICES = [
  { ...headquarters, title: `${headquarters.label} — ${headquarters.city}`, address: joinAddress(headquarters.city, headOfficeStreet) },
  { ...portOffice, title: `${portOffice.label} ${portOffice.city}`, address: joinAddress(portOffice.city, ...portOffice.parts) },
] as const;

const { contact, urls, hours: { weekdays, thursday } } = siteConfig;
const weekdayRange = `${toPersianDigits(weekdays.opens)} تا ${toPersianDigits(weekdays.closes)}`;
const weekdayHours = `${weekdays.label} ${weekdayRange}`;
const thursdayHours = `${thursday.label} ${toPersianDigits(thursday.opens)} تا ${toPersianDigits(thursday.closes)}`;
const foundedDisplay = toPersianDigits(company.founded);
const taglineBreak = company.tagline.indexOf("،");
const taglineSecondLine = taglineBreak < 0 ? "" : company.tagline.slice(taglineBreak + 1).trim();

export const SITE = {
  ...company,
  shortName: brandName,
  wordmarkPrefix: company.name.trim().slice(0, -brandName.length).trimEnd(),
  heroTagline: {
    firstLine: taglineBreak < 0 ? company.tagline : company.tagline.slice(0, taglineBreak + 1),
    lead: taglineSecondLine.startsWith("با ") ? "با " : "",
    accent: taglineSecondLine.replace(/^با /, ""),
  },
  description: `${company.name}؛ از سفارش در مبدأ تا ترخیص در گمرک و رفع تعهد ارزی، همراه کسب‌وکار شما در واردات، صادرات و ترخیص کالا از ${foundedDisplay}.`,
  url: urls.site.replace(/\/+$/, ""),
  brandMark: urls.brandMark,
  onlineClearanceUrl: urls.onlineClearance,
  onlineClearanceLabel: urls.onlineClearanceLabel,
  onlineClearanceHost: new URL(urls.onlineClearance).hostname,
  onlinePlatformName: `${brandName} آنلاین`,
  phoneDisplay: formatPhoneDisplay(contact.phone.raw, contact.phone.areaCodeLength),
  phoneHref: telHref(contact.phone.raw),
  phonePlain: internationalNumber(contact.phone.raw),
  mobileDisplay: formatPhoneDisplay(contact.mobile.raw),
  mobileHref: telHref(contact.mobile.raw),
  whatsapp: whatsappHref(contact.mobile.raw),
  email: contact.email,
  emailHref: `mailto:${contact.email}`,
  address: OFFICES[0].address,
  addressStreet: headOfficeStreet,
  addressShort: headOfficeShort,
  addressDetail: joinAddress(headquarters.landmark, headquarters.building),
  addressMapText: `${joinAddress(headOfficeShort, headquarters.landmark)} — ${headOfficeBuilding}`,
  addressMapHref: `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: headquarters.mapQuery })}`,
  hours: joinAddress(weekdayHours, thursdayHours),
  hoursShort: weekdayHours,
  hoursDetail: `${weekdays.label} از ${weekdayRange} و ${thursday.label} تا ${toPersianDigits(thursday.closes)}`,
  hoursDash: `${weekdayHours} — ${thursdayHours}`,
  responseTime: `${toPersianDigits(contact.responseWorkingHours)} ساعت کاری`,
  foundedDisplay,
  teamSizeDisplay: toPersianDigits(company.teamSize),
} as const;

export const SOCIALS: readonly { key: SocialKey; label: string; href: string }[] = [
  ...siteConfig.socials.map((s) => ({ label: s.label, href: s.url, key: s.key })),
  { label: "واتساپ", href: SITE.whatsapp, key: "whatsapp" },
];

export const STATS = Object.values(siteConfig.stats);
export const CLIENT_LOGOS = siteConfig.clientLogos;
export const TESTIMONIALS = siteConfig.testimonials;

export const SERVICES_NAV = [
  { slug: "import", label: "واردات کالا", href: "/services/import" },
  { slug: "export", label: "صادرات کالا", href: "/services/export" },
  { slug: "customs-clearance", label: "ترخیص کالا", href: "/tarkhis-kala/" },
  { slug: "currency-obligations", label: "رفع تعهدات ارزی", href: "/services/currency-obligations" },
] as const;

/** Historical milestones; the home page uses the shorter descriptions. */
export const COMPANY_TIMELINE: readonly { year: string; text: string; summary?: string }[] = [
  { year: foundedDisplay, text: "تأسیس شرکت و آغاز فعالیت رسمی در ترخیص کالا از گمرکات کشور", summary: "تأسیس و شروع فعالیت در ترخیص کالا" },
  { year: "۱۳۹۰", text: "دریافت پروانه حق‌العمل‌کاری گمرکی و عضویت در اتاق بازرگانی" },
  { year: "۱۳۹۲", text: "راه‌اندازی واحد بازرگانی خارجی و شروع واردات از چین و امارات", summary: "آغاز خدمات واردات از چین و امارات" },
  { year: "۱۳۹۵", text: `افتتاح دفتر هماهنگی در ${portOffice.city} (گمرک شهید رجایی)` },
  { year: "۱۳۹۷", text: "تأسیس واحد رفع تعهدات ارزی و مشاوره سامانه نیما", summary: "راه‌اندازی واحد رفع تعهدات ارزی" },
  { year: "۱۴۰۰", text: "ثبت بیش از ۱۵۰۰ پرونده ترخیص موفق و همکاری با ۵۰۰ مشتری فعال" },
  { year: "۱۴۰۲", text: "گسترش خدمات صادراتی به عراق، افغانستان، امارات و روسیه", summary: "گسترش صادرات به کشورهای همسایه" },
  { year: "۱۴۰۴", text: `همکاری با بیش از ${toPersianDigits(siteConfig.stats.clients.value)} مشتری فعال در ${toPersianDigits(siteConfig.stats.countries.value)} کشور؛ ${brandName} امروز` },
];
