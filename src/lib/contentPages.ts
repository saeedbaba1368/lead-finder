import "server-only";
import fs from "node:fs";
import path from "node:path";
import sanitizeHtml from "sanitize-html";
import { SITE } from "./site";

/* ------------------------------------------------------------------ */
/*  Dynamic HTML Landing Pages (content-pages/pages.config.json)        */
/*  Production-ready URL -> HTML file mapping with path security,       */
/*  symlink checks, validation, sanitization, and RTL/UTF-8 support.     */
/* ------------------------------------------------------------------ */

export const CONTENT_ROOT = process.env.CONTENT_PAGES_DIR
  ? path.resolve(process.env.CONTENT_PAGES_DIR)
  : path.resolve(process.cwd(), "content-pages");

export const CONFIG_PATH = path.join(CONTENT_ROOT, "pages.config.json");
const MAX_HTML_BYTES = 1_000_000;

export type ContentPageEntry = {
  /** Public URL path exactly as configured (used for canonical and display). */
  url: string;
  /** Normalized path used for routing lookup. */
  matchKey: string;
  file: string;
  title: string;
  description: string;
  canonical: string;
};

export type ContentPage = ContentPageEntry & {
  html: string;
  /** True when the HTML file already contains an <h1> tag. */
  hasH1: boolean;
};

export type ConfigValidationResult = {
  valid: boolean;
  errors: string[];
  warnings: string[];
  entryCount: number;
};

/* --------------------------- Reserved Routes --------------------------- */

const RESERVED_EXACT_ROUTES = new Set([
  "/",
  "/about",
  "/services",
  "/services/import",
  "/services/export",
  "/services/customs-clearance",
  "/services/currency-obligations",
  "/tarkhis-kala",
  "/blog",
  "/faq",
  "/contact",
  "/inquiry",
  "/search",
  "/terms",
  "/privacy",
  "/sitemap.xml",
  "/robots.txt",
  "/icon.svg",
]);

const RESERVED_PREFIXES = ["/api/", "/_next/", "/admin", "/blog/"];

/* --------------------------- Path Resolution --------------------------- */

/**
 * Normalizes an incoming URL path:
 *  - Strips query string and fragment.
 *  - Decodes percent-encoding safely.
 *  - Collapses multiple slashes.
 *  - Strips trailing slash (except root "/").
 */
export function normalizeUrlPath(value: string): string {
  if (typeof value !== "string") return "/";
  const raw = value.split(/[?#]/)[0] ?? "";
  let decoded = raw.replace(/\\/g, "/");
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    /* keep raw on malformed percent-encoding */
  }
  const collapsed = `/${decoded}`.replace(/\/{2,}/g, "/");
  return collapsed.length > 1 ? collapsed.replace(/\/+$/, "") : "/";
}

/**
 * Safely resolves a relative file path inside the content-pages directory.
 * Security protections:
 *  1. Rejects non-string and empty paths.
 *  2. Rejects null bytes and control characters.
 *  3. Rejects absolute paths (POSIX /, Windows drive letter C:\, UNC \\).
 *  4. Rejects traversal attempts (.. and ... sequences).
 *  5. Rejects paths without a case-insensitive .html extension.
 *  6. Ensures resolved path stays inside CONTENT_ROOT.
 *  7. Resolves symlinks using realpathSync and ensures real target stays inside real CONTENT_ROOT.
 *  8. Rejects symlinks pointing outside the permitted directory.
 *  9. Handles Windows and POSIX path separators cross-platform.
 * 10. Rejects directories or non-regular files.
 *
 * Returns the canonical real file path on success, or null on any validation failure.
 */
export function resolveContentFile(file: unknown): string | null {
  if (typeof file !== "string") return null;
  const trimmed = file.trim();
  if (!trimmed) return null;

  // Reject null bytes, control characters, URL query/hash, or invalid filename characters
  if (/[\0\x01-\x1f\x7f?#<>|":*]/.test(trimmed)) return null;

  // Reject absolute paths:
  // - Leading slash or backslash
  // - Windows drive letter (e.g. C:\ or c:/)
  // - Windows UNC path (e.g. \\server\share or //server/share)
  if (
    path.isAbsolute(trimmed) ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("\\") ||
    /^[a-zA-Z]:[/\\]/.test(trimmed) ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("\\\\")
  ) {
    return null;
  }

  // Reject traversal sequences or extra dots
  if (trimmed.includes("..") || trimmed.includes("...")) {
    return null;
  }

  // Allow only .html extension (case-insensitive)
  if (!trimmed.toLowerCase().endsWith(".html")) {
    return null;
  }
  if (path.extname(trimmed).toLowerCase() !== ".html") {
    return null;
  }

  // Treat "/" and "\\" as separators on every host, then validate the RAW segments
  // before any normalization can silently remove empty or "." segments.
  const segments = trimmed.replace(/\\/g, "/").split("/");
  for (const seg of segments) {
    if (!seg || seg === "." || seg === ".." || seg.includes("...")) {
      return null;
    }
  }

  // Resolve absolute path from CONTENT_ROOT using the validated segments
  const resolved = path.resolve(CONTENT_ROOT, ...segments);

  // Cross-platform containment check using path.relative
  const rel = path.relative(CONTENT_ROOT, resolved);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    return null;
  }

  // Verify CONTENT_ROOT itself exists
  if (!fs.existsSync(CONTENT_ROOT)) {
    return null;
  }

  // Resolve symbolic links and verify real path remains strictly inside real CONTENT_ROOT
  try {
    const realRoot = fs.realpathSync(CONTENT_ROOT);
    const realTarget = fs.realpathSync(resolved);
    const realRel = path.relative(realRoot, realTarget);
    if (realRel.startsWith("..") || path.isAbsolute(realRel)) {
      return null;
    }
    const stat = fs.statSync(realTarget);
    if (!stat.isFile()) {
      return null;
    }
    return realTarget;
  } catch {
    // File missing, broken symlink, or permission error
    return null;
  }
}

/* --------------------------- HTML Sanitization --------------------------- */

const BASE_TEXT_ATTRIBUTES = ["id", "dir", "lang"];
const ALLOWED_TAGS = [
  "h1", "h2", "h3", "h4", "h5", "h6",
  "p", "br", "hr", "div", "span",
  "strong", "b", "em", "i", "u", "s", "small", "mark", "abbr", "sup", "sub", "del", "ins",
  "blockquote", "pre", "code", "kbd",
  "ul", "ol", "li", "dl", "dt", "dd",
  "a", "img",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption", "colgroup", "col",
  "figure", "figcaption",
];

function buildAllowedAttributes(): Record<string, string[]> {
  const attributes: Record<string, string[]> = {};
  for (const tag of ALLOWED_TAGS) attributes[tag] = [...BASE_TEXT_ATTRIBUTES];
  attributes.a = ["href", "title", "target", "rel", ...BASE_TEXT_ATTRIBUTES];
  attributes.img = ["src", "alt", "title", "width", "height", "loading", ...BASE_TEXT_ATTRIBUTES];
  attributes.ol = ["start", "type", ...BASE_TEXT_ATTRIBUTES];
  attributes.ul = ["type", ...BASE_TEXT_ATTRIBUTES];
  attributes.li = ["value", ...BASE_TEXT_ATTRIBUTES];
  attributes.td = ["colspan", "rowspan", "headers", ...BASE_TEXT_ATTRIBUTES];
  attributes.th = ["colspan", "rowspan", "scope", "headers", ...BASE_TEXT_ATTRIBUTES];
  attributes.col = ["span", ...BASE_TEXT_ATTRIBUTES];
  attributes.colgroup = ["span", ...BASE_TEXT_ATTRIBUTES];
  attributes.blockquote = ["cite", ...BASE_TEXT_ATTRIBUTES];
  return attributes;
}

/**
 * Sanitizes HTML content while strictly preserving semantic elements (headings h1-h6,
 * paragraphs, lists, tables, links, images, blockquotes).
 * Strips script tags, style tags, inline style attributes, event handlers, and javascript: links.
 * Automatically adds rel="noopener noreferrer" and target="_blank" to external links.
 */
export function sanitizeContentHtml(dirty: string): string {
  return sanitizeHtml(dirty, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: buildAllowedAttributes(),
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesAppliedToAttributes: ["href", "src", "cite"],
    allowProtocolRelative: false,
    disallowedTagsMode: "discard",
    enforceHtmlBoundary: true,
    transformTags: {
      a: (_tagName, attribs) => {
        const href = attribs.href ?? "";
        const clean: Record<string, string> = {};
        if (href) clean.href = href;
        if (attribs.title) clean.title = attribs.title;
        if (attribs.id) clean.id = attribs.id;
        if (attribs.dir) clean.dir = attribs.dir;
        if (attribs.lang) clean.lang = attribs.lang;
        if (/^https?:\/\//i.test(href)) {
          clean.target = "_blank";
          clean.rel = "noopener noreferrer";
        }
        return { tagName: "a", attribs: clean };
      },
    },
  });
}

/**
 * Wraps tables with a responsive scroll container so wide tables never overflow on mobile devices.
 */
export function wrapTables(html: string): string {
  const token = /<table\b[^>]*>|<\/table>/gi;
  let result = "";
  let cursor = 0;
  let depth = 0;
  let openAt = -1;
  let match: RegExpExecArray | null;
  while ((match = token.exec(html)) !== null) {
    const tag = match[0];
    const end = match.index + tag.length;
    if (tag.startsWith("</")) {
      depth = Math.max(0, depth - 1);
      if (depth === 0 && openAt >= 0) {
        result += `${html.slice(cursor, openAt)}<div class="content-table-scroll">${html.slice(openAt, end)}</div>`;
        cursor = end;
        openAt = -1;
      }
    } else {
      if (depth === 0) openAt = match.index;
      depth += 1;
    }
  }
  return result + html.slice(cursor);
}

export function renderContentHtml(dirty: string): string {
  return wrapTables(sanitizeContentHtml(dirty));
}

/**
 * Splits already-sanitized article HTML at the <h2> closest to 45% of its length.
 * The first and last headings are not eligible when at least three headings exist,
 * so the consultation CTA lands after the introduction and initial guidance but
 * before the later detailed sections and FAQ. The two parts always concatenate
 * back to the exact input HTML.
 */
export function splitContentHtmlAtMiddleHeading(html: string): { before: string; after: string } {
  const headings = [...html.matchAll(/<h2\b[^>]*>/gi)];
  if (headings.length < 2) return { before: html, after: "" };

  const candidates = headings.length > 2 ? headings.slice(1, -1) : headings.slice(1);
  const target = Math.round(html.length * 0.45);
  const chosen = candidates.reduce((best, heading) =>
    Math.abs((heading.index ?? 0) - target) < Math.abs((best.index ?? 0) - target) ? heading : best
  );
  const splitAt = chosen.index ?? html.length;

  return {
    before: html.slice(0, splitAt),
    after: html.slice(splitAt),
  };
}

/* --------------------------- Configuration ----------------------------- */

const htmlCache = new Map<string, { mtimeMs: number; html: string }>();
let configCache: { mtimeMs: number; entries: Map<string, ContentPageEntry> } | null = null;

const SITE_ORIGIN = new URL(SITE.url).origin;

/** Detects duplicate URL keys in the raw JSON text, which JSON.parse would silently overwrite. */
function findDuplicateRawJsonKeys(rawJson: string): string[] {
  const keyPattern = /"((?:[^"\\]|\\.)*)"\s*:/g;
  const counts = new Map<string, number>();
  let match: RegExpExecArray | null;
  while ((match = keyPattern.exec(rawJson)) !== null) {
    const key = match[1];
    if (key.startsWith("/")) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()].filter(([, count]) => count > 1).map(([key]) => key);
}

/**
 * Validates a canonical override. It must be an absolute http(s) URL on the same
 * origin as SITE.url, carry no query or fragment, and point at the page's own path.
 * External canonicals are rejected; no exception mechanism is configured.
 */
export function validateCanonical(canonical: unknown, expectedPath: string): string | null {
  if (typeof canonical !== "string") return "canonical must be a string";
  const value = canonical.trim();
  if (!/^https?:\/\//i.test(value)) return "canonical must be an absolute http(s) URL";
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return "canonical is not a well-formed URL";
  }
  if (parsed.origin !== SITE_ORIGIN) return `canonical must use the production origin ${SITE_ORIGIN}`;
  if (parsed.search || parsed.hash) return "canonical must not contain a query string or fragment";
  if (parsed.username || parsed.password) return "canonical must not contain credentials";
  if (normalizeUrlPath(parsed.pathname) !== expectedPath) {
    return `canonical path must equal the page URL "${expectedPath}"`;
  }
  return null;
}

type BuildResult = {
  entries: Map<string, ContentPageEntry>;
  errors: string[];
  entryCount: number;
};

/**
 * Single validation pipeline shared by build-time validation and runtime loading,
 * so the two can never disagree about which entries are publishable.
 */
function buildConfig(): BuildResult {
  const errors: string[] = [];
  const entries = new Map<string, ContentPageEntry>();

  if (!fs.existsSync(CONFIG_PATH)) {
    return { entries, errors: [`Configuration file not found at ${CONFIG_PATH}`], entryCount: 0 };
  }

  let rawJson: string;
  try {
    rawJson = fs.readFileSync(CONFIG_PATH, "utf8");
  } catch (err) {
    return { entries, errors: [`Failed to read pages.config.json: ${(err as Error).message}`], entryCount: 0 };
  }

  for (const dup of findDuplicateRawJsonKeys(rawJson)) {
    errors.push(`Duplicate URL key in pages.config.json: "${dup}"`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err) {
    return { entries, errors: [`Invalid JSON syntax in pages.config.json: ${(err as Error).message}`], entryCount: 0 };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {
      entries,
      errors: ["Root of pages.config.json must be an object mapping URL paths to page definitions."],
      entryCount: 0,
    };
  }

  const seenPaths = new Map<string, string>();
  const seenFiles = new Map<string, string>();
  const rawEntries = Object.entries(parsed as Record<string, unknown>);

  for (const [rawUrl, rawValue] of rawEntries) {
    const before = errors.length;

    if (!rawUrl.startsWith("/") || /[\s\0-\x1f]/.test(rawUrl)) {
      errors.push(`URL "${rawUrl}" must start with "/" and must not contain whitespace or control characters.`);
      continue;
    }

    const matchKey = normalizeUrlPath(rawUrl);
    if (matchKey === "/") {
      errors.push(`Root URL "/" is reserved for the website home page.`);
      continue;
    }
    if (RESERVED_EXACT_ROUTES.has(matchKey)) {
      errors.push(`URL "${rawUrl}" conflicts with existing application route "${matchKey}".`);
      continue;
    }
    if (RESERVED_PREFIXES.some((prefix) => matchKey.startsWith(prefix) || matchKey + "/" === prefix)) {
      errors.push(`URL "${rawUrl}" falls inside a reserved application namespace.`);
      continue;
    }
    if (seenPaths.has(matchKey)) {
      errors.push(`Duplicate normalized URL: "${rawUrl}" and "${seenPaths.get(matchKey)}" map to the same page.`);
      continue;
    }
    seenPaths.set(matchKey, rawUrl);

    if (!rawValue || typeof rawValue !== "object" || Array.isArray(rawValue)) {
      errors.push(`Entry for "${rawUrl}" must be an object with "file", "title" and "description".`);
      continue;
    }
    const val = rawValue as { file?: unknown; title?: unknown; description?: unknown; canonical?: unknown };

    if (typeof val.title !== "string" || !val.title.trim()) {
      errors.push(`Missing or empty "title" for "${rawUrl}".`);
    }
    if (typeof val.description !== "string" || !val.description.trim()) {
      errors.push(`Missing or empty "description" for "${rawUrl}".`);
    }

    let fileOk = false;
    if (typeof val.file !== "string" || !val.file.trim()) {
      errors.push(`Missing or empty "file" for "${rawUrl}".`);
    } else {
      const fileKey = val.file.trim().replace(/\\/g, "/").toLowerCase();
      if (seenFiles.has(fileKey)) {
        errors.push(`Duplicate file mapping: "${val.file}" is used by "${seenFiles.get(fileKey)}" and "${rawUrl}".`);
      } else {
        seenFiles.set(fileKey, rawUrl);
      }
      if (!resolveContentFile(val.file)) {
        errors.push(
          `File "${val.file}" for "${rawUrl}" is missing, not an .html regular file, or resolves outside content-pages.`
        );
      } else {
        fileOk = true;
      }
    }

    const configuredUrl = rawUrl.replace(/\/{2,}/g, "/");
    let canonical = new URL(configuredUrl, SITE.url).href;
    if (val.canonical !== undefined) {
      const canonicalError = validateCanonical(val.canonical, matchKey);
      if (canonicalError) errors.push(`Invalid canonical for "${rawUrl}": ${canonicalError}.`);
      else canonical = (val.canonical as string).trim();
    }

    if (errors.length === before && fileOk) {
      entries.set(matchKey, {
        url: configuredUrl,
        matchKey,
        file: (val.file as string).trim(),
        title: (val.title as string).trim(),
        description: (val.description as string).trim(),
        canonical,
      });
    }
  }

  return { entries, errors, entryCount: rawEntries.length };
}

/** Build-time validation. Use in tests and diagnostics; the runtime path uses loadConfig(). */
export function validatePagesConfig(): ConfigValidationResult {
  const result = buildConfig();
  return {
    valid: result.errors.length === 0,
    errors: result.errors,
    warnings: [],
    entryCount: result.entryCount,
  };
}

/**
 * Runtime loader, cached by pages.config.json mtime. Invalid entries are excluded
 * and every error is logged so the problem is visible in the server log.
 */
export function loadConfig(): Map<string, ContentPageEntry> {
  let stat: fs.Stats;
  try {
    stat = fs.statSync(CONFIG_PATH);
  } catch {
    return new Map();
  }
  if (configCache && configCache.mtimeMs === stat.mtimeMs) return configCache.entries;

  const result = buildConfig();
  for (const err of result.errors) {
    console.error(`[content-pages] Configuration error: ${err}`);
  }
  configCache = { mtimeMs: stat.mtimeMs, entries: result.entries };
  return result.entries;
}

function readHtml(filePath: string): string {
  const stat = fs.statSync(filePath);
  if (!stat.isFile()) throw new Error("Not a regular file");
  if (stat.size > MAX_HTML_BYTES) throw new Error("File exceeds maximum allowed size (1 MB)");
  const cached = htmlCache.get(filePath);
  if (cached && cached.mtimeMs === stat.mtimeMs) return cached.html;
  const raw = fs.readFileSync(filePath, "utf8");
  const html = renderContentHtml(raw);
  htmlCache.set(filePath, { mtimeMs: stat.mtimeMs, html });
  return html;
}

/* ---------------------------------- API ----------------------------------- */

/**
 * Looks up and renders a custom HTML landing page by URL slug segments.
 * Returns null if the URL is not configured or the underlying file is missing/insecure.
 */
export function getContentPage(slug: string | string[]): ContentPage | null {
  const segments = Array.isArray(slug) ? slug : [slug];
  const matchKey = normalizeUrlPath(segments.join("/"));
  const entry = loadConfig().get(matchKey);
  if (!entry) return null;

  const realFilePath = resolveContentFile(entry.file);
  if (!realFilePath) {
    console.error(`[content-pages] Target file "${entry.file}" for "${entry.url}" could not be resolved safely.`);
    return null;
  }

  try {
    const html = readHtml(realFilePath);
    return {
      ...entry,
      html,
      hasH1: /<h1\b/i.test(html),
    };
  } catch (err) {
    console.error(`[content-pages] Failed to read HTML file for "${entry.url}": ${(err as Error).message}`);
    return null;
  }
}

/**
 * Returns all valid, configured custom landing pages for sitemap generation.
 * Only includes entries whose target HTML file actually exists on disk.
 */
export function listContentPages(): ContentPageEntry[] {
  return [...loadConfig().values()].sort((a, b) => a.url.localeCompare(b.url));
}
