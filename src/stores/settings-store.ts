import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AppSettings } from "@/types/settings";
import { defaultSettings } from "@/types/settings";

interface SettingsState extends AppSettings {
  update: (partial: Partial<AppSettings>) => void;
  updateCps: (partial: Partial<AppSettings["cps"]>) => void;
  updateReaction: (partial: Partial<AppSettings["reaction"]>) => void;
  updateAim: (partial: Partial<AppSettings["aim"]>) => void;
  reset: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultSettings,
      update: (partial) => set(partial),
      updateCps: (partial) =>
        set((state) => ({ cps: { ...state.cps, ...partial } })),
      updateReaction: (partial) =>
        set((state) => ({ reaction: { ...state.reaction, ...partial } })),
      updateAim: (partial) =>
        set((state) => ({ aim: { ...state.aim, ...partial } })),
      reset: () => set(defaultSettings),
    }),
    { name: "reaction-lab-settings" }
  )
);
