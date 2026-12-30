// Builds /downloads/hockey-tryout-evaluation-sheet.pdf (4 pages) and the images the post uses: page previews, and pages 1-2
// filled in by hand for a made-up 12U tryout. Run from the website repo root:
//   node "Reference Material/Blog/tryout-evaluation-sheet/make-template.mjs"
// Uses the sibling scout-elite checkout's Playwright. PNGs land in ./out, or $OUT_DIR (build intermediates, don't commit them:
// convert them to img/blog/*.jpg with jimp, per .github/agents.md).
// The skills and game sheets follow the sample forms in Hockey Alberta's 2025 Player Evaluation & Selection Resource Guide.
import { chromium } from "file:///home/n8n/workp/scout-elite/node_modules/playwright/index.mjs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const out = process.env.OUT_DIR || path.join(here, "out");
fs.mkdirSync(out, { recursive: true });

const GOALIES = 4, SKATERS = 24, COMPARE = 24;

// Made-up tryout. Numbers only, like the sheet asks.
const FILL = {
  meta: ["12U, Group A", "Skills 1", "Mar 9", "Coach 1"],
  goalies: [
    ["31", "W", "", 4, 4, 3, 4, 5, 4, "Set early. Finds rebounds"],
    ["1", "B", "", 3, 2, 3, 3, 4, 3, "Deep in net on rushes"],
    ["35", "B", "", 2, 3, 2, 2, 3, 2, ""],
  ],
  skaters: [
    ["4", "W", "D", 4, 3, 3, 3, 4, 3, ""],
    ["7", "W", "F", 5, 3, 5, 4, 3, 4, "Fastest here. Head down"],
    ["9", "W", "F", 3, 4, 4, 3, 5, 4, "First on every loose puck"],
    ["11", "W", "F", 2, 2, 2, 3, 3, 2, ""],
    ["14", "W", "D", 3, 5, 3, 2, 4, 4, "Slow pivot L. 1st pass on tape"],
    ["16", "W", "F", 3, 3, 3, 5, 2, 3, "Best release in the group"],
    ["18", "W", "F", 4, 4, 3, 3, 4, 4, ""],
    ["22", "W", "D", 1, 2, 1, 2, 4, 2, "Never quits. Stops one way"],
    ["27", "W", "F", 3, 3, 2, 3, 3, 3, ""],
    ["2", "B", "D", 5, 4, 4, 3, 4, 5, "Backward as fast as forward"],
    ["5", "B", "D", 2, 3, 2, 3, 3, 3, ""],
    ["8", "B", "F", 4, 4, 5, 4, 4, 5, "Beats people inside"],
    ["10", "B", "F", 3, 1, 4, 3, 2, 2, "Doesn't look up to pass"],
    ["13", "B", "F", 3, 3, 3, 3, 3, 3, "Didn't notice. Watch next"],
    ["17", "B", "F", 2, 3, 3, 1, 5, 3, ""],
    ["19", "B", "D", 4, 3, 3, 4, 1, 3, "Skips the battle drill"],
    ["21", "B", "F", 3, 4, 3, 2, 4, 3, ""],
    ["24", "B", "F", 4, 2, 3, 3, 3, 3, ""],
  ],
  again: ["13, 5, 27: couldn't tell you one thing", "19: tired, or avoiding contact?"],
};
const FILLG = {
  meta: ["12U, White v Blue", "Game 1", "Mar 11", "Coach 1"],
  rows: [
    ["31", "W", "G", 4, "Froze two in traffic", "Talks to the D"],
    ["1", "B", "G", 3, "", "Late to the post"],
    ["35", "B", "G", 2, "Big rebounds", ""],
    ["4", "W", "D", 3, "Rims it every time", "Good gap"],
    ["7", "W", "F", 3, "Two rushes, lost it wide", "Glides on the backcheck"],
    ["9", "W", "F", 5, "Won it behind the net, goal", "First forechecker in"],
    ["14", "W", "D", 4, "Wins corners, body position", "Right side of puck. Beat wide x2"],
    ["16", "W", "F", 3, "Scored off the wing", "Waits for the pass"],
    ["18", "W", "F", 4, "", "Always open, never gets it"],
    ["11", "W", "F", 2, "", "Chases the puck"],
    ["27", "W", "F", 3, "", "Back on every rush"],
    ["22", "W", "D", 2, "Panics, throws it away", ""],
    ["2", "B", "D", 5, "Walks it out of trouble", "Closes early"],
    ["5", "B", "D", 4, "Simple first pass, all day", "Never out of position"],
    ["8", "B", "F", 4, "Beat two, no pass", "Puck watches in D zone"],
    ["10", "B", "F", 2, "Carries into three guys", ""],
    ["17", "B", "F", 3, "", "Two takeaways"],
    ["21", "B", "F", 3, "Good give and go", ""],
    ["24", "B", "F", 3, "", "Cheats for the breakaway"],
    ["13", "B", "F", 4, "", "Covers for the D twice"],
    ["19", "B", "D", 2, "", "Backs out of battles again"],
  ],
};

const head = (t, s) => `<header><h1>${t}</h1><div class="brand">${s}<br><b>scout-elite.com</b></div></header>`;
const field = (l, v = "") => `<div class="field"><label>${l}</label><i class="ink">${v}</i></div>`;
const meta = (ls, v) => `<div class="meta">${ls.map((l, i) => field(l, v?.[i])).join("")}</div>`;
const foot = (n, credit) => `<footer><span>Free to print and copy for your team. ${credit || ""}</span><span>${n} of 4</span></footer>`;
const lines = (arr, n) => Array.from({ length: n }, (_, i) => `<div class="ln"><i class="ink">${arr?.[i] || ""}</i></div>`).join("");
const ink = (v) => `<i class="ink">${v ?? ""}</i>`;
const row = (v, n) => `<tr>${Array.from({ length: n }, (_, i) => `<td>${ink(v?.[i])}</td>`).join("")}</tr>`;
const rows = (data, count, n) => Array.from({ length: count }, (_, i) => row(data?.[i], n)).join("");
const th = (a) => `<tr>${a.map((x) => `<th>${x}</th>`).join("")}</tr>`;
const scale = `<div class="scale">${[[5, "Outstanding"], [4, "Above average"], [3, "Average"], [2, "Below average"], [1, "Weakest here"]].map(([n, t]) => `<span><b>${n}</b>${t}</span>`).join("")}</div>`;
const HA = "Layout based on Hockey Alberta's 2025 sample forms.";

const skills = (f) => `<section class="page">
${head("Skills Session Sheet", "One sheet per evaluator, per session")}
${meta(["Group", "Session", "Date", "Evaluator"], f?.meta)}
${scale}
<p class="hint"><b>Compare players within this session, and use the whole range.</b> Whole numbers only. Leave a box blank if you didn't see it. Notes matter most for the close calls.</p>
<table class="grp"><tr class="g"><th>Goalie</th><th>Color</th><th></th><th>Skate</th><th>Position</th><th>Track</th><th>Sense</th><th>Compete</th><th>Overall</th><th>What I saw</th></tr>
${rows(f?.goalies, GOALIES, 10)}
${th(["No.", "Color", "Pos", "Skate", "Pass", "Puck", "Shoot", "Compete", "Overall", "What I saw"])}
${rows(f?.skaters, SKATERS, 10)}</table>
<div class="box"><label>Look again next session (close calls, or players I barely noticed)</label>${lines(f?.again, 2)}</div>
${foot(1, HA)}</section>`;

const game = (f) => `<section class="page">
${head("Game Sheet", "Scrimmage or small-area games")}
${meta(["Group", "Session", "Date", "Evaluator"], f?.meta)}
${scale}
<p class="hint"><b>One score, two notes.</b> Watch the players, not the game. Spend part of every period watching only what happens away from the puck.</p>
<table class="gm">${th(["No.", "Color", "Pos", "Overall", "With the puck", "Away from the puck"])}
${rows(f?.rows, 26, 6)}</table>
${foot(2, HA)}</section>`;

const compare = `<section class="page">
${head("Compare and Decide", "Fill in after everyone has scored alone")}
${meta(["Group", "Coach A", "Coach B", "Coach C"])}
<p class="hint"><b>Copy each evaluator's Overall score, then talk about the gaps before the averages.</b> Where two coaches are 2 or more apart, each reads out what they saw.</p>
<table class="cmp"><tr><th rowspan="2">No.</th><th rowspan="2">Pos</th><th colspan="3">Skills session</th><th colspan="3">Game session</th><th rowspan="2">Biggest gap</th><th rowspan="2">Decision</th><th rowspan="2">Reason, in one line</th></tr>
<tr><th>A</th><th>B</th><th>C</th><th>A</th><th>B</th><th>C</th></tr>
${rows(null, COMPARE, 11)}</table>
<div class="box"><label>Before you decide</label><p class="chk">&#9744; Has everyone been seen at least twice?&nbsp;&nbsp; &#9744; Who can none of us describe? See them again.<br>&#9744; Are we picking size or birth month instead of skill?&nbsp;&nbsp; &#9744; Are we scoring this tryout, or last season?</p></div>
${foot(3)}</section>`;

const self = `<section class="page kid">
${head("My Season So Far", "For the player to fill out")}
<div class="meta m5">${field("My name")}${field("My number")}${field("Date")}</div>
<p class="big">Fill this out before you talk with your coach. There are no wrong answers.</p>
<div class="box q"><label>Two things I'm good at</label>${lines([], 3)}</div>
<div class="box q"><label>One thing that would help my game most if I got better at it</label>${lines([], 3)}</div>
<div class="box q"><label>A play I'm proud of</label>${lines([], 3)}</div>
<table class="me"><tr><th>How I think I'm doing</th><th>Still learning</th><th>Getting there</th><th>I do this in games</th></tr>
${["Skating", "Handling the puck", "Passing", "Shooting", "Winning battles", "Knowing where to go", "Trying hard and being a good teammate"].map((s) => `<tr><td>${s}</td><td>&#9675;</td><td>&#9675;</td><td>&#9675;</td></tr>`).join("")}</table>
<div class="box q"><label>What my coach could do to help me</label>${lines([], 2)}</div>
<div class="box q"><label>The most fun I've had this season</label>${lines([], 2)}</div>
${foot(4)}</section>`;

const css = `
@page{size:Letter;margin:.45in .5in}*{box-sizing:border-box}
body{font-family:Inter,"Inter Variable",Arial,sans-serif;color:#111;margin:0;font-size:9.5pt}
.page{width:7.5in;height:10.05in;break-after:page;display:flex;flex-direction:column;background:#fff}.page:last-child{break-after:auto}
header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2.5px solid #111;padding-bottom:4px;margin-bottom:6px}
h1{font-size:18pt;font-weight:900;font-style:italic;margin:0;text-transform:uppercase;letter-spacing:-.01em}
.brand{font-size:8pt;color:#555;text-align:right;line-height:1.3}.brand b{color:#007acc}
.meta{display:grid;grid-template-columns:1.8fr 1fr 1fr 1.4fr;gap:6px 10px;margin-bottom:6px}.m5{grid-template-columns:2.4fr 1fr 1.2fr}
.field{border-bottom:1px solid #888;height:32px;position:relative}
label{font-size:6.8pt;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:#444;display:block}
.field .ink{position:absolute;left:2px;bottom:0}
.scale{display:flex;justify-content:space-between;border:1px solid #999;border-radius:4px;padding:2px 10px;margin:2px 0 5px;font-size:7.6pt;color:#333}
.scale span{display:flex;align-items:center;gap:5px}.scale b{font-size:12pt;font-weight:900;font-style:italic;color:#007acc}
table{width:100%;border-collapse:collapse}th{font-size:6.4pt;text-transform:uppercase;letter-spacing:.03em;color:#fff;background:#111;padding:3px 2px;border:1px solid #111}
td{border:1px solid #aaa;padding:0 4px}
.grp,.gm,.cmp{table-layout:fixed}.grp td,.gm td,.cmp td{text-align:center;white-space:nowrap;overflow:hidden}
.grp td{height:.257in}.gm td{height:.313in}.cmp td{height:.3in}
.grp tr:first-child th:nth-child(1){width:7%}.grp tr:first-child th:nth-child(2){width:6.5%}.grp tr:first-child th:nth-child(3){width:5%}.grp tr:first-child th:nth-child(n+4):nth-child(-n+9){width:8.2%}
.grp td:last-child,.gm td:nth-child(n+5){text-align:left}.grp td:nth-child(9),.gm td:nth-child(4){background:#eef3f8}
.gm th:nth-child(1){width:7%}.gm th:nth-child(2){width:7%}.gm th:nth-child(3){width:6%}.gm th:nth-child(4){width:9%}
.cmp tr:first-child th:nth-child(1){width:7%}.cmp tr:first-child th:nth-child(2){width:6%}.cmp tr:first-child th:nth-child(3),.cmp tr:first-child th:nth-child(4){width:16.5%}.cmp tr:first-child th:nth-child(5){width:8.5%}.cmp tr:first-child th:nth-child(6){width:12%}
.box{border:1px solid #999;border-radius:4px;padding:5px 7px;margin-top:7px}
.ln{border-bottom:1px solid #ccc;height:21px;display:flex;align-items:flex-end}.ln:last-child{border-bottom:0}
.hint{font-size:8pt;color:#333;margin:1px 0 6px;line-height:1.4}
.chk{font-size:8pt;margin:4px 0 0;line-height:1.7}
.big{font-size:11pt;font-weight:600;margin:4px 0 8px}.q{margin:0 0 8px}.q label{font-size:8.6pt;text-transform:none;letter-spacing:0;color:#111}
.kid .ln{height:31px}.me{margin-bottom:8px}.me th{padding:4px 6px}.me th:first-child{text-align:left}.me td{font-size:9.5pt;height:.31in;padding:3px 6px}.me td+td{text-align:center;font-size:13pt;width:19%}
footer{margin-top:auto;font-size:6.8pt;color:#666;display:flex;justify-content:space-between;padding-top:4px}
.ink{font-family:Caveat,cursive;font-weight:700;font-style:normal;color:#1f4fb8;font-size:12.5pt;line-height:1}`;
const doc = (b) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Hockey Tryout Evaluation Sheet</title><link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=block" rel="stylesheet"><style>${css}</style></head><body>${b}</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 });
const shoot = async (names) => {
  await page.evaluate(() => document.fonts.ready);
  let i = 0;
  for (const s of await page.$$("section.page")) {
    const bad = await s.evaluate((e) => [e.scrollHeight - e.clientHeight, [...e.querySelectorAll("td")].filter((t) => t.scrollWidth > t.clientWidth + 1).map((t) => t.innerText)]);
    if (bad[0] > 1 || bad[1].length) console.log(`${names[i]}: overflow`, JSON.stringify(bad));
    await s.screenshot({ path: path.join(out, `${names[i++]}.png`) });
  }
};
await page.setContent(doc(skills() + game() + compare + self));
await shoot(["page-1", "page-2", "page-3", "page-4"]);
await page.pdf({ path: path.join(root, "downloads/hockey-tryout-evaluation-sheet.pdf"), format: "Letter", printBackground: true, preferCSSPageSize: true });
await page.setContent(doc(skills(FILL) + game(FILLG)));
await shoot(["filled", "filled-game"]);
await browser.close();
console.log("done");
