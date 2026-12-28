---
layout: default
title: "Scout Elite: Video Analysis & Tools for Youth & Minor Hockey"
description: "Scout Elite helps youth hockey coaches clip game footage, run focused team reviews, plan practices, build interactive playbooks, and generate AI player reports."
last_modified_at: 2026-12-28
utm_campaign: homepage
---

<!-- Hero Section -->
<section id="home" class="hero" style="background: var(--primary-bg);">
    <div class="container">
        <div class="hero-content">
            <h1 class="hero-title">Your players improve when you can focus on development.</h1>
            <p class="hero-subtitle">Scout Elite's AI-assisted tools handle video clipping, individual player reports, practice plans, playbook setup, and review prep so you can spend that time actually developing your players. Built by parent coaches for youth hockey.</p>
            <div class="hero-cta">
                <a target="_blank" href="https://xpress.scout-elite.com/try?utm_source=scout-elite&utm_medium=website&utm_campaign=homepage&utm_content=home-hero" class="btn btn-primary" data-try-placement="home-hero">Try It Free &rarr; No Signup</a>
                <a href="/how-it-works" class="btn btn-secondary">See How It Works</a>
            </div>
            <p style="margin-top:1rem; font-size:0.9rem; color: var(--text-secondary);">No credit card. No upload required. Loads a real game review in your browser in under a minute.</p>
            <!-- Phones only: the app's store buttons, below the free trial -->
            <div class="home-app-line">
                <p>Tracking a game from the stands? Get the free app.</p>
                <div class="home-app-badges">
                    <a href="{% include store-link.html store="apple" campaign="home-hero" %}" target="_blank" rel="noopener"><img src="/img/app-store-badge-sm.png" alt="Download Scout Elite Live on the App Store" style="height:44px; width:auto; display:block;" /></a>
                    <a href="{% include store-link.html store="play" campaign="home-hero" %}" target="_blank" rel="noopener"><img src="/img/google-play-badge.png" alt="Get Scout Elite Live on Google Play" style="height:44px; width:auto; display:block;" /></a>
                </div>
            </div>
        </div>
        <div class="hero-visual">
            <img src="/img/app-screenshots/scout-elite-home-header-img-ss-8.png" alt="Scout Elite Clip Project workspace — game video with tagged clips and timeline" class="hero-image" style="max-width: 540px; width: 100%; border-radius: var(--radius-xl);">
        </div>
    </div>
</section>

<!-- The development loop, in action (video) -->
<section class="video-loop" style="background: var(--secondary-bg); padding: 64px 0;">
    <div class="container">
        <div class="section-header">
            <h2 class="section-title">From Game Day to the Next Practice</h2>
            <p class="section-subtitle">
                Video review is where it starts, not where it ends. Watch how one game becomes clips, a focused team review, player development reports, and the plan for your next skate.
            </p>
        </div>
        <div style="position:relative; padding-bottom:56.25%; height:0; overflow:hidden; border-radius: 1rem; box-shadow: 0 8px 32px rgba(0,0,0,0.25); background: var(--card-bg);">
            <iframe src="https://www.youtube.com/embed/XkhwIlIs-ss" title="Coach Smarter: Scout Elite for Youth &amp; Minor Hockey Player Development" frameborder="0" allowfullscreen style="position:absolute;top:0;left:0;width:100%;height:100%;border-radius:1rem;"></iframe>
        </div>
        <div style="text-align:center; margin-top:2.5em;">
            {% include xpress-cta.html placement="home-video-cta" text="Try Scout Elite Free &rarr; No Signup" %}
        </div>
    </div>
</section>

<!-- Scout Elite Live: the free app -->
<section class="home-app" id="app" style="background: var(--primary-bg); padding: 64px 0;">
    <div class="container">
        <div class="home-app__grid">
            <div class="home-app__shots">
                <img src="/img/live/2.1/01-track.jpg" width="660" height="1434" alt="Tracking a game live in Scout Elite Live" loading="lazy" />
                <img src="/img/live/2.1/03-recap.jpg" width="660" height="1434" alt="An AI recap of a finished game in Scout Elite Live" loading="lazy" />
            </div>
            <div class="home-app__text">
                <h2 class="section-title">Track the Game from Your Phone</h2>
                <p>Scout Elite Live is our free app for the bench or the stands.</p>
                <ul>
                    <li><strong>Track it.</strong> Goals, shots, faceoffs and penalties, even with no signal. No account needed.</li>
                    <li><strong>Get the recap.</strong> End the game and AI writes it up. Free with a free account.</li>
                    <li><strong>Send the link.</strong> Up to 40 people can open the game, each with a free account.</li>
                </ul>
                <div class="home-app-badges">
                    <a href="{% include store-link.html store="apple" campaign="home-app-section" %}" target="_blank" rel="noopener"><img src="/img/app-store-badge-sm.png" alt="Download Scout Elite Live on the App Store" style="height:48px; width:auto; display:block;" /></a>
                    <a href="{% include store-link.html store="play" campaign="home-app-section" %}" target="_blank" rel="noopener"><img src="/img/google-play-badge.png" alt="Get Scout Elite Live on Google Play" style="height:48px; width:auto; display:block;" /></a>
                </div>
                <a href="/scout-elite-live/" class="btn btn-link">More About the App &rarr;</a>
            </div>
        </div>
    </div>
</section>

<style>
.home-app-badges { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
.home-app-line { display: none; }
.home-app__grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 48px; align-items: center; max-width: 960px; margin: 0 auto; }
.home-app__shots { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; max-width: 420px; width: 100%; margin: 0 auto; }
.home-app__shots img { width: 100%; height: auto; display: block; border-radius: var(--radius-lg); }
.home-app__text p, .home-app__text li { color: var(--text-secondary); line-height: 1.55; }
.home-app__text ul { list-style: none; padding: 0; margin: 1.25rem 0 1.5rem; display: grid; gap: 12px; }
.home-app__text li strong { color: var(--text-primary); }
.home-app__text .btn-link { margin-top: 0.75rem; padding-left: 0; }
@media (max-width: 768px) {
    .home-app-line { display: block; margin-top: 1.5rem; }
    .home-app-line p { margin-bottom: 0.75rem; color: var(--text-primary); }
    .home-app-badges { justify-content: center; }
    .home-app__grid { grid-template-columns: minmax(0, 1fr); }
    .home-app__text { text-align: center; order: -1; }
    .home-app__text ul { text-align: left; }
}
</style>

<!-- Value props: the jobs Scout Elite takes off a coach's plate -->
<section class="coaching-jobs" style="background: var(--primary-bg); padding: 64px 0;">
    <div class="container" style="max-width:860px;">
        <div class="section-header" style="text-align:center; margin-bottom:3rem;">
            <h2 class="section-title">Minutes, Not Evenings</h2>
            <p class="section-subtitle" style="max-width:620px; margin:0 auto;">Everything a coach needs to develop players, in one easy place, with an AI assistant doing the heavy lifting. Use one tool or all of them, in any order.</p>
        </div>

        <div class="features-grid" style="grid-template-columns:repeat(auto-fit, minmax(300px, 1fr));">
            <div class="feature-card">
                <h3 class="feature-title">Game film without the late night</h3>
                <p class="feature-description">Tag moments live from the stands and the clips create themselves. A full game becomes a short, position-focused review the same night, ready to share with the team.</p>
                <a href="/features/video/" class="btn btn-link">Video &amp; Reviews &rarr;</a>
            </div>
            <div class="feature-card">
                <h3 class="feature-title">A real answer to &ldquo;what should my kid work on?&rdquo;</h3>
                <p class="feature-description">Tell the AI what you saw and a polished post-game report or personal development plan drafts itself while you chat. Specifics for every player on the roster, without an evening at the keyboard.</p>
                <a href="/features/ai-reports/" class="btn btn-link">AI Reports &rarr;</a>
            </div>
            <div class="feature-card">
                <h3 class="feature-title">A full practice plan in minutes</h3>
                <p class="feature-description">The assistant drafts a timed session with drills and real rink diagrams, built around what your games showed you. Adjust it in plain English, then print it for the bench or run it from your phone.</p>
                <a href="/features/practice-planning/" class="btn btn-link">Practice Planning &rarr;</a>
            </div>
            <div class="feature-card">
                <h3 class="feature-title">Your playbook, out of the Word doc</h3>
                <p class="feature-description">Rink diagrams, real game clips, and coaching notes in one living Playbook. Tweak your system and update it in minutes, and the whole team sees it instantly, all season.</p>
                <a href="/features/playbooks/" class="btn btn-link">Playbooks &rarr;</a>
            </div>
        </div>

        <div style="text-align:center; margin-top:3.5rem;">
            <p style="color:var(--text-secondary); max-width:640px; margin:0 auto 0.75em;"><strong style="color:var(--text-primary);">And it gets smarter every week.</strong> Scout Elite learns your team as you use it: reports remember your players, practice plans know what you've been working on, and every new draft starts closer to done. That's the <a href="/blog/player-development-loop/">development loop</a> working for you.</p>
            <p style="color:var(--text-secondary); max-width:640px; margin:0 auto 1.25em;">Team coach, skills coach, or hockey parent, <a href="/how-it-works/">it works the same way</a>.</p>
            {% include xpress-cta.html placement="home-value-cta" text="Try It Now &rarr; No Signup" %}
        </div>
    </div>
</section>

<!-- Built by parent coaches -->
<section style="background: var(--primary-bg); padding: 0 0 64px 0;">
    <div class="container" style="max-width:860px;">
        <div style="background:var(--card-bg); border:1px solid var(--border-color); border-radius:var(--radius-lg); padding:2rem 2.5rem; text-align:center;">
            <h2 style="color:var(--text-primary); font-size:1.4rem; margin-bottom:0.75rem;">Built by parent coaches, for parent coaches</h2>
            <p style="color:var(--text-secondary); line-height:1.6; margin:0;">Scout Elite exists because video analysis and AI coaching tools shouldn't be exclusive to elite programs with big budgets. That's why viewing is free for players and parents, and the full creation toolkit starts at $4.99 a month, coach or parent.</p>
        </div>
    </div>
</section>



<!-- Pricing Section -->
<section id="pricing" class="pricing-invite" style="background: var(--secondary-bg); padding: 64px 0;">
    <div class="container">
        <div class="section-header" style="text-align:center; margin-bottom:2.5rem;">
            <h2 class="section-title">Pricing</h2>
            <p class="section-subtitle">Free to view everything shared with you. Creation tools start at $4.99/mo, coach or parent. Every paid plan includes a 14-day free trial.</p>
            <p style="margin-top:0.75rem;"><a href="https://xpress.scout-elite.com/try?utm_source=scout-elite&utm_medium=website&utm_campaign=homepage&utm_content=pricing-intro" target="_blank" rel="noopener" data-try-placement="pricing-intro" style="color:var(--accent-hover); font-weight:600;">Or try the full app first &mdash; no signup needed &rarr;</a></p>
        </div>
        <!-- Stacked tier cards (mobile only). -->
        <div class="pricing-cards">
            <!-- Starter -->
            <div class="pricing-card">
                <div class="pricing-card__header">
                    <div class="pricing-card__tier">Starter</div>
                    <div class="pricing-card__price">Free</div>
                    <p class="pricing-card__tagline">For players &amp; parents. View everything your coach shares with you.</p>
                </div>
                <p class="pricing-card__includes-label">What's included:</p>
                <ul class="pricing-card__features">
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> View shared clips, reviews &amp; playbooks</li>
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> Scout Elite Live mobile app</li>
                    {% if site.data.live_app.v21_released %}<li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> Free AI recap of each game you track<span class="pricing-card__new">New</span></li>{% endif %}
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> 1 starter <a href="/help/creating-playbooks/" style="color:inherit;">Playbook</a> (3 sections)</li>
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> <a href="/features/practice-planning/" style="color:inherit;">Practice planner</a> &mdash; create 3 plans + drill library<span class="pricing-card__new">New</span></li>
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> <a href="/help/creating-reports/" style="color:inherit;">AI Game &amp; Player Reports</a> &mdash; create 3 reports<span class="pricing-card__new">New</span></li>
                </ul>
                <a href="https://xpress.scout-elite.com/account/register?utm_source=scout-elite&utm_medium=website&utm_campaign=homepage&utm_content=pricing-starter" class="pricing-card__cta pricing-card__cta--secondary" data-try-placement="pricing-starter">Sign Up Free</a>
            </div>

            <!-- Solo -->
            <div class="pricing-card">
                <div class="pricing-card__header">
                    <div class="pricing-card__tier">Solo</div>
                    <div class="pricing-card__price">$4.99<span class="pricing-card__price-unit">/mo</span></div>
                    <p class="pricing-card__tagline">For coaches and parents who want the full creation toolkit.</p>
                    <span class="pricing-card__trial">14-day free trial</span>
                </div>
                <p class="pricing-card__includes-label">Everything in Starter, plus:</p>
                <ul class="pricing-card__features">
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> 10 GB of video uploads</li>
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> Clips, tagging &amp; telestration</li>
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> Reviews to organize clips by category</li>
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> Unlimited <a href="/features/practice-planning/" style="color:inherit;">practice plans &amp; drills</a><span class="pricing-card__new">New</span></li>
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> Unlimited <a href="/help/creating-playbooks/" style="color:inherit;">Playbooks</a><span class="pricing-card__new">New</span></li>
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> Unlimited <a href="/help/creating-reports/" style="color:inherit;">AI Game &amp; Player Reports</a><span class="pricing-card__new">New</span></li>
                </ul>
                <a href="https://xpress.scout-elite.com/account/register?plan=solo&utm_source=scout-elite&utm_medium=website&utm_campaign=homepage&utm_content=pricing-solo" class="pricing-card__cta" data-try-placement="pricing-solo">Start Solo Trial</a>
            </div>

            <!-- Pro (featured) -->
            <div class="pricing-card pricing-card--featured">
                <div class="pricing-card__ribbon">Most popular</div>
                <div class="pricing-card__header">
                    <div class="pricing-card__tier">Pro</div>
                    <div class="pricing-card__price">$12.99<span class="pricing-card__price-unit">/mo</span></div>
                    <p class="pricing-card__tagline">For coaches running a full team. Share with everyone, every season.</p>
                    <span class="pricing-card__trial">14-day free trial</span>
                </div>
                <p class="pricing-card__includes-label">Everything in Solo, plus:</p>
                <ul class="pricing-card__features">
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> 100 GB of video uploads</li>
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> Share clips, reviews, playbooks, plans &amp; reports</li>
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> Create &amp; manage teams</li>
                    <li><span class="pricing-card__check"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span> AI clip detection from game video</li>
                </ul>
                <a href="https://xpress.scout-elite.com/account/register?plan=pro&utm_source=scout-elite&utm_medium=website&utm_campaign=homepage&utm_content=pricing-pro" class="pricing-card__cta" data-try-placement="pricing-pro">Start Pro Trial</a>
            </div>
        </div>

        <div class="pricing-table-wrapper" style="overflow-x:auto;">
            <table class="pricing-table" style="width:100%; border-collapse:separate; border-spacing:0; background:none; color:var(--text-primary); font-family:inherit;">
                <thead>
                    <tr>
                        <th style="width:25%; background:none; border:none;"></th>
                        <th style="min-width:180px; border-radius:1.25rem 1.25rem 0 0; border:none; text-align:center; padding:28px 16px 16px 16px;">
                            Starter
                            <span style="font-size:2rem; font-weight:700; display:block; margin:0.5em 0 0.25em 0; color:var(--text-primary);">Free</span>
                            <span style="font-size:0.85rem; color:var(--text-secondary);">For players &amp; parents</span>
                        </th>
                        <th style="min-width:180px; border-radius:1.25rem 1.25rem 0 0; border:none; text-align:center; padding:28px 16px 16px 16px;">
                            Solo
                            <span style="font-size:2rem; font-weight:700; display:block; margin:0.5em 0 0.25em 0; color:var(--text-primary);">$4.99<span style="font-size:1rem; font-weight:500;">/mo</span></span>
                            <span style="font-size:0.85rem; color:var(--accent-hover); font-weight:600;">14-day free trial</span>
                        </th>
                        <th style="min-width:180px; border-radius:1.25rem 1.25rem 0 0; border:none; text-align:center; padding:28px 16px 16px 16px; background: rgba(0,153,255,0.08);">
                            Pro
                            <span style="font-size:2rem; font-weight:700; display:block; margin:0.5em 0 0.25em 0; color:var(--text-primary);">$12.99<span style="font-size:1rem; font-weight:500;">/mo</span></span>
                            <span style="font-size:0.85rem; color:var(--accent-hover); font-weight:600;">14-day free trial</span>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <!-- Group: Capture -->
                    <tr>
                        <td colspan="4" style="padding:24px 12px 8px 12px; font-size:0.8rem; letter-spacing:0.1em; text-transform:uppercase; color:var(--text-muted); background:none; border:none;">Capture</td>
                    </tr>
                    <tr>
                        <td style="text-align:left; padding:14px 12px; font-weight:500; background:none;">Video uploads</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">&mdash;</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">10 GB</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">100 GB</td>
                    </tr>
                    <tr>
                        <td style="text-align:left; padding:14px 12px; font-weight:500; background:none;">Scout Elite Live mobile app</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                    </tr>
                    {% if site.data.live_app.v21_released %}<tr>
                        <td style="text-align:left; padding:14px 12px; font-weight:500; background:none;">AI recap of each game you track</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                    </tr>{% endif %}
                    <tr>
                        <td style="text-align:left; padding:14px 12px; font-weight:500; background:none;">View shared content</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                    </tr>

                    <!-- Group: Build -->
                    <tr>
                        <td colspan="4" style="padding:24px 12px 8px 12px; font-size:0.8rem; letter-spacing:0.1em; text-transform:uppercase; color:var(--text-muted); background:none; border:none;">Build</td>
                    </tr>
                    <tr>
                        <td style="text-align:left; padding:14px 12px; font-weight:500; background:none;">Clips, tagging &amp; telestration</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">&mdash;</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                    </tr>
                    <tr>
                        <td style="text-align:left; padding:14px 12px; font-weight:500; background:none;">Reviews</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">&mdash;</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                    </tr>
                    <tr>
                        <td style="text-align:left; padding:14px 12px; font-weight:500; background:none;"><a href="/help/creating-playbooks/" style="color:inherit; border-bottom:1px dotted var(--text-secondary);">Playbooks</a> <span style="font-size:0.75rem; background: rgba(0,153,255,0.15); color: var(--accent-hover); padding:2px 8px; border-radius:999px; margin-left:6px; font-weight:600;">NEW</span></td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color); font-size:0.85rem;">1 playbook<br>3 sections</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">Unlimited</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">Unlimited</td>
                    </tr>
                    <tr>
                        <td style="text-align:left; padding:14px 12px; font-weight:500; background:none;"><a href="/help/creating-reports/" style="color:inherit; border-bottom:1px dotted var(--text-secondary);">AI Reports</a> (Game + Player) <span style="font-size:0.75rem; background: rgba(0,153,255,0.15); color: var(--accent-hover); padding:2px 8px; border-radius:999px; margin-left:6px; font-weight:600;">NEW</span></td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color); font-size:0.85rem;">Create 3 reports</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">Unlimited</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">Unlimited</td>
                    </tr>

                    <!-- Group: Plan -->
                    <tr>
                        <td colspan="4" style="padding:24px 12px 8px 12px; font-size:0.8rem; letter-spacing:0.1em; text-transform:uppercase; color:var(--text-muted); background:none; border:none;">Plan</td>
                    </tr>
                    <tr>
                        <td style="text-align:left; padding:14px 12px; font-weight:500; background:none;"><a href="/features/practice-planning/" style="color:inherit; border-bottom:1px dotted var(--text-secondary);">Practice plans</a> <span style="font-size:0.75rem; background: rgba(0,153,255,0.15); color: var(--accent-hover); padding:2px 8px; border-radius:999px; margin-left:6px; font-weight:600;">NEW</span></td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color); font-size:0.85rem;">Create 3 plans</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">Unlimited</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">Unlimited</td>
                    </tr>
                    <tr>
                        <td style="text-align:left; padding:14px 12px; font-weight:500; background:none;">Drill library <span style="font-size:0.75rem; background: rgba(0,153,255,0.15); color: var(--accent-hover); padding:2px 8px; border-radius:999px; margin-left:6px; font-weight:600;">NEW</span></td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color); font-size:0.85rem;">Browse +<br>10 custom</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">Unlimited</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">Unlimited</td>
                    </tr>

                    <!-- Group: Share & Teams -->
                    <tr>
                        <td colspan="4" style="padding:24px 12px 8px 12px; font-size:0.8rem; letter-spacing:0.1em; text-transform:uppercase; color:var(--text-muted); background:none; border:none;">Share &amp; Teams</td>
                    </tr>
                    <tr>
                        <td style="text-align:left; padding:14px 12px; font-weight:500; background:none;">Share clips, reviews, playbooks, plans &amp; reports</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">&mdash;</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">&mdash;</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                    </tr>
                    <tr>
                        <td style="text-align:left; padding:14px 12px; font-weight:500; background:none;">Create &amp; manage teams</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">&mdash;</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">&mdash;</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                    </tr>
                    <tr>
                        <td style="text-align:left; padding:14px 12px; font-weight:500; background:none;">AI clip detection</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">&mdash;</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">&mdash;</td>
                        <td style="text-align:center; background: var(--card-bg); border-bottom: 1px solid var(--border-color);">✔️</td>
                    </tr>

                    <!-- CTA row -->
                    <tr>
                        <td style="background:none;">&nbsp;</td>
                        <td style="text-align:center; background: var(--card-bg); border-radius: 0 0 0 1.25rem; padding:20px 12px;">
                            <a class="btn btn-secondary" style="display:inline-block; font-weight:600;" href="https://xpress.scout-elite.com/account/register?utm_source=scout-elite&utm_medium=website&utm_campaign=homepage&utm_content=pricing-table-starter" data-try-placement="pricing-table-starter">Sign Up Free</a>
                        </td>
                        <td style="text-align:center; background: var(--card-bg); padding:20px 12px;">
                            <a class="btn btn-primary" style="display:inline-block; font-weight:600;" href="https://xpress.scout-elite.com/account/register?plan=solo&utm_source=scout-elite&utm_medium=website&utm_campaign=homepage&utm_content=pricing-table-solo" data-try-placement="pricing-table-solo">Start Solo Trial</a>
                        </td>
                        <td style="text-align:center; background: var(--card-bg); border-radius: 0 0 1.25rem 0; padding:20px 12px;">
                            <a class="btn btn-primary" style="display:inline-block; font-weight:600;" href="https://xpress.scout-elite.com/account/register?plan=pro&utm_source=scout-elite&utm_medium=website&utm_campaign=homepage&utm_content=pricing-table-pro" data-try-placement="pricing-table-pro">Start Pro Trial</a>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div style="text-align:center; margin-top:2.5em;">
            <p style="color: var(--text-secondary); margin-bottom:1em;">Not sure yet? Take a guided tour with no signup required.</p>
            <a href="https://xpress.scout-elite.com/try?utm_source=scout-elite&utm_medium=website&utm_campaign=homepage&utm_content=pricing-footer" target="_blank" rel="noopener" class="btn btn-primary" data-try-placement="pricing-footer">Try Scout Elite Free &rarr;</a>
        </div>
    </div>
</section>

