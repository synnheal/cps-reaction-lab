export type GameMode = "cps" | "reaction" | "aim";

export interface BaseSession {
  id: string;
  mode: GameMode;
  createdAt: number;
  suspicious: boolean;
  suspiciousSignals?: SuspiciousSignals;
}

export interface CpsSession extends BaseSession {
  mode: "cps";
  duration: number; // seconds (5, 10, 15)
  totalClicks: number;
  cps: number;
  peakCps: number;
  cpsSeries: number[]; // rolling CPS every 250ms
  interClickIntervals: number[];
}

export interface ReactionTrial {
  trialIndex: number;
  reactionTime: number; // ms
  falseStart: boolean;
}

export interface ReactionSession extends BaseSession {
  mode: "reaction";
  trials: ReactionTrial[];
  mean: number;
  median: number;
  best: number;
}

export type AimMode = "timed" | "targets";

export interface AimSession extends BaseSession {
  mode: "aim";
  aimMode: AimMode;
  duration: number; // seconds for timed, 0 for targets
  targetCount: number;
  hits: number;
  misses: number;
  accuracy: number;
  avgTimeToHit: number;
  bestStreak: number;
  hitsPerSecond: number;
  timeToHitSeries: number[];
}

export type Session = CpsSession | ReactionSession | AimSession;

export interface SuspiciousSignals {
  coefficientOfVariation: number;
  minInterval: number;
  percentBelowThreshold: number;
  patternScore: number;
}
