import React, { useState, useEffect, useRef } from 'react'

// ── CSS injected globally ────────────────────────────────────────────────────
const css = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --ink:     #0d0c0a;
    --parchment: #f5f0e8;
    --cream:   #ede8dc;
    --gold:    #c9a84c;
    --gold2:   #e8c96a;
    --rust:    #8b3a2a;
    --stone:   #3a3530;
    --fog:     #8a8278;
    --dim:     #1a1814;
    --border:  rgba(201,168,76,0.25);
  }

  html { scroll-behavior: smooth; }

  body {
    background: var(--ink);
    color: var(--parchment);
    font-family: 'Crimson Pro', Georgia, serif;
    font-size: 18px;
    line-height: 1.7;
    overflow-x: hidden;
  }

  /* noise texture overlay */
  body::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
    pointer-events: none;
    z-index: 9999;
    opacity: 0.6;
  }

  /* ── NAV ─────────────────────────────────────────────────────────────────── */
  .nav {
    position: fixed;
    top: 0; left: 0; right: 0;
    z-index: 100;
    padding: 0 2rem;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: background 0.4s, border-color 0.4s;
  }
  .nav.scrolled {
    background: rgba(13,12,10,0.92);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border);
  }
  .nav-logo {
    display: flex;
    align-items: center;
    text-decoration: none;
  }
  .nav-logo img {
    height: 28px;
    width: auto;
    filter: invert(1) brightness(1);
    transition: opacity 0.2s;
  }
  .nav-logo img:hover { opacity: 0.8; }
  .nav-links {
    display: flex;
    gap: 2.5rem;
    list-style: none;
  }
  .nav-links a {
    font-family: 'Inter', sans-serif;
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--fog);
    text-decoration: none;
    transition: color 0.2s;
  }
  .nav-links a:hover { color: var(--gold); }

  .nav-burger {
    display: none;
    flex-direction: column;
    gap: 5px;
    cursor: pointer;
    padding: 4px;
    background: none;
    border: none;
  }
  .nav-burger span {
    display: block;
    width: 24px;
    height: 1.5px;
    background: var(--fog);
    transition: all 0.3s;
  }

  .mobile-menu {
    display: none;
    position: fixed;
    top: 64px; left: 0; right: 0;
    background: rgba(13,12,10,0.97);
    backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--border);
    padding: 1.5rem 2rem;
    z-index: 99;
    flex-direction: column;
    gap: 1.5rem;
  }
  .mobile-menu.open { display: flex; }
  .mobile-menu a {
    font-family: 'Inter', sans-serif;
    font-size: 0.85rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--fog);
    text-decoration: none;
    padding: 0.5rem 0;
    border-bottom: 1px solid var(--border);
    transition: color 0.2s;
  }
  .mobile-menu a:hover { color: var(--gold); }

  @media (max-width: 640px) {
    .nav-links { display: none; }
    .nav-burger { display: flex; }
  }

  /* ── HERO ────────────────────────────────────────────────────────────────── */
  .hero {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 6rem 2rem 4rem;
    position: relative;
    overflow: hidden;
  }

  .hero-bg {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(ellipse 80% 60% at 50% 30%, rgba(201,168,76,0.07) 0%, transparent 70%),
      radial-gradient(ellipse 60% 80% at 20% 80%, rgba(139,58,42,0.06) 0%, transparent 60%),
      radial-gradient(ellipse 60% 80% at 80% 80%, rgba(58,53,48,0.3) 0%, transparent 60%);
  }

  /* vignette */
  .hero::after {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse at center, transparent 40%, rgba(13,12,10,0.7) 100%);
    pointer-events: none;
  }

  .hero-content { position: relative; z-index: 1; max-width: 860px; }

  .hero-eyebrow {
    font-family: 'Inter', sans-serif;
    font-size: 0.68rem;
    font-weight: 500;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: var(--gold);
    margin-bottom: 1.5rem;
    opacity: 0;
    animation: fadeUp 0.8s 0.2s forwards;
  }

  .hero-title {
    font-family: 'Cinzel', serif;
    font-size: clamp(2.8rem, 8vw, 6.5rem);
    font-weight: 900;
    line-height: 1.0;
    letter-spacing: 0.04em;
    color: var(--parchment);
    margin-bottom: 0.3em;
    opacity: 0;
    animation: fadeUp 0.9s 0.4s forwards;
  }

  .hero-title span { color: var(--gold); }

  .hero-subtitle {
    font-family: 'Cinzel', serif;
    font-size: clamp(0.85rem, 2vw, 1.1rem);
    font-weight: 400;
    letter-spacing: 0.25em;
    text-transform: uppercase;
    color: var(--fog);
    margin-bottom: 2.5rem;
    opacity: 0;
    animation: fadeUp 0.9s 0.6s forwards;
  }

  .hero-desc {
    font-size: clamp(1rem, 2.2vw, 1.2rem);
    color: var(--cream);
    max-width: 560px;
    margin: 0 auto 3rem;
    font-weight: 300;
    font-style: italic;
    opacity: 0;
    animation: fadeUp 0.9s 0.8s forwards;
  }

  .hero-actions {
    display: flex;
    gap: 1rem;
    justify-content: center;
    flex-wrap: wrap;
    opacity: 0;
    animation: fadeUp 0.9s 1.0s forwards;
  }

  .hero-rule {
    width: 80px;
    height: 1px;
    background: linear-gradient(90deg, transparent, var(--gold), transparent);
    margin: 2rem auto;
    opacity: 0;
    animation: fadeIn 1s 1.2s forwards;
  }

  /* ── BUTTONS ─────────────────────────────────────────────────────────────── */
  .btn {
    font-family: 'Inter', sans-serif;
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    text-decoration: none;
    padding: 0.85rem 2.2rem;
    border-radius: 2px;
    transition: all 0.25s;
    display: inline-block;
    cursor: pointer;
  }
  .btn-primary {
    background: var(--gold);
    color: var(--ink);
    border: 1px solid var(--gold);
  }
  .btn-primary:hover {
    background: var(--gold2);
    border-color: var(--gold2);
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(201,168,76,0.2);
  }
  .btn-outline {
    background: transparent;
    color: var(--parchment);
    border: 1px solid rgba(245,240,232,0.3);
  }
  .btn-outline:hover {
    border-color: var(--gold);
    color: var(--gold);
    transform: translateY(-1px);
  }

  /* ── SECTIONS ────────────────────────────────────────────────────────────── */
  .section {
    padding: 7rem 2rem;
    max-width: 1100px;
    margin: 0 auto;
  }
  .section-full {
    padding: 7rem 2rem;
    position: relative;
  }
  .section-inner {
    max-width: 1100px;
    margin: 0 auto;
  }

  .section-label {
    font-family: 'Inter', sans-serif;
    font-size: 0.65rem;
    font-weight: 500;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: var(--gold);
    margin-bottom: 1rem;
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  .section-label::after {
    content: '';
    flex: 1;
    max-width: 60px;
    height: 1px;
    background: var(--gold);
    opacity: 0.4;
  }

  .section-title {
    font-family: 'Cinzel', serif;
    font-size: clamp(1.8rem, 4vw, 2.8rem);
    font-weight: 700;
    line-height: 1.15;
    color: var(--parchment);
    margin-bottom: 1.5rem;
  }

  /* ── GAME SECTION ────────────────────────────────────────────────────────── */
  .game-section {
    background: linear-gradient(180deg, transparent 0%, rgba(26,24,20,0.8) 40%, rgba(26,24,20,0.8) 60%, transparent 100%);
    border-top: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
  }

  .game-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 5rem;
    align-items: center;
  }

  .game-text p {
    color: var(--cream);
    font-size: 1.1rem;
    margin-bottom: 1.2rem;
    font-weight: 300;
  }

  .game-features {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    margin-top: 2.5rem;
  }

  .feature-item {
    padding: 1rem 1.2rem;
    border: 1px solid var(--border);
    background: rgba(201,168,76,0.03);
    transition: border-color 0.2s, background 0.2s;
  }
  .feature-item:hover {
    border-color: rgba(201,168,76,0.5);
    background: rgba(201,168,76,0.06);
  }
  .feature-icon {
    font-size: 1.1rem;
    margin-bottom: 0.4rem;
  }
  .feature-title {
    font-family: 'Inter', sans-serif;
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--gold);
    margin-bottom: 0.3rem;
  }
  .feature-desc {
    font-size: 0.9rem;
    color: var(--fog);
    line-height: 1.4;
  }

  /* game visual panel */
  .game-visual {
    position: relative;
    aspect-ratio: 3/4;
    max-height: 560px;
  }

  .game-visual-inner {
    width: 100%;
    height: 100%;
    border: 1px solid var(--border);
    background: linear-gradient(135deg, rgba(26,24,20,0.9) 0%, rgba(42,38,32,0.8) 50%, rgba(26,24,20,0.9) 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    position: relative;
    overflow: hidden;
  }

  .game-visual-inner::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      radial-gradient(ellipse at 30% 30%, rgba(201,168,76,0.08) 0%, transparent 60%),
      radial-gradient(ellipse at 70% 70%, rgba(139,58,42,0.06) 0%, transparent 60%);
  }

  .game-crest {
    font-family: 'Cinzel', serif;
    font-size: 4rem;
    color: rgba(201,168,76,0.15);
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    letter-spacing: 0.1em;
    pointer-events: none;
    user-select: none;
  }

  .game-title-card {
    position: relative;
    z-index: 1;
    text-align: center;
    padding: 2rem;
  }
  .game-title-card .gtc-studio {
    font-family: 'Inter', sans-serif;
    font-size: 0.62rem;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: var(--gold);
    margin-bottom: 0.8rem;
  }
  .game-title-card .gtc-title {
    font-family: 'Cinzel', serif;
    font-size: clamp(1.4rem, 3vw, 2rem);
    font-weight: 700;
    color: var(--parchment);
    line-height: 1.2;
    margin-bottom: 0.6rem;
  }
  .game-title-card .gtc-rule {
    width: 40px;
    height: 1px;
    background: var(--gold);
    margin: 0.8rem auto;
    opacity: 0.6;
  }
  .game-title-card .gtc-desc {
    font-size: 0.88rem;
    color: var(--fog);
    font-style: italic;
    line-height: 1.5;
  }

  .game-corner {
    position: absolute;
    width: 20px;
    height: 20px;
    border-color: rgba(201,168,76,0.3);
    border-style: solid;
  }
  .corner-tl { top: 12px; left: 12px; border-width: 1px 0 0 1px; }
  .corner-tr { top: 12px; right: 12px; border-width: 1px 1px 0 0; }
  .corner-bl { bottom: 12px; left: 12px; border-width: 0 0 1px 1px; }
  .corner-br { bottom: 12px; right: 12px; border-width: 0 1px 1px 0; }

  /* ── REGIONS ─────────────────────────────────────────────────────────────── */
  .regions-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.5px;
    background: var(--border);
    border: 1px solid var(--border);
    margin-top: 3rem;
  }

  .region-card {
    background: var(--ink);
    padding: 2.5rem 2rem;
    position: relative;
    overflow: hidden;
    transition: background 0.3s;
  }
  .region-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: var(--gold);
    opacity: 0;
    transition: opacity 0.3s;
  }
  .region-card:hover { background: rgba(26,24,20,0.9); }
  .region-card:hover::before { opacity: 1; }

  .region-num {
    font-family: 'Cinzel', serif;
    font-size: 3.5rem;
    font-weight: 900;
    color: rgba(201,168,76,0.08);
    line-height: 1;
    margin-bottom: 0.5rem;
  }
  .region-name {
    font-family: 'Cinzel', serif;
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--parchment);
    margin-bottom: 0.3rem;
  }
  .region-sub {
    font-family: 'Inter', sans-serif;
    font-size: 0.65rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--gold);
    margin-bottom: 1rem;
    opacity: 0.8;
  }
  .region-desc {
    font-size: 0.92rem;
    color: var(--fog);
    line-height: 1.55;
  }

  /* ── TEAM ────────────────────────────────────────────────────────────────── */
  .team-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
    margin-top: 3rem;
  }

  .team-card {
    border: 1px solid var(--border);
    padding: 2rem 2rem 2rem;
    background: rgba(26,24,20,0.4);
    position: relative;
    transition: border-color 0.25s;
  }
  .team-card:hover { border-color: rgba(201,168,76,0.5); }

  .team-card-founder {
    border-color: rgba(201,168,76,0.35);
    background: rgba(201,168,76,0.03);
  }

  .team-avatar {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: linear-gradient(135deg, rgba(201,168,76,0.2), rgba(201,168,76,0.05));
    border: 1px solid rgba(201,168,76,0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Cinzel', serif;
    font-size: 1.3rem;
    color: var(--gold);
    margin-bottom: 1rem;
    flex-shrink: 0;
  }

  .team-name {
    font-family: 'Cinzel', serif;
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--parchment);
    margin-bottom: 0.2rem;
  }

  .team-role {
    font-family: 'Inter', sans-serif;
    font-size: 0.65rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--gold);
    margin-bottom: 0.8rem;
  }

  .team-desc {
    font-size: 0.92rem;
    color: var(--fog);
    line-height: 1.55;
  }

  /* rotating role card */
  .team-card-wanderer {
    border-style: dashed;
    border-color: rgba(201,168,76,0.2);
    background: transparent;
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 180px;
  }

  .wanderer-label {
    font-family: 'Inter', sans-serif;
    font-size: 0.65rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--fog);
    margin-bottom: 0.8rem;
  }

  .wanderer-text {
    font-family: 'Cinzel', serif;
    font-size: 1.15rem;
    color: var(--parchment);
    line-height: 1.3;
  }

  .wanderer-role {
    display: inline-block;
    color: var(--gold);
    transition: opacity 0.3s, transform 0.3s;
    min-width: 200px;
  }

  .wanderer-role.fade-out {
    opacity: 0;
    transform: translateY(6px);
  }

  .wanderer-role.fade-in {
    opacity: 1;
    transform: translateY(0);
  }

  .wanderer-sub {
    font-size: 0.88rem;
    color: var(--fog);
    margin-top: 0.8rem;
    font-style: italic;
    font-family: 'Crimson Pro', serif;
  }

  .wanderer-cta {
    margin-top: 1.5rem;
  }

  /* ── STUDIO SECTION ──────────────────────────────────────────────────────── */
  .studio-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1px;
    background: var(--border);
    border: 1px solid var(--border);
    margin-top: 3rem;
  }

  .studio-stat {
    background: var(--ink);
    padding: 2.5rem 2rem;
    text-align: center;
    transition: background 0.25s;
  }
  .studio-stat:hover { background: rgba(26,24,20,0.7); }

  .stat-num {
    font-family: 'Cinzel', serif;
    font-size: 2.5rem;
    font-weight: 700;
    color: var(--gold);
    line-height: 1;
    margin-bottom: 0.4rem;
  }
  .stat-label {
    font-family: 'Inter', sans-serif;
    font-size: 0.65rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--fog);
  }

  .studio-about {
    display: grid;
    grid-template-columns: 1fr 1.2fr;
    gap: 4rem;
    margin-top: 4rem;
    align-items: start;
  }

  .studio-about p {
    color: var(--cream);
    font-size: 1.05rem;
    margin-bottom: 1rem;
    font-weight: 300;
  }

  .studio-tools {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.8rem;
  }

  .tool-item {
    padding: 0.8rem 1rem;
    border: 1px solid var(--border);
    display: flex;
    align-items: center;
    gap: 0.7rem;
    transition: border-color 0.2s;
  }
  .tool-item:hover { border-color: rgba(201,168,76,0.4); }
  .tool-icon { font-size: 1rem; flex-shrink: 0; }
  .tool-info {}
  .tool-name {
    font-family: 'Inter', sans-serif;
    font-size: 0.7rem;
    font-weight: 500;
    color: var(--parchment);
    letter-spacing: 0.05em;
  }
  .tool-desc {
    font-size: 0.78rem;
    color: var(--fog);
  }

  /* ── JOIN ────────────────────────────────────────────────────────────────── */
  .join-section {
    background: linear-gradient(180deg, transparent 0%, rgba(201,168,76,0.04) 50%, transparent 100%);
    border-top: 1px solid var(--border);
    text-align: center;
  }

  .join-section .section-title { margin-bottom: 1rem; }

  .join-desc {
    font-size: 1.1rem;
    color: var(--fog);
    max-width: 520px;
    margin: 0 auto 3rem;
    font-style: italic;
  }

  .roles-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    justify-content: center;
    margin-bottom: 3rem;
  }

  .role-chip {
    font-family: 'Inter', sans-serif;
    font-size: 0.68rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 0.5rem 1.2rem;
    border: 1px solid var(--border);
    color: var(--fog);
    transition: all 0.2s;
  }
  .role-chip:hover {
    border-color: var(--gold);
    color: var(--gold);
    background: rgba(201,168,76,0.05);
  }

  .join-actions {
    display: flex;
    gap: 1rem;
    justify-content: center;
    flex-wrap: wrap;
  }

  /* ── FOOTER ──────────────────────────────────────────────────────────────── */
  footer {
    border-top: 1px solid var(--border);
    padding: 3rem 2rem;
    max-width: 1100px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1.5rem;
  }

  .footer-brand {
    font-family: 'Cinzel', serif;
    font-size: 0.9rem;
    font-weight: 700;
    letter-spacing: 0.15em;
    color: var(--gold);
  }

  .footer-copy {
    font-family: 'Inter', sans-serif;
    font-size: 0.68rem;
    color: var(--fog);
    letter-spacing: 0.05em;
  }

  .socials {
    display: flex;
    gap: 1.5rem;
    align-items: center;
  }

  .social-link {
    font-family: 'Inter', sans-serif;
    font-size: 0.68rem;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--fog);
    text-decoration: none;
    transition: color 0.2s;
  }
  .social-link:hover { color: var(--gold); }

  /* ── ANIMATIONS ──────────────────────────────────────────────────────────── */
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  .reveal {
    opacity: 0;
    transform: translateY(24px);
    transition: opacity 0.7s ease, transform 0.7s ease;
  }
  .reveal.visible {
    opacity: 1;
    transform: translateY(0);
  }

  /* ── RESPONSIVE ──────────────────────────────────────────────────────────── */
  @media (max-width: 900px) {
    .game-grid { grid-template-columns: 1fr; }
    .game-visual { display: none; }
    .regions-grid { grid-template-columns: 1fr 1fr; }
    .team-grid { grid-template-columns: 1fr; }
    .studio-about { grid-template-columns: 1fr; gap: 2rem; }
    .studio-grid { grid-template-columns: 1fr 1fr; }
    .game-features { grid-template-columns: 1fr; }
  }

  @media (max-width: 560px) {
    .regions-grid { grid-template-columns: 1fr; }
    .studio-grid { grid-template-columns: 1fr 1fr; }
    .studio-tools { grid-template-columns: 1fr; }
    .section, .section-full { padding: 4rem 1.2rem; }
    footer { flex-direction: column; align-items: flex-start; }
  }
`

// ── Inject CSS ───────────────────────────────────────────────────────────────
if (typeof document !== 'undefined') {
  const style = document.createElement('style')
  style.textContent = css
  document.head.appendChild(style)
}

// ── Scroll reveal hook ───────────────────────────────────────────────────────
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          setTimeout(() => e.target.classList.add('visible'), i * 80)
          io.unobserve(e.target)
        }
      })
    }, { threshold: 0.12 })
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])
}

// ── Rotating role component ──────────────────────────────────────────────────
const ROLES = [
  'UE5 Blueprint Developer',
  'UE5 AI / NPC Developer',
  '3D Environment Artist',
  '3D Character Artist',
  'Game Designer & Writer',
  'Composer & Audio Designer',
]

function RotatingRole() {
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState('fade-in')

  useEffect(() => {
    const timer = setInterval(() => {
      setPhase('fade-out')
      setTimeout(() => {
        setIndex(i => (i + 1) % ROLES.length)
        setPhase('fade-in')
      }, 320)
    }, 2000)
    return () => clearInterval(timer)
  }, [])

  return (
    <span className={`wanderer-role ${phase}`}>
      {ROLES[index]}
    </span>
  )
}

// ── Nav ──────────────────────────────────────────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = [
    { label: 'The Game', href: '#game' },
    { label: 'Studio', href: '#studio' },
    { label: 'Team', href: '#team' },
    { label: 'Join Us', href: '#join' },
  ]

  return (
    <>
      <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <a className="nav-logo" href="#">
          <img src="/gmgg-logo.png" alt="GMGG Studio" />
        </a>
        <ul className="nav-links">
          {links.map(l => (
            <li key={l.label}>
              <a href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
            </li>
          ))}
        </ul>
        <button className="nav-burger" onClick={() => setOpen(o => !o)} aria-label="Menu">
          <span /><span /><span />
        </button>
      </nav>
      <div className={`mobile-menu ${open ? 'open' : ''}`}>
        {links.map(l => (
          <a key={l.label} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
        ))}
      </div>
    </>
  )
}

// ── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="hero">
      <div className="hero-bg" />
      <div className="hero-content">
        <p className="hero-eyebrow">GMGG Studio presents</p>
        <h1 className="hero-title">
          Of Mud<br />&amp; <span>Crown</span>
        </h1>
        <p className="hero-subtitle">A 15th Century Open World RPG</p>
        <p className="hero-desc">
          From peasant to king. Across a fractured kingdom. Without magic — only steel, will, and wit.
        </p>
        <div className="hero-actions">
          <a href="#game" className="btn btn-primary">Discover the Game</a>
          <a href="#join" className="btn btn-outline">Join the Team</a>
        </div>
        <div className="hero-rule" />
      </div>
    </section>
  )
}

// ── Game Section ─────────────────────────────────────────────────────────────
function GameSection() {
  return (
    <section className="section-full game-section" id="game">
      <div className="section-inner">
        <div className="game-grid">
          <div className="game-text">
            <p className="section-label reveal">The Game</p>
            <h2 className="section-title reveal">A Kingdom Stolen.<br />A Crown Reclaimed.</h2>
            <p className="reveal" style={{color:'var(--cream)', fontSize:'1.1rem', marginBottom:'1.2rem', fontWeight:300}}>
              You are King Alexander. Your brother took everything — your throne, your name, your life.
              Left for dead, dressed as a peasant, you wake in a kingdom that no longer believes you exist.
            </p>
            <p className="reveal" style={{color:'var(--cream)', fontSize:'1.1rem', marginBottom:'1.2rem', fontWeight:300}}>
              Of Mud and Crown is a first-person open world action RPG for PC, inspired by Kingdom Come: Deliverance.
              No magic. No fantasy. Pure historical realism set in 15th century Central Europe.
            </p>
            <div className="game-features">
              {[
                { icon: '⚔️', title: 'Melee Combat', desc: 'Directional blocking, stamina management, skill-based fighting' },
                { icon: '🔨', title: 'Blacksmithing', desc: 'Forge and upgrade your own weapons and armour' },
                { icon: '🧪', title: 'Alchemy', desc: 'Brew potions, poisons, and remedies from gathered herbs' },
                { icon: '🗺️', title: 'Open World', desc: 'Two large regions with NPCs, quests, and living economies' },
                { icon: '👥', title: 'NPC Systems', desc: 'Full daily schedules, reputation, faction dynamics' },
                { icon: '🐎', title: 'Horse Riding', desc: 'Travel and combat on horseback across the open world' },
              ].map(f => (
                <div key={f.title} className="feature-item reveal">
                  <div className="feature-icon">{f.icon}</div>
                  <div className="feature-title">{f.title}</div>
                  <div className="feature-desc">{f.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="game-visual reveal">
            <div className="game-visual-inner">
              <div className="game-crest">✦</div>
              <div className="game-corner corner-tl" />
              <div className="game-corner corner-tr" />
              <div className="game-corner corner-bl" />
              <div className="game-corner corner-br" />
              <div className="game-title-card">
                <div className="gtc-studio">GMGG Studio</div>
                <div className="gtc-title">Of Mud<br />and Crown</div>
                <div className="gtc-rule" />
                <div className="gtc-desc">
                  "No one in the kingdom believes<br />he is the king."
                </div>
                <div style={{marginTop:'1.5rem', display:'flex', flexDirection:'column', gap:'0.5rem', alignItems:'center'}}>
                  {[['Engine','Unreal Engine 5'],['Platform','PC — Steam'],['Release','Q4 2030']].map(([k,v]) => (
                    <div key={k} style={{display:'flex', gap:'0.8rem', alignItems:'center'}}>
                      <span style={{fontFamily:"'Inter', sans-serif", fontSize:'0.6rem', letterSpacing:'0.15em', textTransform:'uppercase', color:'var(--fog)'}}>{k}</span>
                      <span style={{width:'20px', height:'1px', background:'var(--border)', display:'inline-block'}} />
                      <span style={{fontFamily:"'Inter', sans-serif", fontSize:'0.7rem', color:'var(--parchment)'}}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{marginTop:'5rem'}}>
          <p className="section-label reveal">The World</p>
          <h3 className="reveal" style={{fontFamily:"'Cinzel', serif", fontSize:'1.4rem', color:'var(--parchment)', marginBottom:'0.5rem'}}>Three Regions. One Mission.</h3>
        </div>

        <div className="regions-grid">
          {[
            { num: 'I', name: 'Central Bohemia', sub: 'The Homeland', desc: 'Rolling hills, river valleys, and villages that once answered to your name. Act I. The beginning of the climb.' },
            { num: 'II', name: 'Prague', sub: 'The Great City', desc: 'Political intrigue, merchant guilds, and noble houses. The city that holds the power to legitimize — or destroy — your claim.' },
            { num: 'III', name: 'Saxony', sub: 'The Frontier', desc: 'German-speaking border territory. Mercenaries, mines, and military alliances. The road back to your throne runs through here.' },
          ].map((r, i) => (
            <div key={r.name} className="region-card reveal" style={{transitionDelay:`${i * 80}ms`}}>
              <div className="region-num">{r.num}</div>
              <div className="region-name">{r.name}</div>
              <div className="region-sub">{r.sub}</div>
              <div className="region-desc">{r.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ── Studio Section ────────────────────────────────────────────────────────────
function StudioSection() {
  return (
    <section className="section" id="studio">
      <p className="section-label reveal">The Studio</p>
      <h2 className="section-title reveal">GMGG Studio</h2>

      <div className="studio-grid">
        {[
          { num: '2026', label: 'Founded' },
          { num: 'UE5', label: 'Engine' },
          { num: '45+', label: 'Planned quests' },
          { num: '3', label: 'Regions' },
          { num: 'Steam', label: 'Platform' },
          { num: 'Q4 2030', label: 'Target release' },
        ].map((s, i) => (
          <div key={s.label} className="studio-stat reveal" style={{transitionDelay:`${i*60}ms`}}>
            <div className="stat-num">{s.num}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="studio-about">
        <div>
          <p className="reveal">
            GMGG — Gamers Make Good Games — is an independent game studio built around one belief:
            that small, passionate teams can make extraordinary things.
          </p>
          <p className="reveal">
            We operate as a distributed studio. No fixed office. No corporate structure.
            A founder-led core team working alongside contributors from around the world,
            all moving toward a single goal.
          </p>
          <p className="reveal">
            Of Mud and Crown is our debut title — and we are building it the right way:
            fully documented, transparently structured, and without cutting corners.
          </p>
          <div className="reveal" style={{marginTop:'2rem', display:'flex', gap:'1rem', flexWrap:'wrap'}}>
            <a href="https://youtube.com/@gmgg.studio" target="_blank" rel="noopener noreferrer" className="social-link btn btn-outline" style={{fontSize:'0.68rem', padding:'0.7rem 1.4rem'}}>YouTube</a>
            <a href="https://x.com/gmgg.studio" target="_blank" rel="noopener noreferrer" className="social-link btn btn-outline" style={{fontSize:'0.68rem', padding:'0.7rem 1.4rem'}}>X / Twitter</a>
            <a href="https://instagram.com/gmgg.studio" target="_blank" rel="noopener noreferrer" className="social-link btn btn-outline" style={{fontSize:'0.68rem', padding:'0.7rem 1.4rem'}}>Instagram</a>
          </div>
        </div>
        <div>
          <p className="reveal" style={{fontFamily:"'Inter', sans-serif", fontSize:'0.65rem', letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--gold)', marginBottom:'1rem'}}>Studio Stack</p>
          <div className="studio-tools">
            {[
              { icon: '🎮', name: 'Unreal Engine 5', desc: 'Game engine' },
              { icon: '📋', name: 'ClickUp', desc: 'Project management' },
              { icon: '💬', name: 'Discord', desc: 'Team communications' },
              { icon: '🐙', name: 'GitHub', desc: 'Version control' },
              { icon: '🎨', name: 'Quixel Megascans', desc: 'Environment assets' },
              { icon: '📄', name: 'Fab.com', desc: 'Asset marketplace' },
            ].map((t, i) => (
              <div key={t.name} className="tool-item reveal" style={{transitionDelay:`${i*50}ms`}}>
                <span className="tool-icon">{t.icon}</span>
                <div className="tool-info">
                  <div className="tool-name">{t.name}</div>
                  <div className="tool-desc">{t.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// ── Team Section ──────────────────────────────────────────────────────────────
function TeamSection() {
  return (
    <section className="section-full" id="team" style={{borderTop:'1px solid var(--border)'}}>
      <div className="section-inner">
        <p className="section-label reveal">The Team</p>
        <h2 className="section-title reveal">Built by believers.</h2>

        <div className="team-grid">
          {/* Founder */}
          <div className="team-card team-card-founder reveal">
            <div className="team-avatar">G</div>
            <div className="team-name">[Your Name]</div>
            <div className="team-role">Founder · CEO · Lead Developer</div>
            <div className="team-desc">
              Building Of Mud and Crown from the ground up.
              Lead developer, creative director, and studio founder.
              Two published novels. Learning UE5. Not stopping.
            </div>
          </div>

          {/* Wanderer card */}
          <div className="team-card team-card-wanderer reveal">
            <div className="wanderer-label">Joining the team</div>
            <div className="wanderer-text">
              A wandering<br />
              <RotatingRole />
            </div>
            <div className="wanderer-sub">
              We are assembling our core team now. Rev share. Remote. Real project.
            </div>
            <div className="wanderer-cta">
              <a href="#join" className="btn btn-outline" style={{fontSize:'0.68rem', padding:'0.6rem 1.4rem'}}>See Open Roles</a>
            </div>
          </div>

          {/* Voice Actors */}
          <div className="team-card reveal" style={{gridColumn:'1/-1'}}>
            <div style={{display:'flex', alignItems:'center', gap:'1rem', marginBottom:'1.2rem'}}>
              <div className="team-avatar" style={{background:'rgba(139,58,42,0.15)', borderColor:'rgba(139,58,42,0.3)', color:'var(--rust)'}}>🎙</div>
              <div>
                <div className="team-name">Voice Cast</div>
                <div className="team-role">Voice Actors</div>
              </div>
            </div>
            <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px, 1fr))', gap:'1rem'}}>
              {[
                { label: 'Character Voice', desc: 'Male — deep, commanding', note: 'Nordic warmth' },
                { label: 'Character Voice', desc: 'Male — natural, grounded', note: 'Everyman narrator' },
                { label: 'Character Voice', desc: 'Female — expressive', note: 'Key NPC roles' },
              ].map((v, i) => (
                <div key={i} style={{padding:'1rem', border:'1px solid var(--border)', background:'rgba(26,24,20,0.4)'}}>
                  <div style={{fontFamily:"'Inter', sans-serif", fontSize:'0.62rem', letterSpacing:'0.15em', textTransform:'uppercase', color:'var(--gold)', marginBottom:'0.3rem'}}>{v.label}</div>
                  <div style={{fontSize:'0.92rem', color:'var(--parchment)', marginBottom:'0.2rem'}}>{v.desc}</div>
                  <div style={{fontSize:'0.8rem', color:'var(--fog)', fontStyle:'italic'}}>{v.note}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── Join Section ──────────────────────────────────────────────────────────────
function JoinSection() {
  return (
    <section className="section-full join-section" id="join">
      <div className="section-inner" style={{textAlign:'center'}}>
        <p className="section-label reveal" style={{justifyContent:'center'}}>Open Roles</p>
        <h2 className="section-title reveal">Come build with us.</h2>
        <p className="reveal" style={{fontSize:'1.1rem', color:'var(--fog)', maxWidth:'520px', margin:'0 auto 3rem', fontStyle:'italic'}}>
          Revenue share. Remote. Fully documented project. Real studio. Not just an idea.
        </p>

        <div className="roles-list">
          {[
            'UE5 Blueprint Developer',
            'UE5 NPC & AI Developer',
            '3D Environment Artist',
            '3D Character Artist',
            'Game Designer & Writer',
          ].map(r => (
            <span key={r} className="role-chip reveal">{r}</span>
          ))}
        </div>

        <div className="reveal" style={{maxWidth:'480px', margin:'0 auto 2.5rem', padding:'1.5rem 2rem', border:'1px solid var(--border)', background:'rgba(201,168,76,0.03)'}}>
          <p style={{fontFamily:"'Inter', sans-serif", fontSize:'0.65rem', letterSpacing:'0.2em', textTransform:'uppercase', color:'var(--gold)', marginBottom:'0.8rem'}}>Revenue Share Model</p>
          <p style={{fontSize:'0.95rem', color:'var(--fog)', lineHeight:1.6}}>
            Every core team member receives a percentage of net Steam revenue. Transparent, documented, and signed before a single hour of work begins.
          </p>
        </div>

        <div className="join-actions reveal">
          <a href="https://reddit.com/r/INAT" target="_blank" rel="noopener noreferrer" className="btn btn-primary">Apply on Reddit</a>
          <a href="https://discord.gg/gmgg" target="_blank" rel="noopener noreferrer" className="btn btn-outline">Join our Discord</a>
        </div>
      </div>
    </section>
  )
}

// ── Footer ────────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer>
      <img src="/gmgg-logo.png" alt="GMGG" style={{height:'22px', filter:'invert(1)', opacity:0.8}} />
      <div className="socials">
        {[
          ['YT', 'https://youtube.com/@gmgg.studio'],
          ['X', 'https://x.com/gmgg.studio'],
          ['IG', 'https://instagram.com/gmgg.studio'],
        ].map(([l, h]) => (
          <a key={l} href={h} target="_blank" rel="noopener noreferrer" className="social-link">{l}</a>
        ))}
      </div>
      <div className="footer-copy">
        © 2026 GMGG Studio · Of Mud and Crown
      </div>
    </footer>
  )
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  useReveal()
  return (
    <>
      <Nav />
      <Hero />
      <GameSection />
      <StudioSection />
      <TeamSection />
      <JoinSection />
      <Footer />
    </>
  )
}
