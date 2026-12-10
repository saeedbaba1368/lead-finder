/**
 * Unit tests for the landing-page filesystem, sanitization, canonical and configuration
 * rules. They run against a temporary fixture root, never the real content-pages folder.
 *
 * Run: node --conditions=react-server --import tsx --test tests/contentPages.unit.test.mts
 */
import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "content-pages-test-"));
const outsideDir = fs.mkdtempSync(path.join(os.tmpdir(), "content-pages-outside-"));
const contentDir = path.join(fixtureRoot, "content");
fs.mkdirSync(path.join(contentDir, "tarkhis-kala"), { recursive: true });
fs.writeFileSync(path.join(outsideDir, "secret.html"), "<p>outside the content root</p>");
fs.writeFileSync(path.join(outsideDir, "secret.txt"), "not html");

const GOOD_HTML = "<h2>عنوان</h2><p>متن آزمایشی فارسی</p>";
fs.writeFileSync(path.join(contentDir, "tarkhis-kala", "good.html"), GOOD_HTML);
fs.writeFileSync(path.join(contentDir, "note.txt"), "text");
fs.mkdirSync(path.join(contentDir, "folder.html"));

// Symlinks that escape the content root (file-level and directory-level).
const symlinksSupported = (() => {
  try {
    fs.symlinkSync(path.join(outsideDir, "secret.html"), path.join(contentDir, "probe-link.html"));
    fs.unlinkSync(path.join(contentDir, "probe-link.html"));
    return true;
  } catch {
    return false;
  }
})();
if (symlinksSupported) {
  fs.symlinkSync(path.join(outsideDir, "secret.html"), path.join(contentDir, "escape-file.html"));
  fs.symlinkSync(outsideDir, path.join(contentDir, "escape-dir"));
  fs.symlinkSync(path.join(contentDir, "tarkhis-kala", "good.html"), path.join(contentDir, "inside-link.html"));
}

let configVersion = 0;

function writeConfig(value: unknown) {
  const configPath = path.join(contentDir, "pages.config.json");
  fs.writeFileSync(configPath, typeof value === "string" ? value : JSON.stringify(value, null, 2), "utf8");
  // Filesystem timestamps can collide when fixtures are written back-to-back within
  // the same millisecond, which would leave the loader's mtime cache stale. Bump the
  // mtime explicitly so each fixture is treated as a fresh configuration.
  const bumped = new Date(Date.now() + ++configVersion);
  fs.utimesSync(configPath, bumped, bumped);
}

const VALID_ENTRY = {
  file: "tarkhis-kala/good.html",
  title: "عنوان آزمایشی",
  description: "توضیحات آزمایشی برای صفحه",
};

// Must be set before the module is imported: CONTENT_ROOT is read at load time.
process.env.CONTENT_PAGES_DIR = contentDir;
const mod = await import("../src/lib/contentPages.ts");
const { SITE } = await import("../src/lib/site.ts");

before(() => writeConfig({ "/tarkhis-kala/good/": VALID_ENTRY }));
after(() => {
  fs.rmSync(fixtureRoot, { recursive: true, force: true });
  fs.rmSync(outsideDir, { recursive: true, force: true });
});

describe("resolveContentFile: path rejection", () => {
  const rejected: [string, string][] = [
    ["/etc/passwd.html", "POSIX absolute path"],
    ["\\\\server\\share\\x.html", "UNC path"],
    ["//server/share/x.html", "UNC path (forward slashes)"],
    ["C:\\Windows\\win.html", "Windows drive path"],
    ["c:/inetpub/x.html", "Windows drive path (forward slashes)"],
    ["../x.html", "parent traversal"],
    ["tarkhis-kala/../../x.html", "nested traversal"],
    ["tarkhis-kala\\..\\..\\x.html", "Windows-style traversal"],
    ["tarkhis-kala/..%2f..%2fx.html", "encoded traversal literal"],
    ["tarkhis-kala/.../x.html", "triple-dot segment"],
    ["tarkhis-kala//good.html", "empty segment"],
    ["tarkhis-kala/./good.html", "dot segment"],
    ["tarkhis-kala/good.html?x=1", "query string"],
    ["tarkhis-kala/good.html#x", "fragment"],
    ["tarkhis-kala/good.html\0.txt", "null byte"],
    ["tarkhis-kala/good.html:stream", "colon / alternate data stream"],
    ["note.txt", "non-html extension"],
    ["tarkhis-kala/good.html.exe", "double extension"],
    ["folder.html", "directory named .html"],
    ["missing.html", "missing file"],
    ["", "empty string"],
    ["   ", "whitespace only"],
  ];
  for (const [input, label] of rejected) {
    test(`rejects ${label}: ${JSON.stringify(input)}`, () => {
      assert.equal(mod.resolveContentFile(input), null);
    });
  }
  test("rejects non-string input", () => {
    assert.equal(mod.resolveContentFile(42 as unknown), null);
    assert.equal(mod.resolveContentFile(undefined), null);
  });
});

describe("resolveContentFile: acceptance", () => {
  test("accepts a valid nested .html file and returns its real path", () => {
    const resolved = mod.resolveContentFile("tarkhis-kala/good.html");
    assert.equal(resolved, fs.realpathSync(path.join(contentDir, "tarkhis-kala", "good.html")));
  });
  test("accepts uppercase extension with the html suffix check", () => {
    fs.writeFileSync(path.join(contentDir, "UPPER.HTML"), GOOD_HTML);
    assert.equal(mod.resolveContentFile("UPPER.HTML"), fs.realpathSync(path.join(contentDir, "UPPER.HTML")));
  });
  test("accepts Windows backslash separators on any host", () => {
    assert.ok(mod.resolveContentFile("tarkhis-kala\\good.html"));
  });
});

describe("resolveContentFile: symbolic links and junctions", { skip: !symlinksSupported && "symlinks unsupported" }, () => {
  test("rejects a file symlink whose target is outside the content root", () => {
    assert.equal(mod.resolveContentFile("escape-file.html"), null);
  });
  test("rejects a directory symlink that escapes the content root", () => {
    assert.equal(mod.resolveContentFile("escape-dir/secret.html"), null);
  });
  test("accepts a symlink whose target stays inside the content root", () => {
    const resolved = mod.resolveContentFile("inside-link.html");
    assert.equal(resolved, fs.realpathSync(path.join(contentDir, "tarkhis-kala", "good.html")));
  });
  test("NOT TESTED: Windows directory junctions (requires a Windows host)", { skip: "Linux sandbox has no junctions" }, () => {});
});

describe("HTML sanitization", () => {
  const hostile = `
    <h1>تیتر</h1><h2>زیرتیتر</h2>
    <script>alert('x')</script><style>body{display:none}</style>
    <p onclick="alert(1)" style="color:red">پاراگراف</p>
    <a href="javascript:alert(1)">بد</a>
    <a href="//evil.example.com/x">نسبی</a>
    <a href="https://example.com">خوب</a>
    <img src="x" onerror="alert(1)" alt="الف">
    <iframe src="https://evil.example.com"></iframe>
    <table><tr><td>سلول</td></tr></table>
    <ol><li>یک</li></ol><ul><li>دو</li></ul>`;
  const clean = mod.renderContentHtml(hostile);
  test("removes script, style and iframe elements", () => {
    assert.ok(!/<script/i.test(clean));
    assert.ok(!/<style/i.test(clean));
    assert.ok(!/<iframe/i.test(clean));
  });
  test("removes event handlers and inline styles", () => {
    assert.ok(!/onclick|onerror/i.test(clean));
    assert.ok(!/style=/i.test(clean));
  });
  test("removes javascript: and protocol-relative links", () => {
    assert.ok(!/javascript:/i.test(clean));
    assert.ok(!/\/\/evil\.example\.com/.test(clean));
  });
  test("keeps safe https link and marks it external", () => {
    assert.match(clean, /href="https:\/\/example\.com"/);
    assert.match(clean, /rel="noopener noreferrer"/);
  });
  test("preserves h1, h2, lists, table and Persian text without rewriting headings", () => {
    assert.match(clean, /<h1>تیتر<\/h1>/);
    assert.match(clean, /<h2>زیرتیتر<\/h2>/);
    assert.match(clean, /<ol><li>یک<\/li><\/ol>/);
    assert.match(clean, /content-table-scroll/);
  });
});

describe("canonical validation", () => {
  test("accepts the same origin and matching path", () => {
    assert.equal(mod.validateCanonical(`${SITE.url}/tarkhis-kala/good/`, "/tarkhis-kala/good"), null);
  });
  test("rejects an external domain", () => {
    assert.match(mod.validateCanonical("https://evil.example.com/tarkhis-kala/good/", "/tarkhis-kala/good") ?? "", /production origin/);
  });
  test("rejects a different scheme on the same host", () => {
    const origin = new URL(SITE.url);
    const flipped = `${origin.protocol === "https:" ? "http:" : "https:"}//${origin.host}/tarkhis-kala/good/`;
    assert.ok(mod.validateCanonical(flipped, "/tarkhis-kala/good"));
  });
  test("rejects query strings and fragments", () => {
    assert.ok(mod.validateCanonical(`${SITE.url}/tarkhis-kala/good/?utm=1`, "/tarkhis-kala/good"));
    assert.ok(mod.validateCanonical(`${SITE.url}/tarkhis-kala/good/#x`, "/tarkhis-kala/good"));
  });
  test("rejects credentials in the URL", () => {
    const origin = new URL(SITE.url);
    assert.ok(mod.validateCanonical(`${origin.protocol}//u:p@${origin.host}/tarkhis-kala/good/`, "/tarkhis-kala/good"));
  });
  test("rejects a canonical pointing at another path", () => {
    assert.match(mod.validateCanonical(`${SITE.url}/other/`, "/tarkhis-kala/good") ?? "", /must equal the page URL/);
  });
  test("rejects malformed and non-string values", () => {
    assert.ok(mod.validateCanonical("not a url", "/x"));
    assert.ok(mod.validateCanonical("https://", "/x"));
    assert.ok(mod.validateCanonical(123, "/x"));
  });
});

describe("configuration validation", () => {
  const run = (value: unknown) => {
    writeConfig(value);
    return mod.validatePagesConfig();
  };
  test("valid configuration passes", () => {
    assert.equal(run({ "/tarkhis-kala/good/": VALID_ENTRY }).valid, true);
  });
  test("invalid JSON syntax is reported", () => {
    const result = run('{ "/tarkhis-kala/good/": { ');
    assert.equal(result.valid, false);
    assert.match(result.errors[0], /Invalid JSON/);
  });
  test("root must be an object", () => {
    assert.equal(run([1, 2]).valid, false);
  });
  test("duplicate raw URL keys are reported", () => {
    const raw = `{"/tarkhis-kala/good/": ${JSON.stringify(VALID_ENTRY)}, "/tarkhis-kala/good/": ${JSON.stringify(VALID_ENTRY)}}`;
    assert.match(run(raw).errors.join("\n"), /Duplicate URL key/);
  });
  test("duplicate normalized URLs are reported", () => {
    const result = run({ "/tarkhis-kala/good/": VALID_ENTRY, "/tarkhis-kala/good": VALID_ENTRY });
    assert.match(result.errors.join("\n"), /Duplicate normalized URL/);
  });
  test("duplicate file mappings are reported", () => {
    const result = run({ "/a/x/": VALID_ENTRY, "/b/y/": VALID_ENTRY });
    assert.match(result.errors.join("\n"), /Duplicate file mapping/);
  });
  test("missing required fields are reported", () => {
    const result = run({ "/a/x/": { file: "tarkhis-kala/good.html", title: "", description: "" } });
    assert.match(result.errors.join("\n"), /Missing or empty "title"/);
    assert.match(result.errors.join("\n"), /Missing or empty "description"/);
  });
  test("missing file is reported", () => {
    const result = run({ "/a/x/": { ...VALID_ENTRY, file: "tarkhis-kala/absent.html" } });
    assert.match(result.errors.join("\n"), /missing, not an \.html regular file/);
  });
  test("absolute and traversal file paths are reported", () => {
    const result = run({ "/a/x/": { ...VALID_ENTRY, file: "../../etc/passwd.html" } });
    assert.equal(result.valid, false);
  });
  test("reserved application routes cannot be overridden", () => {
    const result = run({
      "/about": VALID_ENTRY,
      "/tarkhis-kala/": VALID_ENTRY,
      "/blog/hijack/": VALID_ENTRY,
    });
    assert.match(result.errors.join("\n"), /URL "\/about" conflicts with existing application route/);
    assert.match(result.errors.join("\n"), /URL "\/tarkhis-kala\/" conflicts with existing application route/);
    assert.match(result.errors.join("\n"), /reserved application namespace/);
  });
  test("configured trailing slash is preserved in default canonical URL", () => {
    writeConfig({ "/tarkhis-kala/good/": VALID_ENTRY });
    const entry = mod.loadConfig().get("/tarkhis-kala/good");
    assert.ok(entry);
    assert.equal(entry.canonical, `${SITE.url}/tarkhis-kala/good/`);
  });
  test("the root URL cannot be mapped", () => {
    assert.match(run({ "/": VALID_ENTRY }).errors.join("\n"), /Root URL/);
  });
  test("external canonical in configuration is reported", () => {
    const result = run({ "/a/x/": { ...VALID_ENTRY, canonical: "https://evil.example.com/a/x/" } });
    assert.match(result.errors.join("\n"), /Invalid canonical/);
  });
  test("runtime loader excludes invalid entries and keeps valid ones", () => {
    writeConfig({ "/ok/one/": VALID_ENTRY, "/bad/two/": { file: "missing.html", title: "t", description: "d" } });
    const keys = [...mod.loadConfig().keys()];
    assert.deepEqual(keys, ["/ok/one"]);
  });
});

describe("splitContentHtmlAtMiddleHeading", () => {
  const section = (label: string, filler: string) => `<h2>${label}</h2><p>${filler}</p>`;

  test("splits at the eligible H2 closest to 45% without losing content", () => {
    const html = [
      "<p>مقدمه</p>",
      section("یک", "ا".repeat(400)),
      section("دو", "ب".repeat(400)),
      section("سه", "ج".repeat(400)),
      section("چهار", "د".repeat(400)),
      section("پنج", "ه".repeat(400)),
    ].join("");
    const { before, after } = mod.splitContentHtmlAtMiddleHeading(html);
    assert.equal(before + after, html);
    assert.ok(before.includes("مقدمه"));
    assert.ok(after.startsWith("<h2>سه</h2>"), after.slice(0, 60));
  });

  test("does not split at the first or last heading when at least three exist", () => {
    const html = [
      section("آغاز", "الف".repeat(2500)),
      section("میانی", "ب".repeat(250)),
      section("پایان", "ج".repeat(250)),
    ].join("");
    const { before, after } = mod.splitContentHtmlAtMiddleHeading(html);
    assert.equal(before + after, html);
    assert.ok(after.startsWith("<h2>میانی</h2>"));
  });

  test("falls back to the whole document when fewer than two H2 headings exist", () => {
    const html = "<p>فقط مقدمه</p><h2>تنها بخش</h2><p>متن</p>";
    assert.deepEqual(mod.splitContentHtmlAtMiddleHeading(html), { before: html, after: "" });
  });

  test("uses the second heading when there are exactly two headings", () => {
    const html = section("یک", "الف".repeat(500)) + section("دو", "ب".repeat(500));
    const { before, after } = mod.splitContentHtmlAtMiddleHeading(html);
    assert.equal(before + after, html);
    assert.ok(after.startsWith("<h2>دو</h2>"));
  });
});
