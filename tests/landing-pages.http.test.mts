/**
 * End-to-end HTTP tests against a running production server.
 *   BASE_URL=http://localhost:3000 node --conditions=react-server --import tsx --test tests/landing-pages.http.test.mts
 * If the server is unreachable every test is reported as SKIP ("NOT TESTED"), never PASS.
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
const config = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "content-pages", "pages.config.json"), "utf8")
) as Record<string, { file: string; title: string; description: string }>;

const SUBPAGE_URLS = [
  "/tarkhis-kala/az-chin/",
  "/tarkhis-kala/az-dubai/",
  "/tarkhis-kala/gomrok-khoramshahr/",
  "/tarkhis-kala/gomrok-bandar-abbas/",
  "/tarkhis-kala/gomrok-bushehr/",
  "/tarkhis-kala/gomrok-gharb-tehran/",
  "/tarkhis-kala/gomrok-faroodgah-emam/",
  "/tarkhis-kala/gomrok-chabahar/",
  "/tarkhis-kala/gomrok-shahriar/",
  "/tarkhis-kala/gomrok-jolfa/",
  "/tarkhis-kala/gomrok-bazargan/",
  "/tarkhis-kala/gomrok-maku/",
  "/tarkhis-kala/gomrok-shahid-rajaei/",
  "/tarkhis-kala/gomrok-shahid-bahonar/",
  "/tarkhis-kala/gomrok-faroodgah-shiraz/",
  "/tarkhis-kala/jebel-ali/",
  "/tarkhis-kala/mantaqe-vizhe-eghtesadi-shiraz/",
  "/tarkhis-kala/bandar-lengeh/",
  "/tarkhis-kala/eteraz-be-arzesh-gomroki/",
  "/tarkhis-kala/eteraz-be-tarife-gomroki/",
];
const IMPORT_URLS = [
  "/import/dubai/",
  "/import/emarat/",
  "/import/china/",
  "/import/south-korea/",
  "/import/japan/",
];
const ALL_CONFIG_URLS = [...SUBPAGE_URLS, ...IMPORT_URLS];
const TEN_FAQ_URLS = [
  "/tarkhis-kala/jebel-ali/",
  "/tarkhis-kala/mantaqe-vizhe-eghtesadi-shiraz/",
  "/tarkhis-kala/bandar-lengeh/",
  "/tarkhis-kala/eteraz-be-arzesh-gomroki/",
  "/tarkhis-kala/eteraz-be-tarife-gomroki/",
];
const ALL_TARKHIS_URLS = ["/tarkhis-kala/", ...SUBPAGE_URLS];
const ALL_LANDING_URLS = ["/tarkhis-kala/", ...ALL_CONFIG_URLS];

const { SITE } = await import("../src/lib/site.ts");

const serverUp = await fetch(`${BASE}/api/health`, { signal: AbortSignal.timeout(5000) })
  .then((res) => res.status === 200)
  .catch(() => false);
const skipReason = () => (serverUp ? false : `NOT TESTED: no server at ${BASE}`);

async function get(pathname: string) {
  const res = await fetch(`${BASE}${pathname}`, {
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
  return { status: res.status, headers: res.headers, body: await res.text() };
}

describe("A. pages.config.json & HTML files integrity", () => {
  test("pages.config.json registers all twenty-five configured custom pages", () => {
    assert.deepEqual(Object.keys(config).sort(), [...ALL_CONFIG_URLS].sort());
  });
  for (const url of SUBPAGE_URLS) {
    test(`HTML file for ${url} exists, is UTF-8 Persian, and links to /tarkhis-kala/`, () => {
      const entry = config[url];
      assert.ok(entry && entry.file && entry.title && entry.description);
      const htmlPath = path.join(process.cwd(), "content-pages", entry.file);
      assert.ok(fs.existsSync(htmlPath), `Missing ${htmlPath}`);
      const content = fs.readFileSync(htmlPath, "utf8");
      assert.ok(content.length > 2500, `${entry.file} should have substantial unique content`);
      assert.ok(content.includes('href="/tarkhis-kala/"'), `${entry.file} must link back to /tarkhis-kala/`);
      assert.ok(!content.includes("/services/customs-clearance"), `${entry.file} must not link to old URL`);
    });
  }
  for (const url of IMPORT_URLS) {
    test(`HTML file for ${url} exists, is UTF-8 Persian, and links to /services/import and /contact`, () => {
      const entry = config[url];
      assert.ok(entry && entry.file && entry.title && entry.description);
      const htmlPath = path.join(process.cwd(), "content-pages", entry.file);
      assert.ok(fs.existsSync(htmlPath), `Missing ${htmlPath}`);
      const content = fs.readFileSync(htmlPath, "utf8");
      assert.ok(content.length > 5000, `${entry.file} should have substantial unique content`);
      assert.ok(content.includes('href="/services/import"'), `${entry.file} must link to /services/import`);
      assert.ok(content.includes('href="/contact"'), `${entry.file} must link to /contact`);
      assert.ok(!content.includes("/services/customs-clearance"), `${entry.file} must not link to old URL`);
    });
  }
  test("all twenty-five HTML custom pages have distinct content", () => {
    const bodies = ALL_CONFIG_URLS.map((u) =>
      fs.readFileSync(path.join(process.cwd(), "content-pages", config[u].file), "utf8")
    );
    assert.equal(new Set(bodies).size, ALL_CONFIG_URLS.length);
  });
  test("each of the five newest pages contains exactly 10 unique, non-empty FAQs (50 total)", () => {
    const stripTags = (s: string) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    const allQuestions = new Set<string>();
    let totalFaqs = 0;
    for (const url of TEN_FAQ_URLS) {
      const html = fs.readFileSync(path.join(process.cwd(), "content-pages", config[url].file), "utf8");
      const faqStart = html.search(/<h2[^>]*id="faq"[^>]*>/);
      assert.ok(faqStart !== -1, `Missing <h2 id="faq"> in ${url}`);
      const afterStart = html.slice(faqStart);
      const nextH2 = afterStart.indexOf("<h2", 4);
      const faqSection = nextH2 === -1 ? afterStart : afterStart.slice(0, nextH2);
      const pairs = [...faqSection.matchAll(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)];
      const h3Count = [...faqSection.matchAll(/<h3\b/g)].length;
      assert.equal(h3Count, 10, `${url}: expected 10 <h3> questions, got ${h3Count}`);
      assert.equal(pairs.length, 10, `${url}: expected 10 Q&A pairs, got ${pairs.length}`);
      const pageQuestions = new Set<string>();
      for (const [, qRaw, aRaw] of pairs) {
        const q = stripTags(qRaw);
        const a = stripTags(aRaw);
        assert.ok(q.length > 10, `${url}: question too short: ${q}`);
        assert.ok(a.length > 60, `${url}: answer too short for "${q}"`);
        assert.ok(!pageQuestions.has(q), `${url}: duplicate question "${q}"`);
        assert.ok(!allQuestions.has(q), `Duplicate question across pages: "${q}"`);
        pageQuestions.add(q);
        allQuestions.add(q);
      }
      totalFaqs += pairs.length;
    }
    assert.equal(totalFaqs, 50, `Expected 50 total FAQs, got ${totalFaqs}`);
  });
  test("each of the five /import/ country pages contains exactly 10 unique, non-empty FAQs (50 total)", () => {
    const stripTags = (s: string) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    const allQuestions = new Set<string>();
    const allAnswers = new Set<string>();
    let totalFaqs = 0;
    for (const url of IMPORT_URLS) {
      const html = fs.readFileSync(path.join(process.cwd(), "content-pages", config[url].file), "utf8");
      const faqStart = html.search(/<h2[^>]*id="faq"[^>]*>/);
      assert.ok(faqStart !== -1, `Missing <h2 id="faq"> in ${url}`);
      const afterStart = html.slice(faqStart);
      const nextH2 = afterStart.indexOf("<h2", 4);
      const faqSection = nextH2 === -1 ? afterStart : afterStart.slice(0, nextH2);
      const pairs = [...faqSection.matchAll(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)];
      const h3Count = [...faqSection.matchAll(/<h3\b/g)].length;
      assert.equal(h3Count, 10, `${url}: expected 10 <h3> questions, got ${h3Count}`);
      assert.equal(pairs.length, 10, `${url}: expected 10 Q&A pairs, got ${pairs.length}`);
      const pageQuestions = new Set<string>();
      for (const [, qRaw, aRaw] of pairs) {
        const q = stripTags(qRaw);
        const a = stripTags(aRaw);
        assert.ok(q.length > 10, `${url}: question too short: ${q}`);
        assert.ok(a.length > 80, `${url}: answer too short for "${q}"`);
        assert.ok(!pageQuestions.has(q), `${url}: duplicate question "${q}"`);
        assert.ok(!allQuestions.has(q), `Duplicate question across import pages: "${q}"`);
        assert.ok(!allAnswers.has(a), `Duplicate answer across import pages: "${q}"`);
        pageQuestions.add(q);
        allQuestions.add(q);
        allAnswers.add(a);
      }
      totalFaqs += pairs.length;
    }
    assert.equal(totalFaqs, 50, `Expected 50 total FAQs across import pages, got ${totalFaqs}`);
  });
});

describe("B. direct HTTP 200 for /tarkhis-kala/, 20 customs subpages, and 5 import pages", () => {
  for (const url of ALL_LANDING_URLS) {
    test(`direct HTTP 200 for ${url}`, { skip: skipReason() }, async () => {
      const res = await get(url);
      assert.equal(res.status, 200, `Expected direct 200 for ${url}, got ${res.status}`);
      assert.ok(res.body.includes('dir="rtl"'));
      assert.ok(!res.body.includes('href="/services/customs-clearance"'));
    });
  }
  test("main /tarkhis-kala/ page links to all 20 subpages", { skip: skipReason() }, async () => {
    const { status, body } = await get("/tarkhis-kala/");
    assert.equal(status, 200);
    for (const subUrl of SUBPAGE_URLS) {
      assert.ok(body.includes(`href="${subUrl}"`), `Main page missing link to ${subUrl}`);
    }
  });
  test("/services/import links to all 5 country-specific /import/ pages", { skip: skipReason() }, async () => {
    const { status, body } = await get("/services/import");
    assert.equal(status, 200);
    for (const importUrl of IMPORT_URLS) {
      assert.ok(body.includes(`href="${importUrl}"`), `/services/import missing link to ${importUrl}`);
    }
  });
  test("homepage / displays both specialized customs (20 links) and import (5 links) sections cleanly", { skip: skipReason() }, async () => {
    const { status, body } = await get("/");
    assert.equal(status, 200);
    assert.ok(!body.includes("e2b.app"), "Homepage must not contain temporary preview URLs");

    const customsMatch = body.match(/<section[^>]*id="specialized-customs"[^>]*>([\s\S]*?)<\/section>/);
    assert.ok(customsMatch, "Missing #specialized-customs section on /");
    const customsHtml = customsMatch[1];
    assert.ok(customsHtml.includes("بخش‌های تخصصی ترخیص کالا"), "Missing customs section heading");
    for (const subUrl of SUBPAGE_URLS) {
      assert.ok(customsHtml.includes(`href="${subUrl}"`), `Homepage customs section missing ${subUrl}`);
    }

    const importMatch = body.match(/<section[^>]*id="specialized-import"[^>]*>([\s\S]*?)<\/section>/);
    assert.ok(importMatch, "Missing #specialized-import section on /");
    const importHtml = importMatch[1];
    assert.ok(importHtml.includes("بخش‌های تخصصی واردات کالا"), "Missing import section heading");
    assert.ok(
      importHtml.includes("دسترسی مستقیم به راهنمای واردات از کشورهای مختلف و مسیرهای تأمین کالا"),
      "Missing exact import section subtitle"
    );
    const expectedImports: [string, string][] = [
      ["/import/dubai/", "واردات کالا از دبی"],
      ["/import/emarat/", "واردات کالا از امارات"],
      ["/import/china/", "واردات کالا از چین"],
      ["/import/south-korea/", "واردات کالا از کره جنوبی"],
      ["/import/japan/", "واردات کالا از ژاپن"],
    ];
    for (const [href, title] of expectedImports) {
      assert.ok(importHtml.includes(`href="${href}"`), `Homepage import section missing ${href}`);
      assert.ok(importHtml.includes(title), `Homepage import section missing title ${title}`);
    }
    assert.ok(importHtml.includes("مشاهده راهنما"), "Homepage import section missing visible action text");

    // Ensure unique HTML element IDs and unique H2 headings across the homepage
    const htmlWithoutScripts = body.replace(/<script[\s\S]*?<\/script>/gi, "");
    const ids = [...htmlWithoutScripts.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `Duplicate IDs on homepage: ${ids.join(", ")}`);
    const h2s = [...htmlWithoutScripts.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) =>
      m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
    );
    assert.equal(new Set(h2s).size, h2s.length, `Duplicate H2 headings on homepage: ${h2s.join(" | ")}`);
  });
  test("unknown landing page returns HTTP 404 without leaking paths", { skip: skipReason() }, async () => {
    const { status, body } = await get("/tarkhis-kala/nonexistent/");
    assert.equal(status, 404);
    assert.ok(!/content-pages|pages\.config|node_modules/.test(body));
  });
});

describe("B2. consultation CTA relocated to the middle of landing pages", () => {
  const visibleHtml = (html: string) =>
    html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<!--\s*-->/g, "");

  for (const url of ALL_CONFIG_URLS) {
    const isImport = url.startsWith("/import/");
    const ctaId = isImport ? "import-cta-heading" : "subpage-cta-heading";
    const relatedHeading = isImport
      ? "سایر راهنماهای واردات کالا بر اساس کشور"
      : "سایر راهنماها و خدمات بخش ترخیص کالا";

    test(`${url} shows the consultation CTA once, mid-article, before FAQ and related guides`, { skip: skipReason() }, async () => {
      const expectedHeading = `نیاز به مشاوره تخصصی برای ${config[url].title} دارید؟`;
      const { status, body: rawBody } = await get(url);
      assert.equal(status, 200);
      const body = visibleHtml(rawBody);

      const headingOccurrences = body.split(expectedHeading).length - 1;
      assert.equal(headingOccurrences, 1, `${url}: expected exactly one target CTA heading, got ${headingOccurrences}`);
      assert.equal(body.split(`id="${ctaId}"`).length - 1, 1, `${url}: expected exactly one #${ctaId}`);

      const articleStarts = [...body.matchAll(/<article\b/g)].map((m) => m.index ?? 0);
      assert.ok(articleStarts.length >= 2, `${url}: expected article split around the CTA, got ${articleStarts.length} article(s)`);
      const ctaIndex = body.indexOf(`id="${ctaId}"`);
      assert.ok(ctaIndex > articleStarts[0], `${url}: CTA must follow the introductory article content`);
      assert.ok(ctaIndex < articleStarts.at(-1)!, `${url}: CTA must appear before the remaining article content`);

      const faqHeadingOffset = body.slice(articleStarts[0]).search(/<h2[^>]*>[^<]*سوالات متداول/);
      const faqIndex = faqHeadingOffset === -1 ? -1 : articleStarts[0] + faqHeadingOffset;
      assert.ok(faqIndex > ctaIndex, `${url}: CTA must appear before the FAQ section`);
      const relatedIndex = body.indexOf(relatedHeading);
      assert.ok(relatedIndex > ctaIndex, `${url}: CTA must appear before related-page guides`);
    });
  }

  test("/tarkhis-kala/ consultation CTA is in the middle (after process, before documents) and appears once", { skip: skipReason() }, async () => {
    const { status, body: rawBody } = await get("/tarkhis-kala/");
    assert.equal(status, 200);
    const body = visibleHtml(rawBody);
    const heading = "آماده بررسی اسناد و ترخیص محموله شما هستیم";
    assert.equal(body.split(heading).length - 1, 1, "Hub consultation CTA heading must appear exactly once");
    assert.equal(body.split('id="service-online-heading"').length - 1, 1);

    const processIndex = body.indexOf('id="process-heading"');
    const ctaIndex = body.indexOf('id="service-online-heading"');
    const docsIndex = body.indexOf("مدارک مورد نیاز و فرایند اظهار و ارزیابی گمرکی");
    assert.ok(processIndex !== -1 && ctaIndex > processIndex, "Hub CTA must follow the process section");
    assert.ok(docsIndex !== -1 && ctaIndex < docsIndex, "Hub CTA must precede the documents/evaluation section");
  });
});

describe("C. old URL permanent HTTP 301 redirect", () => {
  test("/services/customs-clearance returns HTTP 301 to /tarkhis-kala/", { skip: skipReason() }, async () => {
    const { status, headers } = await get("/services/customs-clearance");
    assert.equal(status, 301);
    assert.equal(headers.get("location"), "/tarkhis-kala/");
  });
  test("/services/customs-clearance preserves query parameters on 301 redirect", { skip: skipReason() }, async () => {
    const { status, headers } = await get("/services/customs-clearance?utm_source=google&ref=nav");
    assert.equal(status, 301);
    assert.equal(headers.get("location"), "/tarkhis-kala/?utm_source=google&ref=nav");
  });
  test("following /services/customs-clearance reaches HTTP 200 in 1 hop with no loop", { skip: skipReason() }, async () => {
    const hop1 = await get("/services/customs-clearance");
    assert.equal(hop1.status, 301);
    const loc = hop1.headers.get("location");
    assert.equal(loc, "/tarkhis-kala/");
    const hop2 = await get(loc!);
    assert.equal(hop2.status, 200);
  });
});

describe("D. SEO metadata, canonicals, breadcrumbs & uniqueness", () => {
  test("main /tarkhis-kala/ page has required title, canonical, OG & structured data", { skip: skipReason() }, async () => {
    const { body } = await get("/tarkhis-kala/");
    const title = body.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
    const description = body.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
    const canonicals = [...body.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
    const ogUrl = body.match(/<meta property="og:url" content="([^"]*)"/)?.[1] ?? null;

    assert.equal(title, "ترخیص کالا | خدمات تخصصی ترخیص کالا | سپنتا هلدینگ");
    assert.ok(description.length > 30);
    assert.deepEqual(canonicals, [`${SITE.url}/tarkhis-kala/`]);
    assert.equal(ogUrl, `${SITE.url}/tarkhis-kala/`);
    assert.ok(body.includes('"@type":"BreadcrumbList"'));
    assert.ok(body.includes('"@type":"FAQPage"'));
  });

  for (const url of SUBPAGE_URLS) {
    test(`subpage ${url} has unique title, description, single canonical, OG & breadcrumb`, { skip: skipReason() }, async () => {
      const { body } = await get(url);
      const title = body.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
      const description = body.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
      const canonicals = [...body.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
      const ogUrl = body.match(/<meta property="og:url" content="([^"]*)"/)?.[1] ?? null;

      assert.ok(title.startsWith(config[url].title), `Unexpected title: ${title}`);
      assert.equal(description, config[url].description);
      assert.deepEqual(canonicals, [`${SITE.url}${url}`]);
      assert.equal(ogUrl, `${SITE.url}${url}`);
      assert.ok(body.includes('href="/tarkhis-kala/"'), `Breadcrumb/link to /tarkhis-kala/ missing on ${url}`);
      assert.ok(body.includes('"@type":"BreadcrumbList"'));
    });
  }

  for (const url of IMPORT_URLS) {
    test(`import page ${url} has unique title, description, single canonical, OG & breadcrumb`, { skip: skipReason() }, async () => {
      const { body } = await get(url);
      const title = body.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
      const description = body.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
      const canonicals = [...body.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
      const ogUrl = body.match(/<meta property="og:url" content="([^"]*)"/)?.[1] ?? null;
      const h1s = [...body.matchAll(/<h1\b/g)];

      assert.equal(h1s.length, 1, `Expected 1 <h1> on ${url}, got ${h1s.length}`);
      assert.ok(title.startsWith(config[url].title), `Unexpected title: ${title}`);
      assert.equal(description, config[url].description);
      assert.deepEqual(canonicals, [`${SITE.url}${url}`]);
      assert.equal(ogUrl, `${SITE.url}${url}`);
      assert.ok(body.includes('href="/services/import"'), `Breadcrumb/link to /services/import missing on ${url}`);
      assert.ok(body.includes('"@type":"BreadcrumbList"'));
    });
  }

  test("titles, descriptions, and canonicals are unique across all 26 landing pages", { skip: skipReason() }, async () => {
    const titles: string[] = [];
    const descriptions: string[] = [];
    const canonicals: string[] = [];
    for (const url of ALL_LANDING_URLS) {
      const { body } = await get(url);
      titles.push(body.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
      descriptions.push(body.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "");
      canonicals.push(body.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? "");
    }
    assert.equal(new Set(titles).size, ALL_LANDING_URLS.length);
    assert.equal(new Set(descriptions).size, ALL_LANDING_URLS.length);
    assert.equal(new Set(canonicals).size, ALL_LANDING_URLS.length);
  });
});

describe("E. sitemap & robots", () => {
  test("sitemap responds 200, includes all 26 landing URLs, excludes old URL, and has no duplicates", { skip: skipReason() }, async () => {
    const { status, body } = await get("/sitemap.xml");
    assert.equal(status, 200);
    const locs = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.equal(new Set(locs).size, locs.length, "Duplicate URLs in sitemap.xml");

    for (const url of ALL_LANDING_URLS) {
      assert.ok(locs.includes(`${SITE.url}${url}`), `Missing ${SITE.url}${url} in sitemap.xml`);
    }
    assert.ok(!locs.includes(`${SITE.url}/services/customs-clearance`), "Old URL must be excluded from sitemap");
    assert.ok(!locs.includes(`${SITE.url}/services/customs-clearance/`), "Old slash URL must be excluded from sitemap");

    for (const preserved of ["", "/about", "/services", "/services/import", "/services/export", "/services/currency-obligations", "/contact", "/terms", "/privacy"]) {
      assert.ok(locs.includes(`${SITE.url}${preserved}`), `Preserved route ${preserved || "/"} missing from sitemap`);
    }
  });
  test("robots.txt references sitemap on https://sepantaholding.com", { skip: skipReason() }, async () => {
    const { status, body } = await get("/robots.txt");
    assert.equal(status, 200);
    assert.ok(body.includes(`Sitemap: ${SITE.url}/sitemap.xml`));
  });
});

describe("F. traversal and direct-file security over HTTP", () => {
  const attacks = [
    "/tarkhis-kala/../../package.json",
    "/tarkhis-kala/..%2f..%2fpackage.json",
    "/tarkhis-kala/%2e%2e/%2e%2e/.env",
    "/tarkhis-kala/..%5c..%5cpackage.json",
    "/content-pages/pages.config.json",
    "/content-pages/tarkhis-kala/az-chin.html",
    "/tarkhis-kala/az-chin.html",
    "/import/../../package.json",
    "/import/dubai.html",
    "/content-pages/import/dubai.html",
  ];
  for (const attack of attacks) {
    test(`${attack} is blocked and leaks nothing`, { skip: skipReason() }, async () => {
      const { status, body } = await get(attack);
      assert.ok(status === 404 || status === 400, `status ${status}`);
      assert.ok(!/DATABASE_URL|"dependencies"|sanitize-html|ADMIN_PASSWORD|"scripts"/.test(body));
    });
  }
});

describe("G. existing application routes & internal link migration", () => {
  const routes = [
    "/",
    "/about",
    "/services",
    "/services/import",
    "/services/export",
    "/services/currency-obligations",
    "/blog",
    "/blog/customs-clearance-guide-1404",
    "/faq",
    "/contact",
    "/search?q=ترخیص",
    "/terms",
    "/privacy",
  ];
  for (const route of routes) {
    test(`${route} returns HTTP 200 and contains no link to old /services/customs-clearance`, { skip: skipReason() }, async () => {
      const { status, body } = await get(encodeURI(route));
      assert.equal(status, 200);
      assert.ok(!body.includes('href="/services/customs-clearance"'), `Old link found on ${route}`);
    });
  }
  test("/blog/category/customs redirects cleanly to /blog?category=customs", { skip: skipReason() }, async () => {
    const { status, headers } = await get("/blog/category/customs");
    assert.ok(status >= 300 && status < 400);
    assert.equal(headers.get("location"), "/blog?category=customs");
  });
  test("/inquiry still redirects externally (308)", { skip: skipReason() }, async () => {
    const { status, headers } = await get("/inquiry");
    assert.equal(status, 308);
    assert.equal(headers.get("location"), SITE.onlineClearanceUrl);
  });
});
