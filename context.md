CPS / Reaction Lab — Implementation Plan
Context

Portfolio project: lab de performance souris avec :

CPS test (clicks per second)

temps de réaction (visual cue → click)

aim trainer simple (cliquer des cibles qui apparaissent)
Bonus : graph live + anti-autoclick basique

Stack (cohérent avec tes projets) :

Next.js App Router + React + TypeScript

Tailwind + shadcn/ui

next-intl (EN/FR) + next-themes

State: Zustand

Charts: Recharts (live chart)

Storage offline-first: IndexedDB (Dexie) (sessions, highscores, history)

Project Structure

reaction-lab/
├── src/
│ ├── app/
│ │ ├── [locale]/
│ │ │ ├── layout.tsx # NextIntlClientProvider + ThemeProvider
│ │ │ ├── page.tsx # Home: modes cards + quick start
│ │ │ ├── cps/page.tsx # CPS test
│ │ │ ├── reaction/page.tsx # Reaction time
│ │ │ ├── aim/page.tsx # Aim trainer
│ │ │ └── stats/page.tsx # History + charts
│ │ ├── layout.tsx
│ │ └── globals.css
│ ├── components/
│ │ ├── ui/ # shadcn
│ │ ├── layout/ # Header, ModeTabs, AppShell
│ │ ├── cps/ # CpsArena, Countdown, ClickSurface, CpsResult
│ │ ├── reaction/ # ReactionArena, SignalBox, ReactionResult
│ │ ├── aim/ # AimArena, Target, Hud, AimResult
│ │ ├── charts/ # LiveGraph, HistoryCharts
│ │ └── shared/ # LanguageToggle, ThemeToggle, Toasts, ResetButton
│ ├── stores/
│ │ ├── run-store.ts # current run state (mode, timers, score)
│ │ ├── stats-store.ts # sessions + aggregates
│ │ └── settings-store.ts # difficulty, duration, target size, etc.
│ ├── lib/
│ │ ├── engine/
│ │ │ ├── timing.ts # high-res timing helpers (performance.now)
│ │ │ ├── cps.ts # scoring + smoothing + anti-autoclick signals
│ │ │ ├── reaction.ts # reaction scoring + false start logic
│ │ │ ├── aim.ts # spawn logic + hit/miss + accuracy + ttk
│ │ │ └── anti-cheat.ts # heuristics (basic)
│ │ ├── storage/
│ │ │ ├── db.ts # Dexie schema
│ │ │ ├── sessions.ts # CRUD
│ │ │ └── aggregates.ts # daily/weekly bests
│ │ └── utils/
│ │ ├── clamp.ts
│ │ ├── rng.ts # seeded RNG option (repro)
│ │ └── geometry.ts # circle hit test + bounds
│ ├── hooks/
│ │ ├── usePointerLock.ts # optional
│ │ ├── useRafLoop.ts # live HUD / graph
│ │ ├── useRunTimer.ts
│ │ └── usePersistedSettings.ts
│ └── types/
│ ├── sessions.ts # CpsSession, ReactionSession, AimSession
│ └── settings.ts
├── messages/
│ ├── en.json
│ └── fr.json
├── middleware.ts
└── next.config.ts

Key Architecture Decisions
1) Timing précis

Utilise performance.now() partout (ms haute résolution).

Stocke timestamps et calcule ensuite (évite dépendre du setInterval).

2) Un “Run Engine” par mode

Chaque mode a :

start(), handleClick(), tick(), finish()

Un état minimal dans run-store (pour UI)

Un “result object” final persisté dans Dexie.

3) Live graph

Collecte un flux de points (ex: CPS par 250ms, reaction distribution, aim hits/sec).

Recharts pour afficher en “streaming” (buffer fixe type 60 points).

4) Anti-autoclick basique (heuristique, pas “anti-cheat” sérieux)

Détection de cadence trop régulière (variance inter-click trop faible)

Détection d’inter-clicks impossibles (< 40–60ms répétitifs)

Détection de patterns “machine-like” sur fenêtre glissante (ex: 2–3 secondes)

→ Résultat : tag “suspicious” dans la session + avertissement UI, sans bloquer agressivement.

Implementation Phases
Phase 1 — Foundation

Scaffold Next.js + Tailwind + shadcn/ui + TS

Install deps: zustand, next-intl, next-themes, dexie, recharts, zod, uuid

Setup i18n + theme

AppShell + navigation modes (CPS / Reaction / Aim / Stats)

Dexie schema + session types (3 tables ou 1 table polymorph)

timing.ts helpers (now, duration formatting)

DoD

App navigable, settings persistés, DB ok.

Phase 2 — CPS Test

UI: ClickSurface (plein écran ou card), timer 5s/10s/15s, start on first click

Engine cps.ts:

count clicks

compute CPS = clicks / duration

compute rolling CPS series (ex: every 250ms)

record inter-click intervals

Result view:

CPS final, total clicks, peak CPS (max rolling)

Persist session + show in Stats list

DoD

Test 10s → CPS stable + série live affichable.

Phase 3 — Reaction Time

ReactionArena:

état waiting → ready → go → done

délai aléatoire (ex: 1.5–4s)

reaction.ts:

reactionTime = clickAt - goAt

false start si click avant “go”

multi-trials (ex: 5 essais) → moyenne + médiane + best

Live distribution graph (optionnel simple):

bar chart des 5 essais + moyenne ligne

DoD

5 essais → moyenne/median calculées + gestion faux départ.

Phase 4 — Aim Trainer Simple

AimArena canvas/div:

zone de jeu responsive

spawn d’une cible (circle) à position random safe (pas collée bords)

aim.ts:

hit test (distance <= radius)

metrics: hits, misses, accuracy, time-to-hit (TTH), hits/sec

modes:

Timed (30s/60s)

Targets (30 cibles)

HUD:

timer, hits, accuracy, streak

Persist aim session

DoD

Spawn fluide, hits/misses corrects, export stats ok.

Phase 5 — Bonus: Live Graph (tous modes)

LiveGraph component (Recharts):

ring buffer: 60 points

update via requestAnimationFrame ou interval 250ms

CPS: line chart rolling CPS

Reaction: scatter/line par essais

Aim: hits/sec + accuracy over time (option : rolling)

DoD

Graph se met à jour sans lag, pas de rerender massif.

Phase 6 — Bonus: Anti-autoclick basique

anti-cheat.ts heuristics:

compute interClick intervals array

metrics:

mean, stddev, coefficient of variation

% intervals < threshold (ex 60ms)

repeating pattern score (autocorr simplifiée)

UI:

badge “Suspicious pattern” si score > seuil

explication courte + lien “learn more”

Store:

save suspicious: boolean + signals (cv, minInterval, etc.)

DoD

Un autoclicker “constant” déclenche flag ; un humain normal non.

Phase 7 — Polish

Settings:

CPS duration

Reaction trials + delay range

Aim target size + spawn rate + mode

UX:

sound toggle (beep on “go”, hit sound)

haptics mobile (vibration légère, option)

Responsive + full-screen “arena mode”

Accessibility:

focus states

reduced motion

Verification Checklist

npm run dev → home ok, nav ok, i18n EN/FR, theme toggle

CPS 10s → clicks count ok → CPS = clicks/10

CPS live graph bouge pendant test

Reaction → faux départ détecté → nouveau trial

Reaction 5 trials → moyenne/median/best ok

Aim timed 30s → hits/misses/accuracy ok

Aim targets 30 → finit à 30 hits (ou 30 spawns) correctement

Sessions sauvegardées → visibles dans Stats

Anti-autoclick:

cadence trop régulière → flagged

sessions normales → not flagged

Offline: couper réseau → tout fonctionne

Risques techniques (et parades)

Double events (pointer + mouse) : utiliser pointerdown uniquement et ignorer click

Mobile : touch-action: manipulation pour réduire délai + éviter zoom double tap

Perf graph : ring buffer + throttle à 250ms (pas 60fps)

Random spawn unfair : empêcher spawn trop proche précédente + éviter zones mortes

Anti-cheat faux positifs : heuristique douce + “suspicious” au lieu de “cheat”

“Portfolio narrative” (pitch)

Reaction Lab est une suite offline de tests souris : CPS, temps de réaction, et aim trainer. Elle affiche un graph live pendant les runs et intègre une détection basique de patterns d’autoclick pour enrichir l’analyse.