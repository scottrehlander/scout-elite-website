// Builds /downloads/youth-hockey-workout-plan.pdf (2 landscape pages, print double-sided: front = plan and 8-week log,
// back = exercise picks) plus PNGs of both and a filled-in example. Run from the website repo root:
//   node "Reference Material/Blog/strength-plan/make-template.mjs"
// Uses the sibling scout-elite checkout's Playwright. PNGs land in ./out, or $OUT_DIR (don't commit them).
// qr.svg points at the post's exercise list (/blog/youth-hockey-workout-plan/#exercises): change the slug, remake the code.
import { chromium } from "file:///home/n8n/workp/scout-elite/node_modules/playwright/index.mjs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../..");
const out = process.env.OUT_DIR || path.join(here, "out");
fs.mkdirSync(out, { recursive: true });
const qr = fs.readFileSync(path.join(here, "qr.svg"), "utf8");
const WEEKS = 8;
const HOME = ["Jump", "Legs", "Back of legs", "Groin", "Push", "Pull", "Core"], RINK = ["Jump", "Legs", "Groin", "Push or pull", "Core"];

// Made-up player.
const FILL = {
  meta: ["Riley Parker", "12", "Jan 4", "Dad"],
  week: ["Home 1", "Practice", "Rink day + practice", "Off", "Home 2", "Game", "Game"],
  days: [
    [["Skater jumps", "3 x 5", "5,5", "5,5", "5,5,5"], ["Split squat", "3 x 8", "8,8", "8,8", "8,8,7"], ["Glute bridge", "3 x 10", "10,10", "10,10", "10,10,10"],
     ["Side lunge", "2 x 8", "6,6", "8,8", "8,8"], ["Incline push-up", "3 x 10", "8,7", "9,8", "10,9,8"], ["IYTW raises", "2 x 4", "4,4", "4,4", "4,4"], ["Side plank", "2 x 20s", "15,12", "20,15", "20,20"]],
    [["Pogo hops", "3 x 10", "10,10", "10,10", ""], ["Walking lunge", "3 x 10", "10,10", "10,10", ""], ["Airplane balance", "2 x 6", "6,5", "6,6", ""],
     ["Copenhagen, knee", "2 x 15s", "10,10", "12,10", ""], ["Incline push-up", "3 x 10", "8,8", "9,9", ""], ["Towel row hold", "3 x 20s", "20,20", "20,20", ""], ["Bird dog", "2 x 8", "8,8", "8,8", ""]],
    [["Skater jumps", "3 x 5", "5,5", "5,5", ""], ["Split squat", "2 x 8", "8,8", "8,8", ""], ["Copenhagen, partner", "2 x 15s", "10,8", "12,10", ""], ["Push-up", "3 x 6", "5,4", "6,5", ""], ["Stick wrestle", "3 x 20s", "20,20", "20,20", ""]],
  ],
  cardio: ["Bike", "1 x wk", "&#10003;", "&#10003;", ""],
};
const ink = (v) => `<i class="ink">${v ?? ""}</i>`;
const field = (l, v) => `<div class="field"><label>${l}</label>${ink(v)}</div>`;
const head = (t, s) => `<header><h1>${t}</h1><div class="brand">${s}<br><a href="https://scout-elite.com/blog/youth-hockey-workout-plan/"><b>scout-elite.com</b></a></div></header>`;
const row = (label, d) => `<tr><td class="mv">${label}</td>${Array.from({ length: 2 + WEEKS }, (_, i) => `<td>${ink(d?.[i])}</td>`).join("")}</tr>`;
const block = (title, sub, moves, d) => `<tr class="day"><th colspan="3">${title} <span>${sub}</span></th>${Array.from({ length: WEEKS }, (_, i) => `<th>Wk ${i + 1}</th>`).join("")}</tr>${moves.map((m, i) => row(m, d?.[i])).join("")}`;

const plan = (f) => `<section class="page">
${head("My Hockey Strength Plan", "Pick your exercises from the back")}
<div class="meta">${["My name", "Age", "Start date", "Adult who checks my form"].map((l, i) => field(l, f?.meta[i])).join("")}</div>
<div class="wk"><b>My week</b>${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => `<div><label>${d}</label>${ink(f?.week[i])}</div>`).join("")}</div>
<p class="hint">Put Home 1, Home 2 and Rink Day on days that <b>aren't back to back</b>. Add skates and games. Keep <b>one day completely off</b>. In each week's box, write your reps for each set, like 8, 8, 7.</p>
<table class="log"><colgroup><col style="width:.95in"><col style="width:1.95in"><col style="width:.82in">${"<col>".repeat(WEEKS)}</colgroup>
<tr class="cols"><th>Move</th><th>My exercise</th><th>Sets x reps</th><th colspan="${WEEKS}">What I did</th></tr>
${block("Home Day 1", "about 30 min", HOME, f?.days[0])}
${block("Home Day 2", "about 30 min", HOME, f?.days[1])}
${block("Rink Day", "15 to 20 min, no weights. Pick &#9733; exercises", RINK, f?.days[2])}
<tr class="day"><th colspan="3">Cardio <span>only if I need it (see back)</span></th><th colspan="${WEEKS}"></th></tr>${row("Cardio", f?.cardio)}</table>
<footer><span>Free to print and copy for your team.</span><span>Front</span></footer></section>`;

const S = "<em>&#9733;</em> ";
const MENU = [
  ["Jump", "Quick, strong pushes. Do these first, while you're fresh.", "2-3 x 5 each side<br><small>pogo hops: 10</small>",
    [S + "Pogo hops|Small, springy, stiff ankles"], [S + "Skater jumps|Side to side. Land softly, hold it"], [S + "Single-leg hops|Knee over toes, quiet landing", S + "Squat jump to broad jump|Stick the landing"]],
  ["Legs", "Pushing power for your stride.", "2-3 x 8-12<br><small>each leg</small>",
    [S + "Squat, hold on|Hold a rail or door frame", S + "Split squat|Straight down, front foot flat"], [S + "Walking lunge|Tall chest, turn over front leg", S + "Reverse lunge|Step back, push through heel"], ["Split squat, back foot up|On a couch or bench", "Backpack squat|Add a few books"]],
  ["Back of legs", "Hips and hamstrings, for stride and stops.", "2-3 x 8-12<br><small>partner lowers: 3-6</small>",
    [S + "Glute bridge|Both feet down, squeeze at top", S + "Airplane balance|One leg, flat back, 3-6 each"], [S + "Single-leg bridge|Hips stay level", "Towel leg curl|On your back, slide heels in"], [S + "Partner lowers (Nordics)|Partner holds legs, lower slowly"]],
  ["Groin", "The muscles skaters strain a lot.", "2 x 6-8 each side<br><small>or hold 10-30 sec</small>",
    [S + "Side lunge|Sit back, other leg straight"], [S + "Copenhagen, knee|Top knee on bench or partner, lift hips"], [S + "Copenhagen, foot|Same, with foot on the bench"]],
  ["Push", "Chest, shoulders, arms.", "2-3 x 6-12",
    [S + "Incline push-up|Hands on a bench or bleacher"], [S + "Push-up|Body straight as a stick"], [S + "Close-grip push-up|Hands under shoulders", S + "Push-up to pike|Push up, then hips high"]],
  ["Pull", "Back and grip. Balances the pushing.", "2-3 sets<br><small>4-6 each letter,<br>or 20 sec pulls</small>",
    [S + "IYTW raises|Lean over, thumbs up, 4 shapes"], [S + "Towel row hold|Stand on towel, pull hard 20 sec"], ["Pull-up or chin-up|Can't do one yet? Step up, lower slowly"]],
  ["Core", "Stay strong on your feet and in battles.", "2-3 x 20-30 sec<br><small>or 6-10 slow each side</small>",
    [S + "Front plank|Flat back, squeeze glutes", S + "Bird dog|Opposite arm and leg, slow"], [S + "Side plank|Knees down first, then feet"], [S + "Plank shoulder taps|Hips don't rock", S + "Stick wrestle|One stick, two players, stay low"]],
];
const cell = (a) => a.map((x) => { const [n, c] = x.split("|"); return `<div><b>${n}</b> ${c}</div>`; }).join("");
const menu = `<section class="page">
${head("Pick Your Exercises", "One from each row. &#9733; = good at the rink, no weights")}
<table class="menu"><colgroup><col style="width:1.75in"><col style="width:1.3in"><col><col><col></colgroup>
<tr><th>Move</th><th>How many</th><th>1. Start here</th><th>2. Next</th><th>3. Harder</th></tr>
${MENU.map(([n, why, dose, ...l]) => `<tr><td><strong>${n}</strong>${why}</td><td class="dose">${dose}</td>${l.map((c) => `<td>${cell(c)}</td>`).join("")}</tr>`).join("")}</table>
<div class="cards">
<div class="c"><h2>Doing it right</h2><ul><li><b>Warm up 5 min:</b> jog, high knees, leg swings, lunges.</li><li><b>Weeks 1 and 2:</b> 1 or 2 sets of everything.</li><li><b>After that:</b> 2 or 3 sets. Rest about a minute.</li><li><b>Stop the set</b> when your form slips, not when you collapse.</li></ul></div>
<div class="c"><h2>When to move up</h2><p>Hit the top number on every set, with good form, <b>two weeks in a row</b>? Move one box to the right. Too hard to do well? Move one box left. That's smart, not weak.</p><p>Stick with your picks for a few weeks so you can see yourself improve.</p></div>
<div class="c"><h2>Do I need cardio?</h2><p>Aim for <b>3 days a week</b> that leave you breathing hard. Hard practices, games and other sports count. If you're short, add one:</p><ul><li><b>Bursts:</b> 15 sec fast, 45 sec easy, 10 times. Run, bike or stairs.</li><li><b>Steady:</b> 20 to 30 min bike, swim or run.</li></ul></div>
<div class="c"><h2>Stop and tell an adult</h2><p>If you feel <b>sharp pain, joint pain, dizziness or chest pain</b>. Sore muscles the next day are normal.</p><p><b>Adults:</b> watch the first sessions and check form. If your player has a health condition or injury, ask their doctor first.</p></div>
<div class="q"><a href="https://scout-elite.com/blog/youth-hockey-workout-plan/#exercises">${qr}</a><b>Scan for videos</b>of every exercise</div></div>
<footer><span>Exercises come from USA Hockey's Training @ Home plans and the University of Calgary's SHRED Injuries hockey warm-up. Sources: scan the code.</span><span>Back</span></footer></section>`;

const css = `
@page{size:11in 8.5in;margin:.35in .4in}*{box-sizing:border-box}
body{font-family:Inter,"Inter Variable",Arial,sans-serif;color:#111;margin:0;font-size:9pt}
.page{width:10.2in;height:7.78in;break-after:page;display:flex;flex-direction:column;background:#fff}.page:last-child{break-after:auto}
header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2.5px solid #111;padding-bottom:2px;margin-bottom:4px}
h1{font-size:18pt;font-weight:900;font-style:italic;margin:0;text-transform:uppercase;letter-spacing:-.01em}
.brand{font-size:8pt;color:#555;text-align:right;line-height:1.3}.brand b{color:#007acc}.brand a{text-decoration:none}
.meta{display:grid;grid-template-columns:2fr .6fr 1fr 1.8fr;gap:0 10px;margin-bottom:5px}.field{border-bottom:1px solid #888;height:30px;position:relative}.field .ink{position:absolute;left:2px;bottom:0}
label{font-size:6.8pt;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:#444;display:block}
.wk{display:grid;grid-template-columns:.7in repeat(7,1fr);border:1.5px solid #111;border-radius:4px;height:.44in;overflow:hidden}.wk>b{background:#111;color:#fff;font-size:8.5pt;display:flex;align-items:center;justify-content:center;text-align:center}
.wk div{border-left:1px solid #999;padding:1px 4px;overflow:hidden}.wk .ink{font-size:10.5pt;white-space:nowrap;letter-spacing:-.02em}
.hint{font-size:7.9pt;color:#333;margin:4px 0;line-height:1.35}
table{width:100%;border-collapse:collapse;table-layout:fixed}td{border:1px solid #aaa}
.log td{height:.254in;padding:0 3px;text-align:center;white-space:nowrap;overflow:hidden}.log td:nth-child(2){text-align:left}.log .mv{font-size:7.6pt;font-weight:700;text-align:left;background:#f3f5f7}
.cols th{font-size:6.4pt;text-transform:uppercase;letter-spacing:.04em;color:#444;padding:1px 3px;text-align:left}
.day th{background:#111;color:#fff;font-size:7pt;padding:2px 4px;border:1px solid #111}.day th:first-child{text-align:left;font-size:9pt;font-weight:900;font-style:italic;text-transform:uppercase}.day span{font-size:7.2pt;font-weight:500;font-style:normal;text-transform:none;margin-left:5px}
.menu th{font-size:7.4pt;text-transform:uppercase;letter-spacing:.03em;color:#fff;background:#111;padding:4px 6px;border:1px solid #111;text-align:left}
.menu td{padding:4px 6px;font-size:7.9pt;line-height:1.32;vertical-align:middle;height:.62in}.menu td:first-child{background:#f3f5f7;color:#333}.menu strong{display:block;font-size:11.5pt;font-weight:900;font-style:italic;text-transform:uppercase;color:#111}
.menu td div+div{margin-top:4px}.menu td div{color:#444}.menu td b{font-size:9pt;color:#111;display:block}.menu em{font-style:normal;color:#007acc}.dose{font-weight:700;font-size:8.6pt!important}.dose small{font-weight:500;font-size:7.4pt;color:#444}
.cards{display:grid;grid-template-columns:1fr 1fr 1.08fr 1fr .95in;gap:7px;margin-top:7px;flex:1}.c{border:1px solid #999;border-radius:4px;padding:6px 8px;font-size:8.1pt;line-height:1.36}.c h2{font-size:9pt;font-weight:900;font-style:italic;text-transform:uppercase;margin:0 0 2px}.c p{margin:0 0 4px}.c ul{margin:0;padding-left:12px}
.q{text-align:center;font-size:7.4pt;line-height:1.3}.q svg{width:.95in;height:.95in;display:block}.q b{display:block;margin-top:3px;font-size:8pt}
footer{margin-top:auto;font-size:6.8pt;color:#666;display:flex;justify-content:space-between;padding-top:4px}
.ink{font-family:Caveat,cursive;font-weight:700;font-style:normal;color:#1f4fb8;font-size:12pt;line-height:1}`;
const doc = (b) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Youth Hockey Workout Plan and Log</title><link href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=block" rel="stylesheet"><style>${css}</style></head><body>${b}</body></html>`;
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1056, height: 900 }, deviceScaleFactor: 2 });
const shoot = async (names) => {
  await page.evaluate(() => document.fonts.ready);
  let i = 0;
  for (const s of await page.$$("section.page")) {
    const bad = await s.evaluate((e) => [e.scrollHeight - e.clientHeight, [...e.querySelectorAll("td,.wk div,.c")].filter((t) => t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 2).map((t) => t.innerText.slice(0, 40))]);
    if (bad[0] > 1 || bad[1].length) console.log(`${names[i]}: overflow`, JSON.stringify(bad));
    await s.screenshot({ path: path.join(out, `${names[i++]}.png`) });
  }
};
await page.setContent(doc(plan() + menu));
await shoot(["plan-front", "plan-back"]);
await page.pdf({ path: path.join(root, "downloads/youth-hockey-workout-plan.pdf"), printBackground: true, preferCSSPageSize: true });
await page.setContent(doc(plan(FILL)));
await shoot(["plan-filled"]);
await browser.close();
console.log("done");
