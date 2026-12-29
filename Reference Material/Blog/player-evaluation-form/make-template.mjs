// Builds /downloads/hockey-player-evaluation-form.pdf (4 pages) and the images the post uses:
// page previews, and page 1 filled in by hand for the made-up player "Riley Parker".
// Run from the website repo root:
//   node "Reference Material/Blog/player-evaluation-form/make-template.mjs"
// Uses the sibling scout-elite checkout's Playwright. PNGs land in ./out, or $OUT_DIR (build intermediates, don't commit them:
// convert them to img/blog/*.jpg with jimp, per .github/agents.md).
import { chromium } from "file:///home/n8n/workp/scout-elite/node_modules/playwright/index.mjs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const out = process.env.OUT_DIR || path.join(here, "out");
fs.mkdirSync(out, { recursive: true });

const SKATER = [
  ["Skating", "Stops and turns both ways, pivots, first three steps, balance, backward"],
  ["Puck control", "Head up, handles it in traffic, protects it, keeps control at speed"],
  ["Passing", "On the tape, forehand and backhand, picks the right option, receives cleanly"],
  ["Shooting", "Quick release, accuracy, shoots in stride, picks a good shot"],
  ["Checking and battles", "Angles, stick on puck, body position, wins loose pucks"],
  ["Game understanding", "Supports the puck, reads the play, right place without the puck"],
  ["Effort and coachability", "Works every shift, listens, tries the fix, good teammate"],
];
const GOALIE = [
  ["Skating and movement", "T-push, shuffle, forward and back, balance, edges"],
  ["Stance and set", "Ready before the shot, square, still when the puck is released"],
  ["Angles and depth", "On the puck line, right depth, finds the posts"],
  ["Low shots", "Butterfly timing, pads and stick sealed, recovers to feet"],
  ["High shots", "Quiet hands, tracks the puck into the glove and body"],
  ["Rebound control", "Kills it or steers it to the corner, finds the second puck"],
  ["Reading the play", "Finds the puck through traffic, knows the options, talks"],
  ["Response and effort", "Next puck after a goal, works between shots, coachable"],
];
const SCALE = [
  ["1", "Not yet", "Can't do it without help"],
  ["2", "Starting to", "Works with time and space"],
  ["3", "In practice", "Reliable at practice pace"],
  ["4", "In games", "Shows up most games"],
  ["5", "Under pressure", "Holds up when it's hard"],
];

const FILL = {
  meta: { player: "Riley Parker", no: "14", pos: "LD", age: "12U / Oct", date: "Jan 10", by: "Coach Scott", seen: "3 practices, 2 games" },
  rows: [
    [3, "Slow pivoting to the left. Beat wide twice Sat."],
    [3, "Good in space, bobbles it when pressured"],
    [4, "First pass on the tape with F1 coming"],
    [2, "Stops to load up. Never shoots in stride"],
    [4, "Body position first, wins the corners"],
    [4, "Always back side of the puck"],
    [5, "First one back on every drill"],
  ],
  strengths: ["First pass out of our zone, even under pressure", "Wins pucks in the corner by getting there first"],
  work: ["Pivots to the left"], how: ["10 pivots each way, 3x a week, at home"],
  own: "\u201cI want to get better at skating backwards.\u201d", next: "Feb 7",
};

const head = (t, s) => `<header><h1>${t}</h1><div class="brand">${s}<br><b>scout-elite.com</b></div></header>`;
const field = (l, v = "") => `<div class="field"><label>${l}</label><i class="ink">${v}</i></div>`;
const foot = (n) => `<footer><span>Free to print and copy for your team. ${n === 4 ? "" : "Criteria adapted from Hockey Canada's Player Evaluation and Selection guide."}</span><span>${n} of 4</span></footer>`;
const nums = (v) => [1, 2, 3, 4, 5].map((n) => `<b class="n${n === v ? " on" : ""}">${n}</b>`).join("");
const scale = `<div class="scale">${SCALE.map(([n, a, b]) => `<div><b>${n}</b><span><strong>${a}</strong>${b}</span></div>`).join("")}</div>`;
const lines = (arr, n) => Array.from({ length: n }, (_, i) => `<div class="ln"><i class="ink">${arr?.[i] || ""}</i></div>`).join("");

const single = (title, rows, f, n) => `<section class="page">
${head(title, "Player development form")}
<div class="meta">${field("Player", f?.meta.player)}${field("No.", f?.meta.no)}${field(n === 3 ? "Catches" : "Position", f?.meta.pos)}${field("Age group / birth month", f?.meta.age)}</div>
<div class="meta m3">${field("Date", f?.meta.date)}${field("Evaluator", f?.meta.by)}${field("What I watched", f?.meta.seen)}</div>
${scale}
<table class="ev"><tr><th>Skill and what to look for</th><th class="c">Score</th><th>What I saw (one real example)</th></tr>
${rows.map(([a, b], i) => `<tr style="height:${(rows.length > 7 ? 0.68 : 0.77)}in"><td class="sk"><b>${a}</b><small>${b}</small></td><td class="c sc">${nums(f?.rows[i][0])}</td><td><i class="ink">${f?.rows[i][1] || ""}</i></td></tr>`).join("")}
</table>
<div class="two"><div class="box"><label>Two real strengths (write these first)</label>${lines(f?.strengths, 2)}</div>
<div class="box"><label>One thing to work on (two at most)</label>${lines(f?.work, 2)}</div></div>
<div class="two"><div class="box"><label>How to work on it at home or at practice</label>${lines(f?.how, 2)}</div>
<div class="box"><label>In the player's own words (from page 4)</label>${lines(f ? [f.own] : [], 2)}</div></div>
<div class="next">We'll look at this again on <u><i class="ink">${f?.next || ""}</i></u></div>
${foot(n)}</section>`;

const group = `<section class="page">
${head("Tryout and Group Sheet", "Numbers only, no names")}
<div class="meta m4">${field("Session / group")}${field("Date")}${field("Evaluator")}${field("Watching for")}</div>
<p class="hint"><b>Score on your own.</b> Use the whole 1 to 5 range within this session: strongest in the group is a 5, weakest is a 1, whole numbers only. Leave a box blank if you didn't see it. Compare sheets only after everyone is done.</p>
<table class="grp"><tr><th>No.</th><th>Pos</th><th>Skate</th><th>Puck</th><th>Pass</th><th>Shoot</th><th>Battle</th><th>Game</th><th>Effort</th><th>Total</th><th>One thing I saw</th></tr>
${Array.from({ length: 22 }, () => "<tr>" + "<td></td>".repeat(11) + "</tr>").join("")}</table>
<div class="two"><div class="box"><label>Look again next session (close calls, or not seen enough)</label>${lines([], 2)}</div>
<div class="box"><label>Before you compare sheets</label><p class="chk">&#9744; Who did I barely notice? Watch them next, away from the puck.<br>&#9744; Am I scoring size or birth month instead of skill?<br>&#9744; Did one big play set the whole row?</p></div></div>
${foot(2)}</section>`;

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
header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2.5px solid #111;padding-bottom:5px;margin-bottom:8px}
h1{font-size:18pt;font-weight:900;font-style:italic;margin:0;text-transform:uppercase;letter-spacing:-.01em}
.brand{font-size:8pt;color:#555;text-align:right;line-height:1.3}.brand b{color:#007acc}
.meta{display:grid;grid-template-columns:2.2fr .6fr .9fr 1.4fr;gap:6px 10px;margin-bottom:7px}.m3{grid-template-columns:1fr 1.3fr 2fr}
.m4{grid-template-columns:1.6fr 1fr 1.4fr 1.8fr}.m5{grid-template-columns:2.4fr 1fr 1.2fr}
.field{border-bottom:1px solid #888;height:33px;position:relative}
label{font-size:6.8pt;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:#444;display:block}
.field .ink{position:absolute;left:2px;bottom:0}
.scale{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:3px 0 8px}
.scale div{display:flex;gap:6px;border:1px solid #999;border-radius:4px;padding:4px 6px;align-items:center}
.scale b{font-size:15pt;font-weight:900;font-style:italic;color:#007acc}.scale span{font-size:6.9pt;color:#444;line-height:1.25}.scale strong{display:block;color:#111;font-size:7.8pt}
table{width:100%;border-collapse:collapse}th{font-size:6.8pt;text-transform:uppercase;letter-spacing:.05em;text-align:left;color:#fff;background:#111;padding:4px 6px}
td{border:1px solid #aaa;padding:3px 6px}.c{text-align:center}
.ev td.sk{width:37%}.sk b{font-size:9pt}.sk small{display:block;font-size:7pt;color:#555;line-height:1.3;margin-top:1px}
.sc{width:20%;white-space:nowrap}.n{display:inline-block;width:20px;height:20px;line-height:20px;border-radius:50%;font-weight:600;font-size:9pt;color:#555;margin:0 1px}
.n.on{outline:2.2px solid #1d3f9c;color:#1d3f9c;transform:rotate(-4deg)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.box{border:1px solid #999;border-radius:4px;padding:5px 7px}
.ln{border-bottom:1px solid #ccc;height:25px;display:flex;align-items:flex-end}.ln:last-child{border-bottom:0}
.next{margin-top:9px;font-size:9pt;font-weight:600}.next u{display:inline-block;min-width:1.6in;border-bottom:1px solid #888;text-decoration:none}
.hint{font-size:8pt;color:#333;margin:2px 0 7px;line-height:1.4}
.grp th{padding:4px 3px;text-align:center}.grp td{height:.335in}.grp td:nth-child(1){width:7%}.grp td:nth-child(2){width:6%}.grp td:nth-child(n+3):nth-child(-n+10){width:6.6%}
.chk{font-size:7.8pt;margin:4px 0 0;line-height:1.6}
.big{font-size:11pt;font-weight:600;margin:4px 0 8px}.q{margin-bottom:8px}.q label{font-size:8.6pt;text-transform:none;letter-spacing:0;color:#111}
.kid .ln{height:31px}.me{margin-bottom:8px}.me td{font-size:9.5pt;height:.31in}.me td+td{text-align:center;font-size:13pt;width:19%}.me th+th{text-align:center}
footer{margin-top:auto;font-size:6.8pt;color:#666;display:flex;justify-content:space-between;padding-top:5px}
.ink{font-family:Caveat,cursive;font-weight:700;font-style:normal;color:#1f4fb8;font-size:13.5pt;line-height:1}`;
const doc = (b) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Hockey Player Evaluation Form</title><link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=block" rel="stylesheet"><style>${css}</style></head><body>${b}</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 });
await page.setContent(doc(single("Player Evaluation", SKATER, null, 1) + group + single("Goalie Evaluation", GOALIE, null, 3) + self));
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: path.join(root, "downloads/hockey-player-evaluation-form.pdf"), format: "Letter", printBackground: true, preferCSSPageSize: true });
let i = 1;
for (const s of await page.$$("section.page")) {
  const over = await s.evaluate((e) => e.scrollHeight - e.clientHeight);
  if (over > 1) console.log(`page ${i} overflows by ${over}px`);
  await s.screenshot({ path: path.join(out, `page-${i++}.png`) });
}
await page.setContent(doc(single("Player Evaluation", SKATER, FILL, 1)));
await page.evaluate(() => document.fonts.ready);
await (await page.$("section.page")).screenshot({ path: path.join(out, "filled.png") });
await browser.close();
console.log("done");
