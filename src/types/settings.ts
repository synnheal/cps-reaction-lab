import type { AimMode } from "./sessions";

export interface CpsSettings {
  duration: 5 | 10 | 15;
}

export interface ReactionSettings {
  trials: number;
  delayMin: number; // ms
  delayMax: number; // ms
}

export interface AimSettings {
  mode: AimMode;
  duration: number; // seconds for timed mode
  targetCount: number; // for targets mode
  targetSize: number; // radius in px
}

export interface AppSettings {
  cps: CpsSettings;
  reaction: ReactionSettings;
  aim: AimSettings;
  soundEnabled: boolean;
}

export const defaultSettings: AppSettings = {
  cps: { duration: 10 },
  reaction: { trials: 5, delayMin: 1500, delayMax: 4000 },
  aim: { mode: "timed", duration: 30, targetCount: 30, targetSize: 30 },
  soundEnabled: false,
};
