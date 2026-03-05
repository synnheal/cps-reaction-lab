<div align="center">

# CPS Reaction Lab

**Test your reflexes, clicking speed, and aim precision — all in one app.**

*Testez vos reflexes, votre vitesse de clic et votre precision — tout en une seule app.*

[English](#english) | [Francais](#francais)

</div>

---

## English

### What is CPS Reaction Lab?

CPS Reaction Lab is an interactive benchmarking suite for human reflexes. Measure your **reaction time**, **clicks per second (CPS)**, and **aim accuracy** through dedicated game modes, then track your progress over time with detailed statistics and charts.

### Features

- **Reaction Time Test** — Measure your visual reaction speed in milliseconds
- **CPS Test** — Track your clicks per second over configurable durations
- **Aim Trainer** — Test your mouse precision with target-hitting challenges
- **Live Graphs** — Real-time performance visualization with Recharts
- **Session History** — All results stored locally with IndexedDB (Dexie)
- **Statistics Dashboard** — Track trends and personal bests over time
- **Anti-Cheat Engine** — Detects autoclickers and invalid inputs
- **Dark / Light Mode** — Theme toggle
- **Bilingual UI** — Full English & French interface

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| UI | Tailwind CSS 4 + shadcn/ui + Radix UI |
| State | Zustand |
| Charts | Recharts |
| Database | Dexie (IndexedDB) |
| i18n | next-intl |
| Timing | High-resolution `performance.now()` engine |

### Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Francais

### Qu'est-ce que CPS Reaction Lab ?

CPS Reaction Lab est une suite de benchmarks interactifs pour les reflexes humains. Mesurez votre **temps de reaction**, vos **clics par seconde (CPS)** et votre **precision de visee** a travers des modes de jeu dedies, puis suivez votre progression avec des statistiques detaillees et des graphiques.

### Fonctionnalites

- **Test de Temps de Reaction** — Mesurez votre vitesse de reaction visuelle en millisecondes
- **Test CPS** — Comptez vos clics par seconde sur des durees configurables
- **Entraineur de Visee** — Testez votre precision avec des defis de cibles
- **Graphiques en Direct** — Visualisation des performances en temps reel
- **Historique des Sessions** — Tous les resultats stockes localement avec IndexedDB
- **Tableau de Bord Statistiques** — Suivez vos tendances et records personnels
- **Moteur Anti-Triche** — Detecte les autoclickers et entrees invalides
- **Mode Sombre / Clair** — Bascule de theme
- **Interface Bilingue** — Anglais et francais complets

### Demarrage Rapide

```bash
npm install
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).

---

<div align="center">

**Built with Next.js, TypeScript & Tailwind CSS**

</div>
