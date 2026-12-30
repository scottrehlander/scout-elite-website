// Renders the post's hero at 2x (OUT_DIR/plan-hero@2x.png) from OUT_DIR/plan-filled.png, which
// make-template.mjs writes. Downscale to img/blog/youth-hockey-workout-plan.jpg (1600x840).
import { chromium } from "file:///home/n8n/workp/scout-elite/node_modules/playwright/index.mjs";
import path from "node:path";
import fs from "node:fs";
const out = process.env.OUT_DIR;
const img = `data:image/png;base64,${fs.readFileSync(path.join(out, "plan-filled.png")).toString("base64")}`;
const html = `<!doctype html><meta charset="utf-8"><style>
html,body{margin:0;width:1600px;height:840px;overflow:hidden;font-family:"Inter Variable",Inter,sans-serif;background:radial-gradient(ellipse 90% 90% at 75% 40%,#1a2b40,#0f1a28 48%,#0a1018)}
svg{position:absolute;inset:0}
.sheet{position:absolute;left:890px;top:20px;width:1080px;background:#fff;padding:26px;transform:rotate(5deg);box-shadow:0 40px 90px rgba(0,0,0,.65);filter:brightness(.88)}
.sheet img{width:100%;display:block}
.shade{position:absolute;inset:0;background:linear-gradient(90deg,#0a1018 45%,rgba(10,16,24,.75) 56%,rgba(10,16,24,0) 72%)}
.l{position:absolute;left:88px;top:158px;width:880px}
.k{color:#8a8f98;letter-spacing:.4em;font-size:22px;font-weight:600;text-transform:uppercase}
h1{margin:32px 0 0;font-weight:900;font-style:italic;font-size:122px;line-height:.94;color:#fff;transform:scaleX(.94);transform-origin:left;letter-spacing:-.02em;text-transform:uppercase}
h1 span{display:block;color:#0a1018;-webkit-text-stroke:6px #3b93f0;paint-order:stroke fill}
p{margin:40px 0 0;color:#a2a8b0;font-size:31px;line-height:1.35}p b{color:#fff}
</style><svg viewBox="0 0 1600 840" fill="none" stroke-width="5" opacity=".2"><circle cx="330" cy="720" r="230" stroke="#c8102e"/><circle cx="330" cy="720" r="10" fill="#c8102e"/><path d="M0 90H1600" stroke="#2f7fe0" stroke-width="16"/></svg>
<div class="sheet"><img src="${img}"></div><div class="shade"></div>
<div class="l"><div class="k">Free printable PDF</div><h1>Hockey<br>Strength<span>Plan</span></h1><p><b>12U and up, mostly bodyweight</b><br>Two home days, one rink day</p></div>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 840 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.waitForTimeout(400);
await p.screenshot({ path: path.join(out, "plan-hero@2x.png") });
await b.close();
