#!/usr/bin/env node
/**
 * Renders a Sudda Report Instagram carousel from a spec file.
 *
 *   node scripts/instagram/carousel.mjs <spec.json> [outDir]
 *
 * Writes 01.jpg … NN.jpg (1080x1350, 4:5, JPEG) and caption.txt into outDir
 * (default: out/instagram/<slug>). See scripts/instagram/README.md for the spec format
 * and .claude/skills/instagram-carousel/SKILL.md for the editorial rules.
 */
import { execFile } from "node:child_process";
import { createRequire } from "node:module";
import { promisify } from "node:util";
import { mkdir, readFile, writeFile, stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const execFileAsync = promisify(execFile);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const W = 1080;
const H = 1350;
const MAX_BYTES = 8 * 1024 * 1024;

const C = {
  newsprint: "#fbf7ef",
  paper: "#f3ecdf",
  ink: "#1b1715",
  muted: "#5f564f",
  rule: "#d9cfbf",
  maroon: "#7a1f2b",
  saffron: "#e8a33d",
  teal: "#0f6b6b",
  breaking: "#1558d6",
};

const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Straight quotes → typographic ones (newspaper style). */
const smart = (s = "") =>
  String(s)
    .replace(/(^|[\s([{\u2014-])"/g, "$1\u201c")
    .replace(/"/g, "\u201d")
    .replace(/(^|[\s([{\u2014-])'/g, "$1\u2018")
    .replace(/'/g, "\u2019");

/** *italic* → <em>, everything else escaped, quotes made typographic. */
const inline = (s = "") => esc(smart(s)).replace(/\*(.+?)\*/g, "<em>$1</em>");

async function dataUri(path, mime) {
  return `data:${mime};base64,${(await readFile(path)).toString("base64")}`;
}

async function loadImage(src) {
  if (/^https?:\/\//.test(src)) {
    // curl rather than fetch(): it honours HTTPS_PROXY in sandboxed/cloud sessions.
    const { stdout } = await execFileAsync("curl", ["-sSfL", "--max-time", "60", src], {
      encoding: "buffer",
      maxBuffer: 50 * 1024 * 1024,
    });
    return `data:image/jpeg;base64,${stdout.toString("base64")}`;
  }
  const p = resolve(src);
  const mime = p.endsWith(".png") ? "image/png" : p.endsWith(".webp") ? "image/webp" : "image/jpeg";
  return dataUri(p, mime);
}

async function fontFaces() {
  const f = (pkg, file) => join(ROOT, "node_modules/@fontsource-variable", pkg, "files", file);
  const faces = [
    ["Playfair", "normal", f("playfair-display", "playfair-display-latin-wght-normal.woff2")],
    ["Playfair", "italic", f("playfair-display", "playfair-display-latin-wght-italic.woff2")],
    ["SourceSerif", "normal", f("source-serif-4", "source-serif-4-latin-wght-normal.woff2")],
    ["SourceSerif", "italic", f("source-serif-4", "source-serif-4-latin-wght-italic.woff2")],
    ["Inter", "normal", f("inter", "inter-latin-wght-normal.woff2")],
  ];
  const css = [];
  for (const [family, style, path] of faces) {
    css.push(
      `@font-face{font-family:${family};font-style:${style};font-weight:100 900;src:url(${await dataUri(path, "font/woff2")}) format("woff2");}`,
    );
  }
  return css.join("\n");
}

const baseCss = (fonts) => `
${fonts}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{font-family:SourceSerif,Georgia,serif;color:${C.ink};background:${C.newsprint};-webkit-font-smoothing:antialiased}
.slide{position:relative;width:${W}px;height:${H}px;overflow:hidden}
.ui{font-family:Inter,system-ui,sans-serif}
.display{font-family:Playfair,Georgia,serif}
em{font-style:italic}
.kicker{font-family:Inter;font-weight:700;font-size:26px;letter-spacing:.16em;text-transform:uppercase;color:${C.teal}}
.foot{position:absolute;left:72px;right:72px;bottom:56px;display:flex;justify-content:space-between;align-items:center;
  font-family:Inter;font-weight:600;font-size:24px;letter-spacing:.08em;text-transform:uppercase;padding-top:22px;border-top:2px solid currentColor}
.fit{overflow:hidden}
`;

// ---------- slide templates ----------

function coverSlide(spec, ctx) {
  const c = spec.cover ?? {};
  const pos = c.position ?? "50% 40%";
  return `
<div class="slide">
  <img src="${ctx.cover}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${pos}">
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.28) 0%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 45%,rgba(0,0,0,.35) 100%)"></div>
  <img src="${ctx.logo}" style="position:absolute;left:64px;top:64px;width:400px;box-shadow:0 6px 24px rgba(0,0,0,.25)">
  <div style="position:absolute;left:56px;right:56px;bottom:56px;background:${C.newsprint};padding:40px 48px 34px;
      box-shadow:0 14px 40px rgba(0,0,0,.35);border-top:10px solid ${C.maroon}">
    <div class="kicker">${esc(spec.kicker ?? "")}</div>
    <div class="display fit" data-fit data-max="78" data-min="48" style="font-weight:800;line-height:1.08;margin-top:16px;max-height:${spec.coverMaxHeadlineHeight ?? 430}px;letter-spacing:-.005em">${inline(spec.headline)}</div>
    <div class="ui" style="display:flex;justify-content:space-between;align-items:center;margin-top:26px;padding-top:20px;border-top:2px solid ${C.rule};font-size:24px;font-weight:600;color:${C.muted}">
      <span>By ${esc(spec.byline ?? "Staff Reporter")}</span>
      <span style="color:${C.maroon};letter-spacing:.06em">SWIPE &rarr;</span>
    </div>
  </div>
</div>`;
}

function quoteSlide(s, spec, ctx) {
  const dark = s.theme === "maroon";
  const fg = dark ? C.newsprint : C.ink;
  const bg = dark ? C.maroon : C.newsprint;
  const accent = dark ? C.saffron : C.maroon;
  return `
<div class="slide" style="background:${bg};color:${fg}">
  <div class="ui" style="position:absolute;left:72px;right:72px;top:72px;display:flex;align-items:center;gap:22px">
    <img src="${ctx.mark}" style="width:64px;height:64px;${dark ? "outline:2px solid rgba(251,247,239,.5)" : ""}">
    <span class="kicker" style="color:${dark ? C.saffron : C.teal}">${esc(s.label ?? spec.kicker ?? "")}</span>
  </div>
  <div style="position:absolute;left:72px;right:72px;top:190px;bottom:170px;display:flex;flex-direction:column;justify-content:center">
    <div class="display" style="font-weight:900;font-size:240px;line-height:.7;height:120px;color:${C.saffron}">&ldquo;</div>
    <div class="display fit" data-fit data-max="96" data-min="44" style="font-weight:700;line-height:1.14;max-height:640px;margin-top:20px">${inline(s.quote)}</div>
    ${s.who ? `<div class="ui" style="margin-top:40px;font-weight:700;font-size:28px;letter-spacing:.04em;color:${accent}">&mdash; ${inline(s.who)}</div>` : ""}
    ${s.context ? `<div style="margin-top:18px;font-style:italic;font-size:32px;line-height:1.4;color:${dark ? "rgba(251,247,239,.82)" : C.muted}">${inline(s.context)}</div>` : ""}
  </div>
  <div class="foot" style="color:${dark ? "rgba(251,247,239,.85)" : C.ink}"><span>The Sudda Report</span><span>${ctx.n} / ${ctx.total}</span></div>
</div>`;
}

function numbersSlide(s, spec, ctx) {
  const rows = (s.items ?? [])
    .map(
      (it) => `
    <div style="display:flex;align-items:baseline;gap:36px;padding:26px 0;border-top:2px solid ${C.rule}">
      <div class="display" style="flex:0 0 330px;font-weight:900;font-size:80px;line-height:1;color:${C.maroon};letter-spacing:-.01em;white-space:nowrap">${esc(it.n)}</div>
      <div style="flex:1;font-size:33px;line-height:1.3">${inline(it.label)}</div>
    </div>`,
    )
    .join("");
  return `
<div class="slide" style="background:${C.newsprint}">
  <div class="ui" style="position:absolute;left:72px;right:72px;top:72px;display:flex;align-items:center;gap:22px">
    <img src="${ctx.mark}" style="width:64px;height:64px">
    <span class="kicker">${esc(s.label ?? "By the numbers")}</span>
  </div>
  <div style="position:absolute;left:72px;right:72px;top:180px;bottom:170px;display:flex;flex-direction:column;justify-content:center">
    ${s.title ? `<div class="display" style="font-weight:800;font-size:64px;line-height:1.1;margin-bottom:30px">${inline(s.title)}</div>` : ""}
    <div class="fit" data-fit-block style="border-bottom:2px solid ${C.rule}">${rows}</div>
  </div>
  <div class="foot"><span>The Sudda Report</span><span>${ctx.n} / ${ctx.total}</span></div>
</div>`;
}

function textSlide(s, spec, ctx) {
  return `
<div class="slide" style="background:${C.paper}">
  <div class="ui" style="position:absolute;left:72px;right:72px;top:72px;display:flex;align-items:center;gap:22px">
    <img src="${ctx.mark}" style="width:64px;height:64px">
    <span class="kicker">${esc(s.label ?? spec.kicker ?? "")}</span>
  </div>
  <div style="position:absolute;left:72px;right:72px;top:190px;bottom:170px;display:flex;flex-direction:column;justify-content:center">
    <div class="fit" data-fit data-max="54" data-min="34" style="line-height:1.42;max-height:900px;border-left:8px solid ${C.saffron};padding-left:40px">${inline(s.text)}</div>
  </div>
  <div class="foot"><span>The Sudda Report</span><span>${ctx.n} / ${ctx.total}</span></div>
</div>`;
}

function ctaSlide(spec, ctx) {
  const c = spec.cover ?? {};
  const credit = c.credit
    ? `Cover photo: ${esc(c.credit)}${c.source && c.source !== "own" && c.source !== "generated" ? ` / ${esc(c.source[0].toUpperCase() + c.source.slice(1))}` : ""}`
    : c.source === "generated"
      ? "Cover: generated illustration"
      : "";
  const cta = spec.cta ?? {};
  return `
<div class="slide" style="background:${C.maroon};color:${C.newsprint}">
  <div style="position:absolute;left:72px;right:72px;top:150px;display:flex;flex-direction:column;align-items:center;text-align:center">
    <img src="${ctx.logoStacked}" style="width:440px">
    <div class="display" style="font-weight:800;font-size:72px;line-height:1.1;margin-top:70px">${inline(cta.headline ?? "Read the whole story")}</div>
    <div class="ui" style="margin-top:40px;background:${C.saffron};color:${C.ink};font-weight:800;font-size:34px;letter-spacing:.08em;text-transform:uppercase;padding:22px 46px">${esc(cta.button ?? "Link in bio")}</div>
    <div style="margin-top:56px;font-size:36px;line-height:1.4;font-style:italic;opacity:.92">${inline(cta.line ?? "Follow for more news from Sri Lanka's south coast. Share it with the friend who found it first.")}</div>
  </div>
  <div class="ui" style="position:absolute;left:72px;right:72px;bottom:56px;text-align:center;font-size:22px;line-height:1.6;letter-spacing:.04em;color:rgba(251,247,239,.72)">
    ${spec.disclaimer === false ? "" : `<div style="text-transform:uppercase;letter-spacing:.14em;font-weight:700;color:${C.saffron}">${esc(spec.disclaimer ?? "Satire. Every story is made up.")}</div>`}
    ${credit ? `<div>${credit}. Image is illustrative and does not depict anyone in the story.</div>` : ""}
  </div>
</div>`;
}

/** Date + site, set small. */
const SITE = "thesuddareport.com";
const dateLine = (spec) => esc(spec.date ?? "");

/**
 * Single-image post. spec.style: "band" (photo on top, newsprint headline band, default),
 * "gradient" (full-bleed photo, dark gradient, white headline) or "maroon" (full-bleed photo, brand-maroon gradient).
 */
function postSlide(spec, ctx) {
  const c = spec.cover ?? {};
  const pos = c.position ?? "50% 40%";
  const style = spec.style ?? "band";
  if (style === "band") {
    return `
<div class="slide" style="background:${C.newsprint}">
  <div style="position:absolute;left:0;right:0;top:0;height:800px;overflow:hidden">
    <img src="${ctx.cover}" style="width:100%;height:100%;object-fit:cover;object-position:${pos}">
  </div>
  <div style="position:absolute;left:0;right:0;top:800px;height:12px;background:${C.maroon}"></div>
  <div class="ui" style="position:absolute;left:72px;right:72px;top:838px;display:flex;justify-content:space-between;font-size:22px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:${C.muted}">
    <span>${esc(spec.kicker ?? "")}</span><span>${dateLine(spec)}</span>
  </div>
  <div style="position:absolute;left:72px;right:72px;top:880px;height:310px;display:flex;flex-direction:column;justify-content:center;text-align:center">
    <div class="display fit" data-fit data-max="64" data-min="40" style="font-weight:800;line-height:1.12;max-height:300px">${inline(spec.headline)}</div>
  </div>
  <div style="position:absolute;left:0;right:0;bottom:78px;display:flex;justify-content:center;align-items:center;gap:28px">
    <div style="flex:1;height:3px;background:${C.maroon}"></div>
    <img src="${ctx.logo}" style="width:330px">
    <div style="flex:1;height:3px;background:${C.maroon}"></div>
  </div>
  <div class="ui" style="position:absolute;left:0;right:0;bottom:26px;text-align:center;font-size:20px;font-weight:600;letter-spacing:.12em;color:${C.muted}">${SITE}</div>
</div>`;
  }
  if (style.startsWith("news")) {
    // Newswire-style: photo fading into a solid brand band, logo pill on the seam, date pill, headline, footer strip.
    // Breaking News articles (spec.breaking true, or kicker "Breaking News") keep the charcoal layout but get the
    // blue accent and a BREAKING NEWS banner across the top of the photo.
    const breaking = spec.breaking === true || /^breaking/i.test(spec.kicker ?? "");
    const band = breaking || style === "news-ink" ? "#1b1715" : style === "news-teal" ? C.teal : C.maroon;
    const accent = breaking ? C.breaking : C.maroon;
    const banner = breaking
      ? `<div class="ui" style="position:absolute;left:0;top:0;height:84px;padding:0 90px 0 40px;background:linear-gradient(90deg,#0b3aa8 0%,${C.breaking} 55%,rgba(21,88,214,0) 100%);display:flex;align-items:center;gap:16px;font-size:34px;font-weight:800;letter-spacing:.2em;color:#fff;text-transform:uppercase;text-shadow:0 1px 6px rgba(0,0,0,.25)"><span style="display:inline-block;width:16px;height:16px;border-radius:50%;background:#fff"></span>Breaking news</div>`
      : "";
    return `
<div class="slide" style="background:${band}">
  <div style="position:absolute;left:0;right:0;top:0;height:800px;overflow:hidden">
    <img src="${ctx.cover}" style="width:100%;height:100%;object-fit:cover;object-position:${pos}">
  </div>
  ${banner}
  <div style="position:absolute;left:0;right:0;top:470px;height:340px;background:linear-gradient(180deg,${band}00 0%,${band}99 55%,${band} 100%)"></div>
  <div style="position:absolute;left:0;right:0;top:746px;display:flex;justify-content:center;align-items:center;gap:28px">
    <div style="flex:1;height:3px;background:${accent}"></div>
    <img src="${ctx.logo}" style="width:340px;display:block">
    <div style="flex:1;height:3px;background:${accent}"></div>
  </div>
  <div class="ui" style="position:absolute;left:0;right:0;top:818px;display:flex;justify-content:center">
    <span style="border:1.5px solid rgba(255,255,255,.55);border-radius:999px;padding:5px 20px;font-size:17px;font-weight:600;letter-spacing:.1em;color:#fff">${dateLine(spec)}</span>
  </div>
  <div style="position:absolute;left:70px;right:70px;top:872px;height:330px;display:flex;flex-direction:column;justify-content:center;text-align:center">
    <div class="display fit" data-fit data-max="62" data-min="38" style="font-weight:800;line-height:1.12;color:#fff;max-height:290px">${inline(spec.headline)}</div>
  </div>
  <div style="position:absolute;left:70px;right:70px;top:1222px;height:2px;background:rgba(255,255,255,.35)"></div>
  <div class="ui" style="position:absolute;left:0;right:0;bottom:0;height:78px;background:${C.newsprint};display:flex;align-items:center;justify-content:center;font-size:23px;font-weight:500;color:${C.ink}">Read the full story at&nbsp;<strong style="font-weight:700;color:${accent}">${SITE}</strong></div>
</div>`;
  }
  const maroon = style === "maroon";
  const grad = maroon
    ? "linear-gradient(180deg,rgba(122,31,43,0) 0%,rgba(122,31,43,0) 34%,rgba(122,31,43,.82) 58%,rgba(96,22,34,.97) 100%)"
    : "linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,0) 16%,rgba(0,0,0,0) 38%,rgba(0,0,0,.78) 64%,rgba(0,0,0,.94) 100%)";
  return `
<div class="slide" style="background:${C.ink}">
  <img src="${ctx.cover}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${pos}">
  <div style="position:absolute;inset:0;background:${grad}"></div>
  <div class="ui" style="position:absolute;left:64px;right:64px;top:56px;display:flex;justify-content:space-between;align-items:center;font-size:24px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.45)">
    <span>${esc(spec.kicker ?? "")}</span><span>${dateLine(spec)}</span>
  </div>
  <div style="position:absolute;left:64px;right:64px;bottom:150px">
    <div style="width:96px;height:8px;background:${C.saffron};margin-bottom:30px"></div>
    <div class="display fit" data-fit data-max="68" data-min="40" style="font-weight:800;line-height:1.1;color:#fff;max-height:400px;text-shadow:0 2px 18px rgba(0,0,0,.35)">${inline(spec.headline)}</div>
  </div>
  <div style="position:absolute;left:64px;right:64px;bottom:50px;display:flex;justify-content:space-between;align-items:center">
    <img src="${ctx.logo}" style="width:290px">
    <span class="ui" style="font-size:22px;font-weight:600;letter-spacing:.12em;color:rgba(255,255,255,.85)">${SITE}</span>
  </div>
</div>`;
}

// ---------- render ----------

function pageHtml(css, body) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`;
}

/** Shrinks [data-fit] text until it fits its max-height (or the slide). */
async function fitText(page) {
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("[data-fit]")) {
      const max = Number(el.dataset.max);
      const min = Number(el.dataset.min);
      const limit = parseFloat(getComputedStyle(el).maxHeight) || Infinity;
      el.style.maxHeight = "none";
      let size = max;
      el.style.fontSize = size + "px";
      while (size > min && el.scrollHeight > limit) {
        size -= 1;
        el.style.fontSize = size + "px";
      }
      el.dataset.fitted = String(size);
      if (el.scrollHeight > limit) el.dataset.overflow = "1";
    }
  });
  return page.evaluate(() =>
    [...document.querySelectorAll("[data-overflow]")].map((e) => e.textContent.trim().slice(0, 60)),
  );
}

export async function render(spec, outDir) {
  const { chromium } = require("playwright");
  const css = baseCss(await fontFaces());
  const ctx = {
    cover: await loadImage(spec.cover.src ?? spec.cover.url),
    logo: await dataUri(join(ROOT, "public/brand/logo-horizontal.svg"), "image/svg+xml"),
    logoStacked: await dataUri(join(ROOT, "public/brand/logo-stacked.svg"), "image/svg+xml"),
    mark: await dataUri(join(ROOT, "public/brand/mark.svg"), "image/svg+xml"),
  };
  const inner = spec.slides ?? [];
  const total = inner.length + 2;
  const bodies = spec.layout === "post" ? [postSlide(spec, ctx)] : [coverSlide(spec, ctx)];
  (spec.layout === "post" ? [] : inner).forEach((s, i) => {
    const c = { ...ctx, n: i + 2, total };
    if (s.type === "quote") bodies.push(quoteSlide(s, spec, c));
    else if (s.type === "numbers") bodies.push(numbersSlide(s, spec, c));
    else if (s.type === "text") bodies.push(textSlide(s, spec, c));
    else throw new Error(`Unknown slide type: ${s.type}`);
  });
  if (spec.layout !== "post") bodies.push(ctaSlide(spec, ctx));

  await mkdir(outDir, { recursive: true });
  const launchOpts = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {};
  const browser = await chromium.launch(launchOpts);
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const files = [];
  const warnings = [];
  try {
    for (const [i, body] of bodies.entries()) {
      await page.setContent(pageHtml(css, body), { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      const over = await fitText(page);
      if (over.length) warnings.push(`slide ${i + 1}: text still overflows at minimum size: "${over.join('", "')}"`);
      const file = join(outDir, `${String(i + 1).padStart(2, "0")}.jpg`);
      let quality = 92;
      await page.screenshot({ path: file, type: "jpeg", quality });
      while ((await stat(file)).size > MAX_BYTES && quality > 60) {
        quality -= 8;
        await page.screenshot({ path: file, type: "jpeg", quality });
      }
      files.push(file);
    }
  } finally {
    await browser.close();
  }
  if (spec.caption) await writeFile(join(outDir, "caption.txt"), spec.caption.trim() + "\n");
  return { files, warnings };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [specPath, outArg] = process.argv.slice(2);
  if (!specPath) {
    console.error("Usage: node scripts/instagram/carousel.mjs <spec.json> [outDir]");
    process.exit(1);
  }
  const spec = JSON.parse(await readFile(specPath, "utf8"));
  const outDir = resolve(outArg ?? join(ROOT, "out/instagram", spec.slug ?? "carousel"));
  const { files, warnings } = await render(spec, outDir);
  for (const f of files) console.log(f, `${Math.round((await stat(f)).size / 1024)} KB`);
  for (const w of warnings) console.warn("WARNING:", w);
  if (spec.caption) console.log(join(outDir, "caption.txt"));
}
