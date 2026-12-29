---
description: "Free hockey game tracker for iOS and Android. Track games live, even with no signal, then open your Scout Elite video reviews, practice plans and playbooks at the rink."
layout: default
title: Scout Elite Live Mobile App
permalink: /scout-elite-live/
last_modified_at: 2026-12-24
---

<!-- Hero -->
<section class="hero" style="background: var(--primary-bg);">
    <div class="container">
        <div class="hero-content">
            <h1 class="hero-title">Scout Elite Live</h1>
            <p class="hero-subtitle">Track every shift and every shot from the bench or the stands, even with no signal. Then open your video reviews, practice plans and playbooks right at the rink.</p>
            <div class="hero-cta">
                <div style="display:flex; flex-direction:row; gap:18px; align-items:center; width:100%; max-width:480px; margin:0 auto;">
                    <a href="{% include store-link.html store="play" campaign="app-page" %}" target="_blank" rel="noopener" style="flex:1;">
                        <img src="/img/google-play-badge.png" alt="Get it on Google Play" style="width:100%; max-width:220px; height:auto; display:block;" />
                    </a>
                    <a href="{% include store-link.html store="apple" campaign="app-page" %}" target="_blank" rel="noopener" style="flex:1;">
                        <img src="/img/app-store-badge-sm.png" alt="Download on the App Store" style="width:100%; max-width:220px; height:auto; display:block;" />
                    </a>
                </div>
                <div style="margin-top: 1.25rem; text-align:center; width:100%;">
                    <span style="display:inline-block; background:var(--card-bg); color:#fff; font-weight:600; border-radius:20px; padding:6px 18px; font-size:1rem; letter-spacing:0.5px;cursor: default">Free. No account needed to track.</span>
                </div>
            </div>
        </div>
        <div class="hero-visual">
            <img src="/img/live/hero.png" alt="Scout Elite Live on two phones: shot and goal charts, and the game report by period" class="hero-image" style="max-width: 500px; width: 100%;" />
        </div>
    </div>
</section>

<!-- Key Features -->
<section class="features" style="background: var(--secondary-bg);">
    <div class="container">
        <div class="section-header">
            <h2 class="section-title">Your Game Day, in One App</h2>
            <p class="section-subtitle">A fast tracker for the game, and everything from your Scout Elite account in your pocket for the rest of the week.</p>
        </div>
        <div class="features-grid">
            <div class="feature-card">
                <h3 class="feature-title">Track the Game Live</h3>
                <p class="feature-description">Log a goal in three taps: scorer, assists and who was on the ice. Shots, scoring chances, faceoffs, penalties and turnovers for both teams, with big buttons made for cold hands.</p>
            </div>
            <div class="feature-card">
                <h3 class="feature-title">No Signal? Keep Tracking.</h3>
                <p class="feature-description">Everything saves on your phone, so nothing waits on the rink's Wi-Fi. No account needed to track; sign in with a free account and your games back up when you're online again.</p>
            </div>
            <div class="feature-card">
                <h3 class="feature-title">See the Game in Numbers</h3>
                <p class="feature-description">A game report by period, a scoring report with everyone on the ice for each goal, and player stats for both teams before the ice is cleaned.</p>
            </div>
            <div class="feature-card">
                <h3 class="feature-title">Re-watch Every Goal</h3>
                <p class="feature-description">Open your video reviews and clip playlists on your phone. Tap the full-screen button to watch sideways.</p>
            </div>
            <div class="feature-card">
                <h3 class="feature-title">Plans and Playbooks at the Rink</h3>
                <p class="feature-description">Practice plans with drill diagrams and times, and playbooks with your systems, ready between shifts. Drills, scouting reports and game reports are there too.</p>
            </div>
            <div class="feature-card">
                <h3 class="feature-title">Your Whole Staff on the Same Page</h3>
                <p class="feature-description">Accept team invitations, see everything your coaches share with you, and get a notification when something new arrives. Tracked games feed clips and AI game reports on the web.</p>
            </div>
        </div>
    </div>
</section>

<!-- Scout Elite Live 2.1 (switch: _data/live_app.yml) -->
<section class="features" id="live-2-1" style="background: var(--primary-bg);">
    <div class="container">
        <div class="section-header">
            <h2 class="section-title">{% if site.data.live_app.v21_released %}New in 2.1{% else %}Coming in 2.1{% endif %}</h2>
            <p class="section-subtitle">{% if site.data.live_app.v21_released %}Your game written up, your clips attached, and your players' names on every tile.{% else %}Version 2.1 is finished and in review with Apple and Google. Download the app today and these arrive as a free update.{% endif %}</p>
        </div>
        <div class="live-new">
            <div class="live-new__shots">
                <img src="/img/live/2.1/03-recap.jpg" width="660" height="1434" alt="An AI recap of a finished game in Scout Elite Live, with the scorers named" loading="lazy" />
                <img src="/img/live/2.1/06-upload.jpg" width="660" height="1434" alt="Clips from a phone attached to a tracked game in Scout Elite Live" loading="lazy" />
            </div>
            <div class="live-new__list">
                <div class="feature-card">
                    <h3 class="feature-title">Your Game, Written Up</h3>
                    <p class="feature-description">End the game and get a short AI recap: who scored, how the lead changed and how it finished. It's free with a free Scout Elite account.</p>
                </div>
                <div class="feature-card">
                    <h3 class="feature-title">Clips from Your Phone</h3>
                    <p class="feature-description">Pick the videos you shot from the stands and attach them to the game. Uploading needs a Solo or Pro plan.</p>
                </div>
                <div class="feature-card">
                    <h3 class="feature-title">Names, Not Just Numbers</h3>
                    <p class="feature-description">Add names to your roster and the number tiles show initials, so you tap the right player. The recap uses the names too.</p>
                </div>
                <div class="feature-card">
                    <h3 class="feature-title">Send Anyone the Game</h3>
                    <p class="feature-description">Share a game with a link. Up to 40 people can open it, each with a free account, and you can turn it off any time.</p>
                </div>
            </div>
        </div>
        <p class="live-new__plans">Tracking, stats and recaps are free. Uploading video needs Solo or Pro, and sharing with a team needs Pro. {% if site.data.live_app.v21_released %}You can get either plan in the app.{% else %}With 2.1 you can get either plan in the app.{% endif %} Full-game video uploads from a computer at scout-elite.com.</p>
    </div>
</section>

<style>
.live-new { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--space-8); align-items: center; }
.live-new__shots { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.live-new__shots img { width: 100%; height: auto; display: block; border-radius: var(--radius-lg); }
.live-new__list { display: grid; gap: 16px; }
.live-new__list .feature-card { padding: 1.25rem 1.5rem; }
.live-new__plans { max-width: 760px; margin: 2rem auto 0; text-align: center; color: var(--text-secondary); }
@media (max-width: 800px) { .live-new { grid-template-columns: minmax(0, 1fr); } }
</style>

<!-- Screenshots Carousel -->
<section style="background: var(--secondary-bg); padding: var(--space-20) 0;">
    <div class="container">
        <div class="section-header">
            <h2 class="section-title">In-App Screenshots</h2>
            <p class="section-subtitle">A quick look at Scout Elite Live.</p>
        </div>
        <div style="position:relative;">
            <button class="glider-prev" aria-label="Previous" style="position:absolute; left:0; top:50%; transform:translateY(-50%); z-index:2; background:var(--secondary-bg); color:var(--text-primary); border:none; font-size:2rem; border-radius:50%; width:40px; height:40px; cursor:pointer;">‹</button>
            <div class="glider" style="margin:0 48px;">
                {% if site.data.live_app.v21_released %}
                <div class="glider-slide"><img src="/img/live/2.1/01-track.jpg" alt="Track every shift. Every shot." loading="lazy" /></div>
                <div class="glider-slide"><img src="/img/live/2.1/02-goal.jpg" alt="Log a goal in three taps" loading="lazy" /></div>
                <div class="glider-slide"><img src="/img/live/2.1/03-recap.jpg" alt="Your game, written up" loading="lazy" /></div>
                <div class="glider-slide"><img src="/img/live/2.1/04-offline.jpg" alt="No signal? Keep tracking." loading="lazy" /></div>
                <div class="glider-slide"><img src="/img/live/2.1/05-stats.jpg" alt="See the game in numbers" loading="lazy" /></div>
                <div class="glider-slide"><img src="/img/live/2.1/06-upload.jpg" alt="Add your clips to the game" loading="lazy" /></div>
                <div class="glider-slide"><img src="/img/live/2.1/07-video.jpg" alt="Re-watch every goal" loading="lazy" /></div>
                <div class="glider-slide"><img src="/img/live/2.1/08-plans.jpg" alt="Your plans, ready at the rink" loading="lazy" /></div>
                {% else %}
                <div class="glider-slide"><img src="/img/live/01-track.jpg" alt="Track every shift. Every shot." loading="lazy" /></div>
                <div class="glider-slide"><img src="/img/live/02-goal.jpg" alt="Log a goal in three taps" loading="lazy" /></div>
                <div class="glider-slide"><img src="/img/live/03-offline.jpg" alt="No signal? Keep tracking." loading="lazy" /></div>
                <div class="glider-slide"><img src="/img/live/04-stats.jpg" alt="See the game in numbers" loading="lazy" /></div>
                <div class="glider-slide"><img src="/img/live/05-video.jpg" alt="Re-watch every goal" loading="lazy" /></div>
                <div class="glider-slide"><img src="/img/live/06-playbook.jpg" alt="Your playbook, on the bench" loading="lazy" /></div>
                <div class="glider-slide"><img src="/img/live/07-plans.jpg" alt="Practice plans ready at the rink" loading="lazy" /></div>
                <div class="glider-slide"><img src="/img/live/08-staff.jpg" alt="Your whole staff on the same page" loading="lazy" /></div>
                {% endif %}
            </div>
            <button class="glider-next" aria-label="Next" style="position:absolute; right:0; top:50%; transform:translateY(-50%); z-index:2; background:var(--secondary-bg); color:var(--text-primary); border:none; font-size:2rem; border-radius:50%; width:40px; height:40px; cursor:pointer;">›</button>
            <div class="glider-dots" style="text-align:center; margin-top:1.5rem;"></div>
        </div>
        <!-- App Store Badges Below Carousel -->
        <div style="display:flex; flex-direction:row; gap:18px; align-items:center; width:100%; max-width:480px; margin:2rem auto 0 auto; justify-content:center;">
            <a href="{% include store-link.html store="play" campaign="app-page" %}" target="_blank" rel="noopener" style="flex:1;">
                <img src="/img/google-play-badge.png" alt="Get it on Google Play" style="width:100%; max-width:220px; height:auto; display:block;" />
            </a>
            <a href="{% include store-link.html store="apple" campaign="app-page" %}" target="_blank" rel="noopener" style="flex:1;">
                <img src="/img/app-store-badge-sm.png" alt="Download on the App Store" style="width:100%; max-width:220px; height:auto; display:block;" />
            </a>
        </div>
    </div>
</section>

<section style="background: var(--primary-bg); padding: var(--space-12) 0;">
    <div class="container" style="text-align:center;">
        <h2 style="margin-bottom:1rem;">Want to Learn More?</h2>
        <p style="margin-bottom:1.5rem; color:var(--text-secondary);">See the full Scout Elite platform, read step-by-step guides, or explore the blog.</p>
        <div style="display:flex; flex-wrap:wrap; gap:1rem; justify-content:center;">
            <a href="/how-it-works/" class="btn btn-primary">How It Works</a>
            <a href="/help/scout-elite-live-overview/" class="btn btn-secondary">Help: Using Scout Elite Live</a>
            <a href="/blog/" class="btn btn-secondary">Blog &amp; Tutorials</a>
        </div>
    </div>
</section>

<script src="/scripts/glider.min.js"></script>
<script>
document.addEventListener('DOMContentLoaded', function() {
    // Glider.js carousel
    if (window.Glider) {
        new Glider(document.querySelector('.glider'), {
            slidesToShow: 1,
            slidesToScroll: 1,
            draggable: true,
            dots: '.glider-dots',
            arrows: {
                prev: '.glider-prev',
                next: '.glider-next'
            },
            responsive: [
                {
                    breakpoint: 600,
                    settings: {
                        slidesToShow: 2,
                        slidesToScroll: 1
                    }
                },
                {
                    breakpoint: 900,
                    settings: {
                        slidesToShow: 3,
                        slidesToScroll: 1
                    }
                }
            ]
        });
    }
});
</script>
