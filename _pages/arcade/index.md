---
layout: default
title: "Scout Elite Arcade"
description: "Hidden playtest arcade. Hockey games and prototypes."
permalink: /arcade/
sitemap: false
noindex: true
arcade: true
---
{% assign featured = site.data.arcade | where: "status", "featured" %}
{% assign ready = site.data.arcade | where: "status", "ready" %}
{% assign protos = site.data.arcade | where: "status", "prototype" %}
<div class="cab">
  <div class="cab-sign">
    <div class="cab-bulbs" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <h1><span class="cab-sign__brand">Scout Elite</span> <span class="cab-sign__name">Arcade</span></h1>
  </div>

  <h2 class="cab-row">Today's puzzles</h2>
  <div class="cab-featured">
    {% for g in featured %}
    <a class="cab-card cab-card--featured" href="/arcade/{{ g.slug }}/">
      <canvas class="cab-card__art" data-art="{{ g.art | default: g.slug }}" width="700" height="400" aria-hidden="true"></canvas>
      <span class="cab-card__who">{{ g.who }}</span>
      <h3>{{ g.name }}</h3>
      <p>{{ g.desc }}</p>
      <span class="cab-card__cta">{{ g.cta }}</span>
    </a>
    {% endfor %}
  </div>

  <h2 class="cab-row">Ready to play</h2>
  <div class="cab-ready">
    {% for g in ready %}
    <a class="cab-card" href="/arcade/{{ g.slug }}/">
      <canvas class="cab-card__art" data-art="{{ g.art | default: g.slug }}" width="640" height="400" aria-hidden="true"></canvas>
      <span class="cab-card__who">{{ g.who }}</span>
      <h3>{{ g.name }}</h3>
      <p>{{ g.desc }}</p>
    </a>
    {% endfor %}
  </div>

  {% if protos.size > 0 %}
  <h2 class="cab-row">Prototypes</h2>
  <p class="cab-note">Not lit yet. Play one and <a href="https://scout-elite.supahub.com/en" target="_blank" rel="noopener">tell us</a> if it deserves the power.</p>
  <div class="cab-protos">
    {% for g in protos %}
    <a class="cab-card cab-card--proto" href="/arcade/{{ g.slug }}/">
      <canvas class="cab-card__art" data-art="{{ g.art | default: g.slug }}" width="640" height="400" aria-hidden="true"></canvas>
      <span class="cab-card__who">{{ g.who }}</span>
      <h3>{{ g.name }}</h3>
      <p>{{ g.desc }}</p>
    </a>
    {% endfor %}
  </div>
  {% endif %}
</div>

<script src="/scripts/games/arcade.js"></script>
<script src="/scripts/games/kit.js"></script>
<script src="/scripts/games/menu-art.js"></script>
