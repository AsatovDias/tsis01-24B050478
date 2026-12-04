// Builds submission/01_Report.pdf and submission/03_AI_Evidence.pdf from the
// Markdown/CSV working sources, so the PDFs always say the same thing.
// Needs: pandoc, Node.js + Playwright (Chromium).   Usage: node tools/build-submission.mjs
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

function csvToMd(file) {
  const rows = [];
  const text = rd(file).trim();
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  row.push(cell); rows.push(row);
  const esc = (s) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
  return [
    "| " + rows[0].join(" | ") + " |",
    "| " + rows[0].map(() => "---").join(" | ") + " |",
    ...rows.slice(1).map((r) => "| " + r.map(esc).join(" | ") + " |")
  ].join("\n");
}

// Shift headings down one level and fix relative links/images for a combined document.
function section(file, { demote = true } = {}) {
  let md = rd(file);
  const dir = path.dirname(file);
  md = md.replace(/!\[([^\]]*)\]\((?!https?:)([^)]+)\)/g, (_, a, p) => `![${a}](${path.join(ROOT, dir, p)})`);
  if (demote) md = md.replace(/^(#{1,5}) /gm, "#$1 ");
  return md;
}

const sub = JSON.parse(rd("submission.json"));
const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Qyzylorda" });
const titleBlock = (title) => `
<div class="cover">
<p class="course">KBTU · Software Engineering · TSIS #01</p>
<h1 class="title">${title}</h1>
<p class="sub">Vibe-coded trilingual personal website</p>
<table class="meta">
<tr><td>Student</td><td>${sub.full_name} (${sub.student_id})</td></tr>
<tr><td>Group</td><td>${sub.group}</td></tr>
<tr><td>Website</td><td>${sub.site_url}</td></tr>
<tr><td>Repository</td><td>${sub.repo_url} (tag ${sub.release_tag})</td></tr>
<tr><td>Vibe-coding platform</td><td>${sub.vibe_platform}</td></tr>
<tr><td>Generated</td><td>${today} from the Markdown and CSV sources in the repository</td></tr>
</table>
</div>
`;

const img = (p, caption) => `![${caption}](${path.join(ROOT, p)})\n`;

const report = [
  titleBlock("Report"),
  "# Contents\n\n1. Requirements baseline (T1) · 2. Content, privacy and ethics (T2) · 3. Design and UML (T3) · 4. Implementation and repository (T4) · 5. Three-language experience (T5) · 6. Testing, security and quality (T6) · 7. AI workflow and agentic review (T7) · 8. Deployment and launch (T8) · 9. Reflection · 10. Supervision checkpoints · Appendix A requirements.csv · Appendix B tests.csv\n",
  "# 1. Requirements baseline (T1)\n", section("docs/01_requirements.md"),
  "# 2. Content, privacy and ethics (T2)\n", section("docs/02_content_privacy.md"),
  "# 3. Design and UML (T3)\n", section("docs/03_design.md"),
  "## Diagrams\n",
  img("docs/diagrams/sitemap.png", "Sitemap (source: docs/diagrams/sitemap.mmd)"),
  img("docs/diagrams/wireframe-desktop.png", "Wireframe — desktop (source: wireframe-desktop.svg)"),
  img("docs/diagrams/wireframe-mobile.png", "Wireframe — mobile (source: wireframe-mobile.svg)"),
  img("docs/diagrams/sequence-language-switch.png", "Sequence diagram — loading and language switching (source: sequence-language-switch.mmd)"),
  img("docs/diagrams/component-diagram.png", "Component / class diagram (source: component-diagram.mmd)"),
  "# 4. Implementation and repository (T4)\n",
  section("README.md").replace(/^## TSIS #01 personal website\n/m, ""),
  "\n## Agent instruction file (AGENTS.md)\n", section("AGENTS.md", { demote: true }).replace(/^## Agent instructions\n/m, ""),
  "\n## Initial prompt and first usable output\n", section("docs/evidence/initial-prompt.md").replace(/^## Initial prompt and first usable output\n/m, ""),
  "\n## Licences\n", section("LICENSES.md").replace(/^## Sources and licenses\n/m, ""),
  "# 5. Three-language experience (T5)\n",
  "All texts live in `src/assets/js/content.js` (kk, ru, en). Every key is present in all three languages (check S-01); `<html lang>`, the page title, meta description, image alt text, ARIA labels, form labels and validation messages are translated (T-01 … T-03, T-18). Pages are UTF-8 and Kazakh/Cyrillic characters were checked on the deployed site. The Kazakh version was read by me on the deployed site on desktop and on a real phone (T-38); the texts were drafted with AI.\n",
  img("docs/evidence/deployed-kk-desktop.jpg", "Deployed site in Kazakh (desktop)"),
  img("docs/evidence/deployed-ru-desktop.png", "Deployed site in Russian (desktop, first load)"),
  img("docs/evidence/mobile-menu-open.png", "Mobile 375 px, menu open (local)"),
  img("docs/evidence/deployed-mobile-kk-vivo.jpg", "Deployed site on a real phone (vivo V21e, Android), Kazakh"),
  "# 6. Testing, security and quality (T6)\n", section("docs/04_testing.md"),
  "# 7. AI workflow and agentic review (T7)\n", section("docs/05_ai_review.md"),
  "\nThe exact prompts and complete responses of all AI exchanges are in **03_AI_Evidence.pdf** (built from `ai/exchange-*.md`).\n",
  "# 8. Deployment and launch (T8)\n", section("docs/06_deployment.md"),
  "# 9. Reflection\n", section("docs/07_reflection.md"),
  "# 10. Supervision checkpoints\n", section("docs/08_checkpoints.md"),
  "# Appendix A — docs/requirements.csv\n", `<div class="small">\n\n${csvToMd("docs/requirements.csv")}\n\n</div>`,
  "# Appendix B — docs/tests.csv\n", `<div class="small">\n\n${csvToMd("docs/tests.csv")}\n\n</div>`
].join("\n\n");

const exchanges = fs.readdirSync(path.join(ROOT, "ai")).filter((f) => /^exchange-\d+\.md$/.test(f)).sort();
const evidence = [
  titleBlock("AI Evidence"),
  "# Overview\n",
  `Platform: ${sub.vibe_platform}. Model: Claude Opus 5.5 (shown in the session). Session: ${sub.vibe_project_url}.\n\nThis document contains every recorded AI exchange with its exact prompt, complete response, the output used, problems found, changes made and verification sources, followed by my evaluation (the agentic review table). Number of exchanges: ${exchanges.length}.\n`,
  "| # | File | Stage | Date |\n| --- | --- | --- | --- |\n" + exchanges.map((f) => {
    const m = rd("ai/" + f).match(/stage:\s*(.*)\n/); const d = rd("ai/" + f).match(/date:\s*(.*)\n/);
    return `| ${f.match(/\d+/)[0]} | ai/${f} | ${m ? m[1] : ""} | ${d ? d[1] : ""} |`;
  }).join("\n"),
  ...exchanges.map((f) => {
    const raw = rd("ai/" + f);
    const fm = raw.match(/^---\n([\s\S]*?)\n---\n/);
    const body = raw.replace(/^---\n[\s\S]*?\n---\n/, "");
    const meta = fm ? fm[1].split("\n").map((l) => `| ${l.split(":")[0]} | ${l.split(":").slice(1).join(":").trim()} |`).join("\n") : "";
    return `\n# Exchange ${f.match(/\d+/)[0]}\n\n| field | value |\n| --- | --- |\n${meta}\n\n` + body.replace(/^(#{1,5}) /gm, "#$1 ");
  }),
  "# Evaluation — agentic review\n", section("docs/05_ai_review.md")
].join("\n\n");

const css = `
@page { size: A4; margin: 16mm 14mm 18mm; }
body { font-family: "DejaVu Sans", Arial, sans-serif; font-size: 10pt; line-height: 1.45; color: #1b1f24; }
h1 { font-size: 18pt; color: #1f4e79; border-bottom: 2px solid #1f4e79; padding-bottom: 4px; page-break-before: always; }
.cover + h1, h1:first-of-type { page-break-before: auto; }
h2 { font-size: 13.5pt; color: #1f4e79; margin-top: 1.2em; }
h3 { font-size: 11.5pt; } h4 { font-size: 10.5pt; }
table { border-collapse: collapse; width: 100%; margin: 0.6em 0; font-size: 8.8pt; page-break-inside: auto; }
th, td { border: 1px solid #c9d1da; padding: 3px 5px; vertical-align: top; text-align: left; overflow-wrap: anywhere; }
th { background: #eef2f6; }
tr { page-break-inside: avoid; }
code { font-family: "DejaVu Sans Mono", monospace; font-size: 8.6pt; background: #f2f4f7; padding: 0 2px; }
pre { background: #f6f8fa; border: 1px solid #e2e6eb; padding: 6px 8px; white-space: pre-wrap; overflow-wrap: anywhere; font-size: 8.2pt; }
pre code { background: none; padding: 0; }
img { max-width: 100%; max-height: 220mm; display: block; margin: 0.5em auto; border: 1px solid #e2e6eb; }
figure { margin: 0.8em 0; page-break-inside: avoid; } figcaption { text-align: center; font-size: 8.5pt; color: #555e69; }
.small table { font-size: 7.4pt; }
.cover { page-break-after: always; padding-top: 55mm; }
.cover .course { color: #555e69; letter-spacing: 0.06em; text-transform: uppercase; font-size: 10pt; }
.cover .title { font-size: 34pt; border: 0; page-break-before: auto; margin: 0.2em 0; }
.cover .sub { font-size: 14pt; color: #1f4e79; margin-bottom: 2em; }
.cover .meta td { border: 0; border-bottom: 1px solid #e2e6eb; padding: 6px 8px; font-size: 10.5pt; }
.cover .meta td:first-child { color: #555e69; width: 30%; }
`;

async function build(md, outPdf) {
  const tmpMd = path.join("/tmp", path.basename(outPdf) + ".md");
  const tmpHtml = tmpMd.replace(/\.md$/, ".html");
  const tmpCss = tmpMd.replace(/\.md$/, ".css");
  fs.writeFileSync(tmpMd, md);
  fs.writeFileSync(tmpCss, css);
  execFileSync("pandoc", [tmpMd, "-f", "gfm+raw_html", "-t", "html5", "-s", "--metadata", "title=" + path.basename(outPdf, ".pdf"), "-c", tmpCss, "--embed-resources", "-o", tmpHtml], { cwd: ROOT });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  const page = await browser.newPage();
  await page.goto("file://" + tmpHtml, { waitUntil: "load" });
  await page.addStyleTag({ content: "header#title-block-header{display:none}" });
  await page.pdf({
    path: path.join(ROOT, outPdf), format: "A4", printBackground: true, displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate: `<div style="font-size:8px;width:100%;text-align:center;color:#777">${sub.full_name} · ${sub.student_id} · TSIS #01 · <span class="pageNumber"></span>/<span class="totalPages"></span></div>`,
    margin: { top: "14mm", bottom: "16mm", left: "14mm", right: "14mm" }
  });
  await browser.close();
  console.log("built", outPdf);
}

await build(report, "submission/01_Report.pdf");
await build(evidence, "submission/03_AI_Evidence.pdf");
