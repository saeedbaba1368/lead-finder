# راهنمای صفحات فرود HTML و بخش ترخیص کالا (`content-pages/`)

این پوشه، مرکز مدیریت صفحات فرود سفارشی سئو (SEO Landing Pages) است. صفحه اصلی بخش ترخیص کالا در آدرس `/tarkhis-kala/` توسط مسیر اختصاصی Next.js (`src/app/tarkhis-kala/page.tsx`) رندر می‌شود و ۲۵ صفحه تخصصی (۲۰ صفحه ترخیص کالا و ۵ صفحه واردات کشوری) از طریق فایل `pages.config.json` (به‌عنوان تنها مرجع نگاشت آدرس‌های سفارشی) و مسیر پویا (`src/app/[...slug]/page.tsx`) سرو می‌گردند.

آدرس قدیمی `/services/customs-clearance` نیز با ریدایرکت دائمی **HTTP 301** (با حفظ پارامترهای پرس‌وجو) به `/tarkhis-kala/` منتقل شده است.

---

## ۱. ساختار پوشه‌ها و سلسله‌مراتب آدرس‌ها

```text
content-pages/
├── pages.config.json                    ← تنها مرجع نگاشت آدرس زیرصفحه‌ها به فایل‌های HTML
├── README.md                            ← مستندات سیستم و راهنمای انتشار
├── import/
│   ├── dubai.html                       → /import/dubai/
│   ├── emarat.html                      → /import/emarat/
│   ├── china.html                       → /import/china/
│   ├── south-korea.html                 → /import/south-korea/
│   └── japan.html                       → /import/japan/
└── tarkhis-kala/
    ├── az-chin.html                     → /tarkhis-kala/az-chin/
    ├── az-dubai.html                    → /tarkhis-kala/az-dubai/
    ├── gomrok-khoramshahr.html          → /tarkhis-kala/gomrok-khoramshahr/
    ├── gomrok-bandar-abbas.html         → /tarkhis-kala/gomrok-bandar-abbas/
    ├── gomrok-bushehr.html              → /tarkhis-kala/gomrok-bushehr/
    ├── gomrok-gharb-tehran.html         → /tarkhis-kala/gomrok-gharb-tehran/
    ├── gomrok-faroodgah-emam.html       → /tarkhis-kala/gomrok-faroodgah-emam/
    ├── gomrok-chabahar.html             → /tarkhis-kala/gomrok-chabahar/
    ├── gomrok-shahriar.html             → /tarkhis-kala/gomrok-shahriar/
    ├── gomrok-jolfa.html                → /tarkhis-kala/gomrok-jolfa/
    ├── gomrok-bazargan.html             → /tarkhis-kala/gomrok-bazargan/
    ├── gomrok-maku.html                 → /tarkhis-kala/gomrok-maku/
    ├── gomrok-shahid-rajaei.html        → /tarkhis-kala/gomrok-shahid-rajaei/
    ├── gomrok-shahid-bahonar.html       → /tarkhis-kala/gomrok-shahid-bahonar/
    ├── gomrok-faroodgah-shiraz.html     → /tarkhis-kala/gomrok-faroodgah-shiraz/
    ├── jebel-ali.html                   → /tarkhis-kala/jebel-ali/
    ├── mantaqe-vizhe-eghtesadi-shiraz.html → /tarkhis-kala/mantaqe-vizhe-eghtesadi-shiraz/
    ├── bandar-lengeh.html               → /tarkhis-kala/bandar-lengeh/
    ├── eteraz-be-arzesh-gomroki.html    → /tarkhis-kala/eteraz-be-arzesh-gomroki/
    └── eteraz-be-tarife-gomroki.html    → /tarkhis-kala/eteraz-be-tarife-gomroki/
```

سلسله‌مراتب ناوبری بخش ترخیص کالا:

```text
ترخیص کالا (/tarkhis-kala/)
├── ترخیص کالا از چین (/tarkhis-kala/az-chin/)
├── ترخیص کالا از دبی (/tarkhis-kala/az-dubai/)
├── ترخیص کالا از جبل علی (/tarkhis-kala/jebel-ali/)
├── گمرک خرمشهر (/tarkhis-kala/gomrok-khoramshahr/)
├── گمرک بندرعباس (/tarkhis-kala/gomrok-bandar-abbas/)
├── گمرک بوشهر (/tarkhis-kala/gomrok-bushehr/)
├── گمرک غرب تهران (/tarkhis-kala/gomrok-gharb-tehran/)
├── گمرک فرودگاه امام خمینی (/tarkhis-kala/gomrok-faroodgah-emam/)
├── گمرک چابهار (/tarkhis-kala/gomrok-chabahar/)
├── گمرک شهریار (/tarkhis-kala/gomrok-shahriar/)
├── گمرک جلفا (/tarkhis-kala/gomrok-jolfa/)
├── گمرک بازرگان (/tarkhis-kala/gomrok-bazargan/)
├── گمرک و منطقه آزاد ماکو (/tarkhis-kala/gomrok-maku/)
├── بندر شهید رجایی (/tarkhis-kala/gomrok-shahid-rajaei/)
├── بندر شهید باهنر (/tarkhis-kala/gomrok-shahid-bahonar/)
├── فرودگاه شیراز (/tarkhis-kala/gomrok-faroodgah-shiraz/)
├── منطقه ویژه اقتصادی شیراز (/tarkhis-kala/mantaqe-vizhe-eghtesadi-shiraz/)
├── بندر لنگه (/tarkhis-kala/bandar-lengeh/)
├── اعتراض به ارزش گمرکی (/tarkhis-kala/eteraz-be-arzesh-gomroki/)
└── اعتراض به تعرفه گمرکی (/tarkhis-kala/eteraz-be-tarife-gomroki/)

واردات کالا (/services/import)
├── واردات کالا از دبی (/import/dubai/)
├── واردات کالا از امارات (/import/emarat/)
├── واردات کالا از چین (/import/china/)
├── واردات کالا از کره جنوبی (/import/south-korea/)
└── واردات کالا از ژاپن (/import/japan/)
```

---

## ۲. ساختار پیکربندی (`pages.config.json`)

```json
{
  "/tarkhis-kala/gomrok-chabahar/": {
    "file": "tarkhis-kala/gomrok-chabahar.html",
    "title": "ترخیص کالا از گمرک چابهار",
    "description": "راهنمای ترخیص کالا از گمرک و بندر چابهار؛ حمل دریایی و کانتینری، تخلیه و تحویل، اسناد دریایی، تشریفات گمرکی و حمل به سایر استان‌ها."
  }
}
```

> فایل `pages.config.json` در حال حاضر شامل **۲۵ ورودی** (۲۰ صفحه تحت `/tarkhis-kala/` و ۵ صفحه تحت `/import/`) است؛ ساختار هر ورودی دقیقاً مانند نمونه بالاست و کلیدهای موجود حذف یا تغییر نمی‌کنند.

### مشخصات فیلدها

| فیلد | نوع | الزامی | توضیح |
| --- | --- | --- | --- |
| کلید URL | `string` | بله | باید با `/` شروع شود، یکتا باشد و با مسیرهای رزروشده برنامه تداخل نداشته باشد. |
| `file` | `string` | بله | مسیر نسبی فایل HTML درون `content-pages/` با پسوند `.html` (هر فایل باید به یک آدرس یکتا متصل باشد). |
| `title` | `string` | بله | عنوان یکتای فارسی صفحه برای `<title>` و تیتر اصلی هدر. |
| `description` | `string` | بله | توضیحات متای یکتای فارسی برای موتورهای جستجو. |
| `canonical` | `string` | خیر | آدرس کانونیکال سفارشی هم‌دامنه با `https://sepantaholding.com` (در صورت عدم درج، به‌صورت خودکار ساخته می‌شود). |

---

## ۳. افزودن زیرصفحه جدید (بدون تغییر کد برنامه)

1. فایل محتوای HTML را با کدگذاری **UTF-8** درون `content-pages/` (مثلاً `content-pages/tarkhis-kala/gomrok-jolfa.html`) بسازید.
2. ورودی جدید را با `file`، `title` و `description` یکتا به `content-pages/pages.config.json` اضافه کنید.
3. سرویس را بازخوانی کنید (در محیط توسعه با رفرش صفحه؛ در سرور ویندوز با ریستارت سرویس NSSM).

صفحه‌هایی که زیرمجموعه `/tarkhis-kala/...` باشند به‌طور خودکار مسیر راهنمای `خانه > ترخیص کالا > عنوان صفحه` و صفحه‌های زیرمجموعه `/import/...` مسیر راهنمای `خانه > واردات کالا > عنوان صفحه`، کارت‌های صفحات مرتبط و ثبت خودکار در `sitemap.xml` را دریافت می‌کنند.

---

## ۴. الزامات سئو، محتوا و UTF-8 / RTL

- **دامنه تولید (Production Domain)**: تمام لینک‌های کانونیکال، Open Graph و `sitemap.xml` بر پایه `https://sepantaholding.com` تولید می‌شوند.
- **ساختار معنایی HTML**: تیتر اصلی صفحه (`<h1>`) در هدر صفحه رندر می‌شود؛ بنابراین بخش‌های داخل فایل HTML را با `<h2>` و زیربخش‌ها را با `<h3>` بنویسید.
- **راست‌به‌چپ و فونت**: تمام فایل‌ها با کدگذاری `UTF-8` ذخیره شده و در کانتینر `dir="rtl"` و `lang="fa"` نمایش داده می‌شوند. جداول به‌طور خودکار اسکرول افقی واکنش‌گرا دریافت می‌کنند.
- **لینک‌سازی داخلی**: در متن هر زیرصفحه، به صفحه مادر (`/tarkhis-kala/`) و صفحات مرتبط با متن لینک توصیفی فارسی ارجاع دهید و هرگز به آدرس قدیمی `/services/customs-clearance` لینک ندهید.

---

## ۵. امنیت (Security)

- مسیر فایل‌ها با `resolveContentFile()` اعتبارسنجی شده و مسیرهای مطلق، نام درایو ویندوز، UNC، توالی‌های `..` و `...`، کاراکترهای کنترلی و پسوندهای غیر از `.html` مسدود می‌شوند.
- لینک‌های نمادین (Symlinks) با `fs.realpathSync` بررسی می‌شوند تا خروج از پوشه `content-pages/` غیرممکن باشد.
- محتوای HTML با `sanitize-html` پاک‌سازی می‌شود: تگ‌های `<script>`، `<style>`، `<iframe>`، رویدادهای جاوااسکریپت (`onclick`, `onerror` و ...) و پروتکل `javascript:` حذف می‌شوند.
- مسیرهای اصلی برنامه (`/`, `/about`, `/services/*`, `/tarkhis-kala`, `/blog/*`, `/faq`, `/contact`, `/inquiry`, `/search`, `/terms`, `/privacy`, `/admin`, `/api/*`) رزرو شده‌اند و توسط `pages.config.json` بازنویسی نمی‌شوند.

---

## ۶. استقرار در Windows Server / IIS / NSSM

- پوشه `content-pages/` باید در ریشه استقرار برنامه (کنار `package.json` و `.next`) قرار داشته باشد و `AppDirectory` در NSSM روی ریشه پروژه تنظیم شود.
- تنظیم `skipTrailingSlashRedirect: true` و ریدایرکت `301` در `next.config.ts` تضمین می‌کند که آدرس‌های دارای اسلش انتهایی (مانند `/tarkhis-kala/` و زیرصفحه‌ها) مستقیماً با کد `200` پاسخ دهند و `/services/customs-clearance` با کد `301` به `/tarkhis-kala/` هدایت شود.
- در IIS URL Rewrite، تمامی درخواست‌های بدون پسوند فایل ایستا باید به پورت سرور Node.js هدایت شوند.

---

## ۷. منابع و راستی‌آزمایی اطلاعات مکانی

اطلاعات اختصاصی هر صفحه پیش از نگارش بررسی شده است. منابع مورد استفاده، عمومی و قابل ردیابی هستند و عبارت‌اند از: ویکی‌پدیای فارسی (گذرگاه مرزی بازرگان، منطقه آزاد تجاری–صنعتی ماکو، فرودگاه بین‌المللی شهید دستغیب شیراز)، گزارش‌های خبری سازمان‌ها و خبرگزاری‌های داخلی درباره بندر شهید رجایی، بندر شهید باهنر و منطقه آزاد ماکو، متن قوانین مرتبط با مناطق آزاد (از جمله قانون چگونگی اداره مناطق آزاد تجاری–صنعتی و احکام مربوط به ورود کالا به سرزمین اصلی)، و اطلاعات عمومی منتشرشده درباره سازمان بنادر و دریانوردی و سازمان راهداری و حمل‌ونقل جاده‌ای.

**قواعد نگارشی محتوای این بخش:**

- ارقام ظرفیتی، آمار تردد و بازه‌های زمانی قطعی **عمداً درج نشده‌اند** یا با عبارت‌های احتیاطی آمده‌اند؛ زیرا منابع عمومی با یکدیگر اختلاف دارند و مرجع قطعی، اعلام رسمی سازمان‌های ذی‌ربط است.
- هیچ‌یک از صفحات، رویه‌ای را به‌عنوان «قانون تأییدشده» ارائه نمی‌کند؛ هرجا احتمال تغییر مقررات وجود دارد، عبارت «باید استعلام شود» به کار رفته است.
- تفکیک مفاهیمی که بیشترین اشتباه را ایجاد می‌کنند (منطقه آزاد در برابر سرزمین اصلی، شهید رجایی در برابر شهید باهنر، و بازرگان در برابر جلفا) به‌صورت جدول مقایسه‌ای انجام شده است.

**مواردی که پیش از انتشار باید توسط کارشناس گمرکی شرکت تأیید شود:**

- ساعت کاری و ظرفیت روزانه گذرگاه بازرگان و وضعیت نوبت‌دهی تیرپارک‌ها.
- دامنه کالاهای مجاز در فرودگاه شیراز و فهرست گمرکات تخصصی هر ردیف تعرفه.
- شرایط دقیق انتقال کالا از منطقه آزاد ماکو به سرزمین اصلی و ضوابط ارزش افزوده.
- بازه‌های معافیت نگهداری کانتینر و تعرفه‌های جاری پایانه در بندر شهید رجایی.
- دامنه محموله‌های قابل پذیرش در بندر شهید باهنر.
- آخرین حد نصاب ریالی تعدیل‌شده موضوع تبصره ۴ ماده ۱۴۴ قانون امور گمرکی (مصوبات هیأت وزیران به استناد ماده ۱۵۶) و مهلت شکایت در دیوان عدالت اداری طبق آخرین اصلاحات قانونی.
- ظرفیت روز اسکله، آبخور مجاز و فهرست کالاهای قابل ترخیص در گمرک بندر لنگه.
- تعرفه‌های انبارداری و ضوابط جاری ورود و خروج کالا در منطقه ویژه اقتصادی شیراز (`seez.ir` / `freezones.ir`) و رویه‌های عملیاتی روز درگاه `dubaitrade.ae` برای محموله‌های جبل علی.
- ضوابط جاری ثبت سفارش، اولویت‌های ارزی، مجوزهای استاندارد اجباری، محدودیت‌های برند و واردات ماشین‌آلات و قطعات مستعمل (ماده ۴۲ آیین‌نامه اجرایی قانون مقررات صادرات و واردات) و وضعیت خطوط کشتیرانی و پرداخت برای صفحات `/import/*/`.

---

## ۸. اجرای آزمون‌ها و اعتبارسنجی

```bash
npm run typecheck
npm run lint
npm run build
node --conditions=react-server --import tsx --test tests/contentPages.unit.test.mts
BASE_URL=http://localhost:3000 node --conditions=react-server --import tsx --test tests/landing-pages.http.test.mts
```
