#!/usr/bin/env node
// Deterministic blog thumbnail fallback: SVG vibe card -> PNG via @resvg/resvg-js.
// Usage: node scripts/thumb-card.js --title "Title text" [--accent "#2dd4bf"] --out assets/img/foo.png
const fs = require("fs");
const path = require("path");

function arg(name, dflt) {
  const i = process.argv.indexOf("--" + name);
  return i >= 0 ? process.argv[i + 1] : dflt;
}

const title = arg("title", "Untitled");
const accent = arg("accent", "#2dd4bf");
const out = arg("out");
if (!out) {
  console.error("missing --out");
  process.exit(1);
}

const W = 1200, H = 630;
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// wrap title into lines of <= 22 chars; shrink font if too many
const words = title.split(/\s+/);
let lines = [];
let cur = "";
for (const w of words) {
  if ((cur + " " + w).trim().length <= 22) cur = (cur + " " + w).trim();
  else {
    if (cur) lines.push(cur);
    cur = w;
  }
}
if (cur) lines.push(cur);
if (lines.length > 4) {
  lines = lines.slice(0, 4);
  lines[3] = lines[3].replace(/\s+\S+$/, "") + "…";
}
if (lines.length === 0) lines = ["Untitled"];

const fontSize = lines.length <= 1 ? 72 : lines.length === 2 ? 58 : lines.length === 3 ? 48 : 40;
const startY = H / 2 - ((lines.length - 1) * (fontSize + 8)) / 2;
const textEls = lines
  .map(
    (l, i) =>
      `<text x="90" y="${startY + i * (fontSize + 8)}" font-family="JetBrains Mono" font-size="${fontSize}" font-weight="700" fill="#e6edf3">${esc(l)}</text>`
  )
  .join("\n");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#0b1020"/>
    <stop offset="1" stop-color="#12262a"/>
  </linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>
<circle cx="1000" cy="120" r="220" fill="${accent}" opacity="0.10"/>
<circle cx="180" cy="560" r="160" fill="${accent}" opacity="0.06"/>
<rect x="90" y="${H - 90}" width="420" height="10" rx="5" fill="${accent}" opacity="0.75"/>
<rect x="90" y="${H - 70}" width="240" height="10" rx="5" fill="${accent}" opacity="0.35"/>
<text x="90" y="90" font-family="JetBrains Mono" font-size="28" fill="${accent}">vianhanif.link</text>
${textEls}
</svg>`;

const tools = path.join(process.env.HOME || "/home/opencode", ".agents/tools/thumb/node_modules");
const fontFile = path.join(
  tools,
  "@expo-google-fonts/jetbrains-mono/700Bold/JetBrainsMono_700Bold.ttf"
);
const { Resvg } = require(process.env.RESVG_PATH || path.join(tools, "@resvg/resvg-js"));
const r = new Resvg(svg, {
  fitTo: { mode: "width", value: W },
  font: { fontFiles: [fontFile], loadSystemFonts: false, defaultFontFamily: "JetBrains Mono" },
});
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, r.render().asPng());
console.log("wrote " + out);
