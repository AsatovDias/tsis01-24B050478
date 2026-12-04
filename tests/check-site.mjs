// Automated checks for the site in src/, run in a real browser (Playwright).
// Usage:  node tests/check-site.mjs [baseUrl] [outDir]
//   baseUrl defaults to http://localhost:8000 (serve src/ first, see README)
//   outDir  defaults to docs/evidence
// Mirrors the "Website rules for automated checks" in the submission guide.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const BASE = (process.argv[2] || "http://localhost:8000").replace(/\/$/, "");
const OUT = process.argv[3] || "docs/evidence";
const SRC = "src";
const LANGS = ["kk", "ru", "en"];
const SECTIONS = ["intro", "education", "subjects", "activities", "projects", "plans", "contact", "privacy"];
fs.mkdirSync(OUT, { recursive: true });

const results = [];
function record(id, name, ok, detail = "") {
  results.push({ id, name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${id}  ${name}${detail ? "  — " + detail : ""}`);
}

// ---------- Static checks on the source ----------
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(SRC, "assets/js/content.js"), "utf8"), sandbox);
const content = sandbox.window.SITE_CONTENT;
const htmlFiles = ["index.html", "404.html"];
const htmlText = Object.fromEntries(htmlFiles.map((f) => [f, fs.readFileSync(path.join(SRC, f), "utf8")]));

{
  const keySets = LANGS.map((l) => Object.keys(content[l]).sort().join("|"));
  const same = keySets.every((k) => k === keySets[0]);
  const used = new Set();
  for (const html of Object.values(htmlText)) {
    for (const m of html.matchAll(/data-i18n="([^"]+)"/g)) used.add(m[1]);
    for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g)) m[1].split(";").forEach((p) => used.add(p.split(":")[1].trim()));
    for (const m of html.matchAll(/data-(?:title|desc)-key="([^"]+)"/g)) used.add(m[1]);
  }
  const missing = [];
  for (const k of used) for (const l of LANGS) if (!content[l][k] || !content[l][k].trim()) missing.push(`${l}:${k}`);
  record("S-01", "All three languages have the same keys and every used key is translated", same && missing.length === 0,
    `${used.size} keys used, ${Object.keys(content.en).length} defined` + (missing.length ? `; missing ${missing.join(", ")}` : ""));
}

{
  // Regression test for D-04: every local CSS/JS reference is versioned (cache busting)
  const unversioned = [];
  for (const [f, html] of Object.entries(htmlText)) {
    for (const m of html.matchAll(/(?:href|src)="(\/?assets\/(?:css|js)\/[^"]+)"/g)) if (!/\?v=\d/.test(m[1])) unversioned.push(`${f}:${m[1]}`);
  }
  record("S-05", "CSS/JS links carry a ?v= version so updates bypass the 7-day browser cache (D-04)", unversioned.length === 0, unversioned.join(", "));
}

{
  // Regression test for D-02: the privacy text must mention the hosting cookie in every language
  const ok = LANGS.every((l) => /InfinityFree/.test(content[l]["privacy.p1"]) && /cookie/i.test(content[l]["privacy.p1"]));
  record("S-04", "Privacy statement mentions the hosting provider's technical cookie in kk/ru/en (D-02)", ok);
}

{
  const insecure = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(html|css|js|svg)$/.test(e.name)) {
        const txt = fs.readFileSync(p, "utf8").replace(/http:\/\/www\.w3\.org\/2000\/svg/g, "");
        if (/http:\/\//.test(txt)) insecure.push(p);
      }
    }
  };
  walk(SRC);
  record("S-02", "No insecure http:// URLs in site files", insecure.length === 0, insecure.join(", "));
}

{
  const secretPatterns = /(api[_-]?key|secret|password|passwd|token)\s*[:=]\s*["'][^"']{6,}/i;
  const hits = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === ".git" || e.name === "node_modules") continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(html|css|js|mjs|json|md|txt|csv|htaccess)$/.test(e.name) && secretPatterns.test(fs.readFileSync(p, "utf8"))) hits.push(p);
    }
  };
  walk(".");
  record("S-03", "No secrets (keys, tokens, passwords) in repository files", hits.length === 0, hits.join(", "));
}

// ---------- Browser checks ----------
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const consoleErrors = [];

async function newPage(width, height, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, ...opts });
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
  page.on("pageerror", (e) => consoleErrors.push(String(e)));
  return { ctx, page };
}

{
  const { ctx, page } = await newPage(1280, 900, { locale: "en-US" });
  const resp = await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  record("B-01", "Home page loads (HTTP 200)", resp && resp.status() === 200, `status ${resp && resp.status()}`);

  const head = await page.evaluate(() => ({
    charset: document.characterSet,
    hasCharsetMeta: !!document.querySelector('meta[charset="utf-8" i]'),
    viewport: !!document.querySelector('meta[name="viewport"]'),
    title: document.title
  }));
  record("B-02", "UTF-8 charset meta, viewport meta and meaningful <title>",
    head.hasCharsetMeta && head.charset === "UTF-8" && head.viewport && head.title.length > 10, JSON.stringify(head));

  const sections = await page.evaluate((s) => s.filter((x) => !document.querySelector(`[data-section="${x}"]`)), SECTIONS);
  record("B-03", "All 8 data-section blocks present", sections.length === 0, sections.length ? "missing " + sections.join(",") : SECTIONS.join(", "));

  const testids = await page.evaluate(() => ["lang-kk", "lang-ru", "lang-en", "menu"].filter((t) => !document.querySelector(`[data-testid="${t}"]`)));
  record("B-04", "data-testid markers lang-kk / lang-ru / lang-en / menu present", testids.length === 0, testids.join(","));

  // Language switching
  for (const lang of LANGS) {
    await page.click(`[data-testid="lang-${lang}"]`);
    const state = await page.evaluate((l) => {
      const dict = window.SITE_CONTENT[l];
      const wrong = [...document.querySelectorAll("[data-i18n]")].filter((n) => n.textContent !== dict[n.dataset.i18n]).map((n) => n.dataset.i18n);
      return { lang: document.documentElement.lang, title: document.title, wrong, alt: document.querySelector(".portrait").alt };
    }, lang);
    const ok = state.lang === lang && state.wrong.length === 0 && state.title === content[lang]["meta.title"] && state.alt === content[lang]["intro.photoAlt"];
    record(`B-L-${lang}`, `Switch to ${lang.toUpperCase()}: <html lang>, all texts, title and alt change`, ok,
      `html lang=${state.lang}; untranslated=${state.wrong.length}`);
    // Regression test for defect D-01 (portrait squashed by long kk/ru text)
    const box = await page.locator(".portrait").boundingBox();
    record(`B-P-${lang}`, `Portrait keeps a 1:1 round shape in ${lang.toUpperCase()} (desktop)`,
      Math.abs(box.width - box.height) < 1, `${Math.round(box.width)}×${Math.round(box.height)}`);
    await page.screenshot({ path: path.join(OUT, `desktop-${lang}.png`), fullPage: true });
  }

  // Persistence
  await page.click('[data-testid="lang-ru"]');
  await page.reload({ waitUntil: "networkidle" });
  const persisted = await page.evaluate(() => document.documentElement.lang);
  record("B-05", "Chosen language persists after reload", persisted === "ru", `after reload: ${persisted}`);

  // URL parameter
  await page.goto(`${BASE}/?lang=kk`, { waitUntil: "networkidle" });
  const fromUrl = await page.evaluate(() => document.documentElement.lang);
  record("B-06", "?lang=kk opens the site in Kazakh", fromUrl === "kk", `html lang=${fromUrl}`);

  // Regression test for D-03: hosting marker ?i=1 must not stay in the URL
  await page.goto(`${BASE}/?i=1`, { waitUntil: "networkidle" });
  const cleanUrl = await page.evaluate(() => window.location.search);
  record("B-16", "Hosting parameter ?i=1 is removed from the URL (D-03)", !/[?&]i=/.test(cleanUrl), `search=${cleanUrl}`);

  // Navigation anchors
  await page.click('[data-testid="lang-en"]');
  const anchors = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute("href")).filter((h) => h.length > 1 && !document.querySelector(h)));
  record("B-07", "Every in-page navigation link points to an existing section", anchors.length === 0, anchors.join(","));
  await page.click('.site-nav a[href="#projects"]');
  await page.waitForTimeout(800);
  const inView = await page.evaluate(() => {
    const r = document.getElementById("projects").getBoundingClientRect();
    return r.top >= -5 && r.top < window.innerHeight;
  });
  record("B-08", "Clicking a nav link scrolls the section into view (desktop)", inView);

  // Images and local assets
  const imgs = await page.evaluate(() => [...document.images].map((i) => ({ src: i.currentSrc, alt: i.alt, ok: i.complete && i.naturalWidth > 0 })));
  record("B-09", "Every image has alt text and loads", imgs.every((i) => i.alt.trim() && i.ok), `${imgs.length} image(s)`);

  const external = await page.evaluate(() =>
    [...document.querySelectorAll("a[href^='http'], a[href^='mailto']")].map((a) => ({ href: a.href, target: a.target, rel: a.rel })));
  const badExt = external.filter((e) => e.href.startsWith("http") && (!e.href.startsWith("https://") || e.target !== "_blank" || !e.rel.includes("noopener")));
  record("B-10", "External links use HTTPS and open safely in a new tab", badExt.length === 0, `${external.length} external link(s)`);

  // Keyboard: first Tab reaches the skip link
  await page.goto(`${BASE}/?lang=en`, { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  const firstFocus = await page.evaluate(() => document.activeElement.className);
  record("B-11", "First Tab focuses the skip link (keyboard access)", firstFocus.includes("skip-link"), `focused .${firstFocus}`);

  // Form validation
  await page.click('#contact-form button[type="submit"]');
  const errs = await page.evaluate(() => ["name", "email", "message"].map((f) => document.getElementById("err-" + f).textContent));
  record("B-12", "Empty contact form shows 3 validation messages and does not send", errs.every((e) => e.length > 0), errs.join(" | "));
  await page.click('[data-testid="lang-kk"]');
  const errsKk = await page.evaluate(() => document.getElementById("err-email").textContent);
  record("B-13", "Validation messages are re-translated when the language changes", errsKk === content.kk["form.err.email"], errsKk);
  await page.fill("#cf-name", "Test User");
  await page.fill("#cf-email", "not-an-email");
  await page.fill("#cf-message", "Hello, this is a test message.");
  await page.click('#contact-form button[type="submit"]');
  const emailOnly = await page.evaluate(() => ["name", "email", "message"].map((f) => !!document.getElementById("err-" + f).textContent));
  record("B-14", "Invalid email is rejected while valid fields pass", JSON.stringify(emailOnly) === "[false,true,false]", JSON.stringify(emailOnly));
  // Valid input: confirmation appears, all errors clear, the page stays usable
  await page.fill("#cf-email", "test@example.com");
  await page.click('#contact-form button[type="submit"]');
  await page.waitForTimeout(500);
  const after = await page.evaluate(() => ({
    status: document.getElementById("form-status").textContent,
    errors: ["name", "email", "message"].filter((f) => document.getElementById("err-" + f).textContent).length
  }));
  record("B-15", "Valid form clears errors and shows the confirmation (mail app opens)", after.status === content.kk["form.ok"] && after.errors === 0,
    `errors=${after.errors}; status="${after.status}"`);
  await ctx.close();
}

// Mobile 375 px
{
  const { ctx, page } = await newPage(375, 812, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.goto(`${BASE}/?lang=en`, { waitUntil: "networkidle" });
  for (const lang of LANGS) {
    await page.click(`[data-testid="lang-${lang}"]`);
    const sw = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    record(`M-${lang}`, `375 px, ${lang.toUpperCase()}: no horizontal scrolling`, sw.sw <= sw.cw, `scrollWidth=${sw.sw} clientWidth=${sw.cw}`);
    await page.screenshot({ path: path.join(OUT, `mobile-${lang}.png`), fullPage: true });
  }
  const before = await page.isVisible("#site-nav");
  await page.click('[data-testid="menu"]');
  const after = await page.isVisible("#site-nav");
  await page.screenshot({ path: path.join(OUT, "mobile-menu-open.png") });
  await page.click('#site-nav a[href="#contact"]');
  await page.waitForTimeout(800);
  const closed = !(await page.isVisible("#site-nav"));
  record("M-02", "Mobile menu button opens the nav, a link closes it", !before && after && closed, `before=${before} open=${after} closedAfterClick=${closed}`);
  const langVisible = await page.isVisible('[data-testid="lang-kk"]');
  record("M-03", "Language buttons are visible on mobile without opening the menu", langVisible);
  await ctx.close();
}

// Smallest desktop width: the inline navigation must fit in every language
{
  const { ctx, page } = await newPage(1024, 768);
  await page.goto(`${BASE}/?lang=en`, { waitUntil: "networkidle" });
  const widths = {};
  for (const lang of LANGS) {
    await page.click(`[data-testid="lang-${lang}"]`);
    widths[lang] = await page.evaluate(() => document.documentElement.scrollWidth);
  }
  record("D-02", "1024 px desktop: header and page fit without horizontal scroll in kk/ru/en", Object.values(widths).every((w) => w <= 1024), JSON.stringify(widths));
  await ctx.close();
}

// Desktop: menu toggle hidden, nav visible
{
  const { ctx, page } = await newPage(1440, 900);
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const ok = (await page.isVisible("#site-nav")) && !(await page.isVisible('[data-testid="menu"]'));
  record("D-01", "Desktop 1440 px: navigation visible, menu button hidden", ok);
  await ctx.close();
}

// 404 page
{
  const { ctx, page } = await newPage(1280, 800);
  const r = await page.goto(`${BASE}/404.html`, { waitUntil: "networkidle" });
  await page.click('[data-testid="lang-ru"]');
  const s = await page.evaluate(() => ({ lang: document.documentElement.lang, h1: document.querySelector("h1").textContent }));
  record("E-01", "404 page loads and switches language", r.status() === 200 && s.lang === "ru" && s.h1 === content.ru["nf.heading"], JSON.stringify(s));
  await page.screenshot({ path: path.join(OUT, "404-ru.png") });
  await ctx.close();
}

// Storage blocked: site must still work (graceful failure)
{
  const { ctx, page } = await newPage(1280, 800);
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } });
  });
  await page.goto(`${BASE}/?lang=en`, { waitUntil: "networkidle" });
  await page.click('[data-testid="lang-ru"]');
  const lang = await page.evaluate(() => document.documentElement.lang);
  record("E-02", "With localStorage blocked the language switch still works", lang === "ru", `html lang=${lang}`);
  await ctx.close();
}

// Colour contrast of the main text pairs (WCAG AA >= 4.5)
{
  const lum = (hex) => {
    const c = hex.match(/\w\w/g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const pairs = [
    ["light text", "#1b1f24", "#ffffff"], ["light muted", "#555e69", "#ffffff"], ["light muted on surface", "#555e69", "#f5f7fa"],
    ["light accent", "#1f4e79", "#ffffff"], ["light error", "#b3261e", "#f5f7fa"], ["button text", "#ffffff", "#1f4e79"],
    ["dark text", "#e8ebef", "#111418"], ["dark muted", "#a5adb7", "#111418"], ["dark accent", "#8cb8e3", "#111418"], ["dark button", "#0d1117", "#8cb8e3"],
    ["dark skip link (F-01)", "#0d1117", "#8cb8e3"], ["dark error on surface", "#ff8a80", "#1a1f25"], ["dark ok on surface", "#7fd49b", "#1a1f25"], ["light tag", "#1f4e79", "#e6eef6"], ["dark tag", "#8cb8e3", "#1d2a38"]
  ];
  // WCAG 1.4.11: control boundaries need >= 3:1 against the colours around them (F-02)
  const borders = [["light control border/bg", "#7d8691", "#ffffff"], ["light control border/surface", "#7d8691", "#f5f7fa"],
    ["dark control border/bg", "#6b7480", "#111418"], ["dark control border/surface", "#6b7480", "#1a1f25"]];
  const lowBorders = borders.filter(([, a, b]) => ratio(a, b) < 3);
  record("A-02", "Form-field and button borders reach 3:1 (WCAG 1.4.11, F-02)", lowBorders.length === 0,
    borders.map(([n, a, b]) => `${n} ${ratio(a, b).toFixed(2)}`).join("; "));
  const low = pairs.map(([n, a, b]) => [n, ratio(a, b)]).filter(([, r]) => r < 4.5);
  record("A-01", "Colour contrast of text pairs meets WCAG AA (>= 4.5:1)", low.length === 0,
    pairs.map(([n, a, b]) => `${n} ${ratio(a, b).toFixed(1)}`).join("; "));
}

record("C-01", "No JavaScript errors in the console during all checks", consoleErrors.length === 0, consoleErrors.slice(0, 3).join(" | "));

await browser.close();

const passed = results.filter((r) => r.ok).length;
const stamp = new Date().toISOString();
const report = [
  `Automated checks — ${stamp}`,
  `Base URL: ${BASE}`,
  `Result: ${passed}/${results.length} passed`,
  "",
  ...results.map((r) => `${r.ok ? "PASS" : "FAIL"}  ${r.id.padEnd(7)} ${r.name}${r.detail ? "\n         " + r.detail : ""}`)
].join("\n");
const name = BASE.startsWith("http://localhost") ? "automated-checks-local.txt" : "automated-checks-deployed.txt";
fs.writeFileSync(path.join(OUT, name), report + "\n");
console.log(`\n${passed}/${results.length} passed → ${path.join(OUT, name)}`);
process.exit(passed === results.length ? 0 : 1);
