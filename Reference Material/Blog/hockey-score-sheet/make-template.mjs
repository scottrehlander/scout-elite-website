// Builds /downloads/hockey-score-sheet.pdf, page previews and the hero for /blog/how-to-keep-score-in-hockey/.
//   node "Reference Material/Blog/hockey-score-sheet/make-template.mjs"
import { chromium } from "file:///home/n8n/workp/scout-elite/node_modules/playwright/index.mjs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
const sharp = createRequire("/home/n8n/workp/scout-elite/package.json")("sharp");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const rows = (n, c, v = []) => Array.from({ length: n }, (_, i) => `<tr>${Array.from({ length: c }, (_, j) => `<td>${v[i]?.[j] ? `<i>${v[i][j]}</i>` : ""}</td>`).join("")}</tr>`).join("");
const head = (a, b) => `<header><h1>Hockey <span>${a}</span></h1><div class="brand">${b}<br><b>scout-elite.com</b></div></header>`;
const field = (l, v) => `<div class="field"><label>${l}</label>${v ? `<i>${v}</i>` : ""}</div>`;
const page1 = (f = {}) => `<section class="page">${head("Score Sheet", "Free printable. Copy it for your team.")}
<div class="meta">${field("Home", f.home)}${field("Visitor", f.away)}${field("Date", f.date)}${field("Rink", f.rink)}${field("Age / level", f.level)}${field("Scorekeeper", f.by)}</div>
<p class="hint">Clock times: &#9744; time played &nbsp; &#9744; time left (ask your league, then use one all game)</p>
<div class="two">${["Home", "Visitor"].map((t, k) => `<div><h2>${t} goals</h2><table class="g"><tr><th>Per</th><th>Time</th><th>Goal #</th><th>Assist #</th><th>Assist #</th><th>Type</th></tr>${rows(10, 6, f.goals?.[k])}</table></div>`).join("")}</div>
<p class="hint">Type: EV even strength, PP power play, SH short-handed, PS penalty shot. Write the numbers the referee reports.</p>
<h2>Penalties</h2><table class="p"><tr><th>H / V</th><th>Per</th><th>Player #</th><th style="width:34%">Penalty</th><th>Min</th><th>Start</th><th>Back on ice</th></tr>${rows(12, 7, f.pens)}</table>
<h2>Score by period</h2><table class="s"><tr><th></th><th>1</th><th>2</th><th>3</th><th>OT</th><th>Final</th></tr>${["Home", "Visitor"].map((t, k) => `<tr><td class="l">${t}</td>${[0, 1, 2, 3, 4].map((j) => `<td>${f.score?.[k]?.[j] !== undefined ? `<i>${f.score[k][j]}</i>` : ""}</td>`).join("")}</tr>`).join("")}</table>
<footer><span>A backup and team copy. Your league's official scoresheet always comes first.</span></footer></section>`;
const page2 = `<section class="page">${head("Shot Tally", "One mark per shot on goal.")}
<div class="meta">${field("Home")}${field("Visitor")}${field("Date")}</div>
${["Home", "Visitor"].map((t) => `<h2>Shots by ${t}</h2><table class="t"><tr><th style="width:11%">Period</th><th>Tally: / for a save, circle a goal</th><th style="width:11%">Shots</th><th style="width:11%">Goals</th><th style="width:13%">Saves*</th></tr>${["1", "2", "3", "OT"].map((p) => `<tr><td class="l">${p}</td><td></td><td></td><td></td><td></td></tr>`).join("")}<tr class="tot"><td class="l">Total</td><td></td><td></td><td></td><td></td></tr></table>`).join("")}
<p class="hint">* Shots minus goals. These are the other team's goalie's saves. Count it as a shot on goal only if it scores or the goalie has to stop it. Wide, off the post and out, or blocked by a skater: no mark.</p>
<h2>Goalies</h2><table class="p"><tr><th>H / V</th><th>Goalie #</th><th>In (per / time)</th><th>Out (per / time)</th><th>Shots against</th><th>Goals against</th></tr>${rows(4, 6)}</table>
<h2>Notes</h2><div class="notes"></div></section>`;
const css = `@page{size:Letter;margin:.45in .5in}*{box-sizing:border-box}body{font-family:Inter,"Helvetica Neue",Arial,sans-serif;color:#111;margin:0;font-size:9.5pt;background:#fff}.page{page-break-after:always}.page:last-child{page-break-after:auto}
header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2.5px solid #111;padding-bottom:5px;margin-bottom:9px}h1{font-size:17pt;font-weight:900;font-style:italic;margin:0;text-transform:uppercase}h1 span,.brand b{color:#007acc}.brand{font-size:8pt;color:#555;text-align:right}
h2{font-size:9.5pt;text-transform:uppercase;margin:11px 0 4px}.meta{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 12px}.field{border-bottom:1px solid #999;padding-top:11px;position:relative;min-height:29px}.field label{position:absolute;top:0;font-size:6.8pt;font-weight:700;text-transform:uppercase;color:#555}
.two{display:grid;grid-template-columns:1fr 1fr;gap:14px}table{width:100%;border-collapse:collapse;table-layout:fixed}th{font-size:6.8pt;text-transform:uppercase;color:#fff;background:#111;padding:4px 3px}td{border:1px solid #aaa;height:.255in;text-align:center;padding:0 3px}.t td{height:.44in}.t .tot td{height:.3in}td.l{font-weight:800}
.hint{font-size:7.6pt;color:#444;margin:6px 0 0}.notes{border:1px solid #999;height:.85in}footer{margin-top:7px;font-size:7pt;color:#555}i{font-family:Caveat,cursive;color:#1f4fb8;font-weight:700;font-size:14pt;line-height:1;font-style:normal}`;
const doc = (b) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Hockey Score Sheet</title><link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Inter:ital,wght@0,400;0,700;0,900;1,900&display=swap" rel="stylesheet"><style>${css}</style></head><body>${b}</body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 720, height: 960 }, deviceScaleFactor: 2 });
await p.setContent(doc(page1() + page2), { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
await p.pdf({ path: path.join(root, "downloads/hockey-score-sheet.pdf"), printBackground: true, preferCSSPageSize: true });
const pad = { top: 40, bottom: 40, left: 40, right: 40, background: "#fff" };
const secs = await p.$$("section.page");
for (let i = 0; i < 2; i++) await sharp(await sharp(await secs[i].screenshot()).extend(pad).toBuffer()).resize(1000).jpeg({ quality: 82 }).toFile(path.join(root, `img/blog/hockey-score-sheet-page-${i + 1}.jpg`));
// Hero: page 1 filled in by hand.
const filled = page1({ home: "Wolves", away: "Hawks", date: "Jan 9", rink: "Rink 2", level: "12U", by: "Sam's dad",
  goals: [[["1", "4:12", "19", "8", "", "EV"], ["2", "9:40", "7", "19", "22", "PP"], ["3", "11:05", "8", "", "", "EV"]], [["2", "2:31", "11", "4", "", "EV"], ["3", "6:18", "16", "", "", "EV"]]],
  pens: [["V", "2", "5", "Tripping", "2", "8:55", "9:40"], ["H", "3", "22", "Hooking", "2", "7:20", "9:20"]], score: [["1", "1", "1", "", "3"], ["0", "1", "1", "", "2"]] });
await p.setContent(doc(filled), { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
const sheet = (await sharp(await (await p.$("section.page")).screenshot()).extend(pad).png().toBuffer()).toString("base64");
const h = await b.newPage({ viewport: { width: 1600, height: 840 }, deviceScaleFactor: 2 });
await h.setContent(`<!doctype html><link href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,600;0,800;1,900&display=swap" rel="stylesheet"><style>body{margin:0;width:1600px;height:840px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:radial-gradient(ellipse 90% 80% at 25% 45%,#18283b,#0f1a28 45%,#0a1018)}img{position:absolute;left:90px;top:70px;width:690px;transform:rotate(5deg);filter:brightness(.8);box-shadow:0 40px 80px rgba(0,0,0,.6)}svg{position:absolute;inset:0;opacity:.55}.r{position:absolute;left:890px;top:190px}.k{color:#8a8f98;letter-spacing:.3em;font-size:21px;font-weight:600;text-transform:uppercase}h1{margin:32px 0 0;font-weight:900;font-style:italic;font-size:122px;line-height:.94;color:#fff;transform:scaleX(.94);transform-origin:left;letter-spacing:-.02em}h1 span{display:block;color:transparent;-webkit-text-stroke:3px #3b93f0}.s{margin-top:38px;color:#9aa0a8;font-size:31px;line-height:1.35}</style><svg viewBox="0 0 1600 840" fill="none"><line x1="840" x2="840" y1="0" y2="840" stroke="#4a2228" stroke-width="8"/><circle cx="840" cy="420" r="300" stroke="#1f3f6e" stroke-width="3"/></svg><img src="data:image/png;base64,${sheet}"><div class="r"><div class="k">Scout Elite &middot; Free printable</div><h1>How to<br>keep score<span>in hockey</span></h1><div class="s">A volunteer's guide, with a<br>score sheet and shot tally.</div></div>`, { waitUntil: "networkidle" });
await h.evaluate(() => document.fonts.ready);
await sharp(await h.screenshot()).resize(1600, 840).jpeg({ quality: 86 }).toFile(path.join(root, "img/blog/how-to-keep-score-in-hockey.jpg"));
await b.close();
