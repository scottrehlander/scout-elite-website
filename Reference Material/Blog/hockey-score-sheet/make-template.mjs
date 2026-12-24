// Builds /downloads/hockey-score-sheet.pdf, page previews and the hero for /blog/hockey-score-sheet/.
//   node "Reference Material/Blog/hockey-score-sheet/make-template.mjs"
import { chromium } from "file:///home/n8n/workp/scout-elite/node_modules/playwright/index.mjs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
const sharp = createRequire("/home/n8n/workp/scout-elite/package.json")("sharp");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
// The navy logo in pure black, for printing.
const logo = (await sharp(path.join(root, "img/brand/logo-and-wordmark_hq.png")).trim().resize(900).flatten({ background: "#fff" }).greyscale().linear(1.3, -76).png().toBuffer()).toString("base64");
const hw = (v) => (v === undefined || v === "" ? "" : `<i>${v}</i>`);
const rows = (n, c, v = []) => Array.from({ length: n }, (_, i) => `<tr>${Array.from({ length: c }, (_, j) => `<td>${hw(v[i]?.[j])}</td>`).join("")}</tr>`).join("");
const th = (...a) => `<tr>${a.map((x) => (Array.isArray(x) ? `<th style="width:${x[1]}">${x[0]}</th>` : `<th>${x}</th>`)).join("")}</tr>`;
const head = (a, b) => `<header><h1>Hockey <span>${a}</span></h1><div class="brand">${b}</div></header>`;
const field = (l, v) => `<div class="field"><label>${l}</label>${hw(v)}</div>`;
const dot = (f, n, st) => (f.numbered ? `<b class="dot" style="${st}">${n}</b>` : "");
// One team's side: roster beside its goals and coaches, then its penalties and goalies. The visitor's side is mirrored, so rosters sit on the outside edges.
const side = (t, f, k) => `<div class="side"><div class="team">${field(`${t} team`, f.teams?.[k])}${dot(f, 2 + k, "right:0;top:2px")}</div>
<div class="top${k ? " flip" : ""}"><div><h2>Roster</h2><table class="r">${th(["No.", "26%"], "Player")}${rows(20, 2, f.rosters?.[k])}</table></div>
<div class="rel"><h2>Goals</h2>${dot(f, 4, "right:0;top:-3px")}<table class="g">${th("Per", ["Time", "23%"], "Goal", "Ast", "Ast", "Type")}${rows(11, 6, f.goals?.[k])}</table>
<h2>Coaches</h2>${[0, 1, 2].map((i) => field(i ? "Assistant" : "Head coach (sign)", f.coaches?.[k]?.[i])).join("")}</div></div>
<div class="rel"><h2>Penalties</h2>${dot(f, 5, "right:0;top:-3px")}<table class="p">${th(["Per", "9%"], ["No.", "10%"], "Penalty", ["Min", "10%"], ["Start", "15%"], ["Back on ice", "19%"])}${rows(8, 6, f.pens?.[k])}</table></div>
<div class="rel"><h2>Goalies: shots on goal by period</h2>${dot(f, 6, "right:0;top:-3px")}<table class="k">${th(["No.", "12%"], "1", "2", "3", "OT", ["Shots", "14%"], ["Goals", "14%"], ["Saves", "14%"])}${rows(2, 8, f.goalies?.[k])}</table></div></div>`;
const page1 = (f = {}) => `<section class="page">${head("Score Sheet", "Free printable. Copy it for your team.")}
<div class="sheet">${side("Home", f, 0)}
<div class="mid"><div class="rel"><h2>Game</h2>${dot(f, 1, "right:0;top:-3px")}${field("Date / start time", f.date)}${field("Rink", f.rink)}${field("Age / level", f.level)}</div>
<div class="tip"><b>Clock times are:</b><br>${f.numbered ? "&#9746;" : "&#9744;"} time played &nbsp; &#9744; time left<br>Ask your league. Use one all game.</div>
<div class="rel"><h2>Score by period</h2>${dot(f, 7, "right:0;top:-3px")}<table class="s">${th(["", "30%"], "1", "2", "3", "OT", ["Final", "19%"])}${["Home", "Visitor"].map((t, k) => `<tr><td class="l">${t}</td>${[0, 1, 2, 3, 4].map((j) => `<td>${hw(f.score?.[k]?.[j])}</td>`).join("")}</tr>`).join("")}</table></div>
<div class="tip"><b>Goal types</b><br>EV even strength<br>PP power play<br>SH short-handed<br>EN empty net<br>EA extra attacker<br>PS penalty shot</div>
<div class="tip"><b>Reminders</b><br>Write the numbers the referee reports.<br>Saves = shots minus goals.<br>Cross out unused lines at the end.</div>
<div class="rel"><h2>Sign off</h2>${dot(f, 8, "right:0;top:-3px")}${field("Referee", f.sign?.[0])}${field("Referee / linesman", f.sign?.[1])}${field("Linesman", "")}${field("Scorekeeper", f.sign?.[2])}</div>
<p class="fine">A backup and team copy. Your league's official scoresheet always comes first.</p><img class="logo" alt="Scout Elite" src="data:image/png;base64,${logo}"></div>
${side("Visitor", f, 1)}</div></section>`;
const page2 = `<section class="page">${head("Shot Tally", "Count here, then copy the totals to the goalie boxes on the score sheet.")}
<div class="meta">${field("Home")}${field("Visitor")}${field("Date")}</div>
<div class="two">${["Home", "Visitor"].map((t) => `<div><h2>Shots on the ${t.toLowerCase()} goalie</h2><table class="t">${th(["Per", "10%"], "/ for a save, circle a goal", ["Shots", "13%"], ["Goals", "13%"], ["Saves", "13%"])}${["1", "2", "3", "OT"].map((x) => `<tr><td class="l">${x}</td><td></td><td></td><td></td><td></td></tr>`).join("")}<tr class="tot"><td class="l">All</td><td></td><td></td><td></td><td></td></tr></table>
<h2>${t} goalie changes</h2><table class="p">${th("Goalie in", "Goalie out", "Period", "Time")}${rows(2, 4)}</table></div>`).join("")}</div>
<p class="hint"><b>Is it a shot on goal?</b> Yes if it scores, or if the goalie stops a puck that was going in. No if it was going wide, hit the post and stayed out, or was blocked by a skater. Saves = shots minus goals.</p><img class="logo2" alt="Scout Elite" src="data:image/png;base64,${logo}"></section>`;
const css = `@page{size:11in 8.5in;margin:.35in .4in}*{box-sizing:border-box}body{font-family:Inter,"Helvetica Neue",Arial,sans-serif;color:#111;margin:0;font-size:8pt;background:#fff}.page{page-break-after:always;width:10.2in}.page:last-child{page-break-after:auto}
header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2.5px solid #111;padding-bottom:3px;margin-bottom:5px}h1{font-size:15pt;line-height:1.1;font-weight:900;font-style:italic;margin:0;text-transform:uppercase}h1 span,.brand b{color:#007acc}.brand{font-size:7.5pt;color:#555}
h2{font-size:7.4pt;text-transform:uppercase;margin:6px 0 2px}.sheet{display:grid;grid-template-columns:1fr 1.75in 1fr;gap:12px}.mid{display:flex;flex-direction:column}.logo{width:100%;margin-top:auto;padding:0 6px}.logo2{display:block;width:2.3in;margin:.3in auto 0}.top{display:grid;grid-template-columns:41% 1fr;gap:8px}.flip{grid-template-columns:1fr 41%}.flip>:first-child{order:2}.rel,.team{position:relative}
.field{border-bottom:1px solid #999;padding-top:9px;position:relative;height:27px}.field label{position:absolute;top:0;font-size:6pt;font-weight:700;text-transform:uppercase;color:#555}.meta{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}
table{width:100%;border-collapse:collapse;table-layout:fixed}th{font-size:6pt;text-transform:uppercase;color:#fff;background:#111;padding:2px 1px;white-space:nowrap}td{border:1px solid #aaa;height:20.8px;text-align:center;padding:0 2px;line-height:1;overflow:hidden;white-space:nowrap}.r td{height:17.6px}.r td:last-child{text-align:left}.k td{height:24px}.t td{height:.92in}.t .tot td{height:.36in}td.l{font-weight:800}
.two{display:grid;grid-template-columns:1fr 1fr;gap:18px}.two .p td{height:.3in}.tip{border:1px solid #bbb;border-radius:4px;padding:5px 6px;margin-top:8px;font-size:7pt;line-height:1.45}.hint{font-size:8.5pt;margin:12px 0 0;line-height:1.45}.fine{font-size:6.4pt;color:#555;margin:6px 0 0}
i{font-family:Caveat,cursive;color:#1f4fb8;font-weight:700;font-size:12pt;line-height:1;font-style:normal}.r i{font-size:10.5pt}.dot{position:absolute;width:19px;height:19px;border-radius:50%;background:#d0202e;color:#fff;font-size:11px;line-height:19px;text-align:center;z-index:2}`;
const doc = (b) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Hockey Score Sheet</title><link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Inter:ital,wght@0,400;0,700;0,900;1,900&display=swap" rel="stylesheet"><style>${css}</style></head><body>${b}</body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 980, height: 760 }, deviceScaleFactor: 2 });
await p.setContent(doc(page1() + page2), { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
await p.pdf({ path: path.join(root, "downloads/hockey-score-sheet.pdf"), printBackground: true, preferCSSPageSize: true });
const pad = { top: 40, bottom: 40, left: 40, right: 40, background: "#fff" };
for (let i = 0; i < 2; i++) { // one page at a time, so a neighbour's lines can't bleed in
await p.setContent(doc([page1(), page2][i]), { waitUntil: "networkidle" }); await p.evaluate(() => document.fonts.ready);
await sharp(await sharp(await (await p.$("section.page")).screenshot()).extend(pad).toBuffer()).resize(1400).jpeg({ quality: 82 }).toFile(path.join(root, `img/blog/hockey-score-sheet-page-${i + 1}.jpg`));
}
// The worked example: page 1 filled in by hand. Names and numbers are invented.
const ex = { teams: ["Wolves", "Hawks"], date: "Jan 9, 3:15", rink: "Rink 2", level: "12U",
  rosters: ["1 Miller (G),4 Ross,7 Doyle,8 Tran,10 Clark,12 Novak,14 Reed,17 Hall,19 Burke,21 Shaw,22 Ortiz", "31 Lane (G),3 Webb,4 Costa,5 Frye,9 Hart,11 Boyd,13 Neal,16 Kerr,18 Dunn,20 Pike,24 Moss"].map((r) => r.split(",").map((x) => [x.slice(0, x.indexOf(" ")), x.slice(x.indexOf(" ") + 1)])),
  goals: [[["1", "4:12", "19", "8", "", "EV"], ["2", "9:40", "7", "19", "22", "PP"], ["3", "11:05", "8", "", "", "EV"]], [["2", "2:31", "11", "4", "", "EV"], ["3", "6:18", "16", "", "", "EV"]]],
  pens: [[["3", "22", "Hooking", "2", "7:20", "9:20"]], [["2", "5", "Tripping", "2", "8:55", "9:40"]]],
  goalies: [[["1", "8", "9", "7", "", "24", "2", "22"]], [["31", "10", "12", "6", "", "28", "3", "25"]]],
  coaches: [["T. Ross", "M. Reed"], ["J. Kerr"]], score: [["1", "1", "1", "", "3"], ["0", "1", "1", "", "2"]], sign: ["A. Stone", "B. Wells", "Sam's dad"] };
const fill = async (numbered) => {
  await p.setContent(doc(page1({ ...ex, numbered })), { waitUntil: "networkidle" });
  await p.evaluate(() => { // cross out the unused goal and penalty lines
    for (const t of document.querySelectorAll("table.g,table.p")) {
      const empty = [...t.rows].slice(1).filter((r) => !r.textContent.trim()); if (!empty.length) continue;
      const a = empty[0].getBoundingClientRect(), z = empty.at(-1).getBoundingClientRect(), o = t.parentElement.getBoundingClientRect();
      t.insertAdjacentHTML("afterend", `<svg style="position:absolute;left:${a.left - o.left}px;top:${a.top - o.top}px" width="${a.width}" height="${z.bottom - a.top}"><line x1="4" y1="${z.bottom - a.top - 3}" x2="${a.width - 4}" y2="3" stroke="#1f4fb8" stroke-width="1.6"/></svg>`);
    }
  });
  await p.evaluate(() => document.fonts.ready);
  return sharp(await (await p.$("section.page")).screenshot()).extend(pad).png().toBuffer();
};
await sharp(await fill(true)).jpeg({ quality: 84 }).toFile(path.join(root, "img/blog/hockey-score-sheet-example.jpg"));
const sheet = (await fill(false)).toString("base64");
const h = await b.newPage({ viewport: { width: 1600, height: 840 }, deviceScaleFactor: 2 });
await h.setContent(`<!doctype html><link href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,600;0,800;1,900&display=swap" rel="stylesheet"><style>body{margin:0;width:1600px;height:840px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:radial-gradient(ellipse 90% 80% at 25% 45%,#18283b,#0f1a28 45%,#0a1018)}img{position:absolute;left:-150px;top:95px;width:960px;transform:rotate(4deg);filter:brightness(.8);box-shadow:0 40px 80px rgba(0,0,0,.6)}svg{position:absolute;inset:0;opacity:.55}.r{position:absolute;left:890px;top:190px}.k{color:#8a8f98;letter-spacing:.3em;font-size:21px;font-weight:600;text-transform:uppercase}h1{margin:32px 0 0;font-weight:900;font-style:italic;font-size:122px;line-height:.94;color:#fff;transform:scaleX(.94);transform-origin:left;letter-spacing:-.02em}h1 span{display:block;color:transparent;-webkit-text-stroke:3px #3b93f0}.s{margin-top:38px;color:#9aa0a8;font-size:31px;line-height:1.35}</style><svg viewBox="0 0 1600 840" fill="none"><line x1="840" x2="840" y1="0" y2="840" stroke="#4a2228" stroke-width="8"/><circle cx="840" cy="420" r="300" stroke="#1f3f6e" stroke-width="3"/></svg><img src="data:image/png;base64,${sheet}"><div class="r"><div class="k">Scout Elite &middot; Free printable</div><h1>Hockey<br>Score<span>Sheet</span></h1><div class="s">A score sheet and shot tally,<br>with a filled-in example.</div></div>`, { waitUntil: "networkidle" });
await h.evaluate(() => document.fonts.ready);
await sharp(await h.screenshot()).resize(1600, 840).jpeg({ quality: 86 }).toFile(path.join(root, "img/blog/hockey-score-sheet.jpg"));
await b.close();
