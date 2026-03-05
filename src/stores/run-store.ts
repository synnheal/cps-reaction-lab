import { create } from "zustand";
import type { GameMode } from "@/types/sessions";

export type RunPhase = "idle" | "countdown" | "running" | "finished";

interface RunState {
  mode: GameMode | null;
  phase: RunPhase;
  startTime: number;
  elapsed: number; // ms
  score: number; // generic score (clicks for CPS, trial index for reaction, hits for aim)

  // CPS specific
  clickTimestamps: number[];
  cpsSeries: number[];

  // Reaction specific
  currentTrial: number;
  reactionTimes: number[];

  // Aim specific
  hits: number;
  misses: number;
  streak: number;
  bestStreak: number;
  timeToHitSeries: number[];

  // Actions
  setMode: (mode: GameMode) => void;
  setPhase: (phase: RunPhase) => void;
  setStartTime: (t: number) => void;
  setElapsed: (ms: number) => void;
  incrementScore: () => void;
  addClickTimestamp: (t: number) => void;
  addCpsPoint: (cps: number) => void;
  addReactionTime: (ms: number) => void;
  nextTrial: () => void;
  addHit: (tth: number) => void;
  addMiss: () => void;
  reset: () => void;
}

const initialState = {
  mode: null as GameMode | null,
  phase: "idle" as RunPhase,
  startTime: 0,
  elapsed: 0,
  score: 0,
  clickTimestamps: [] as number[],
  cpsSeries: [] as number[],
  currentTrial: 0,
  reactionTimes: [] as number[],
  hits: 0,
  misses: 0,
  streak: 0,
  bestStreak: 0,
  timeToHitSeries: [] as number[],
};

export const useRunStore = create<RunState>()((set) => ({
  ...initialState,

  setMode: (mode) => set({ mode }),
  setPhase: (phase) => set({ phase }),
  setStartTime: (t) => set({ startTime: t }),
  setElapsed: (ms) => set({ elapsed: ms }),
  incrementScore: () => set((s) => ({ score: s.score + 1 })),
  addClickTimestamp: (t) =>
    set((s) => ({ clickTimestamps: [...s.clickTimestamps, t] })),
  addCpsPoint: (cps) => set((s) => ({ cpsSeries: [...s.cpsSeries, cps] })),
  addReactionTime: (ms) =>
    set((s) => ({ reactionTimes: [...s.reactionTimes, ms] })),
  nextTrial: () => set((s) => ({ currentTrial: s.currentTrial + 1 })),
  addHit: (tth) =>
    set((s) => {
      const newStreak = s.streak + 1;
      return {
        hits: s.hits + 1,
        streak: newStreak,
        bestStreak: Math.max(s.bestStreak, newStreak),
        timeToHitSeries: [...s.timeToHitSeries, tth],
      };
    }),
  addMiss: () => set((s) => ({ misses: s.misses + 1, streak: 0 })),
  reset: () => set(initialState),
}));
