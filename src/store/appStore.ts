"use client";

import { create } from "zustand";
import type {
  PrayerRecord,
  PracticeRecord,
  SleepAdhkarRecord,
  DailyReviewRecord,
  AppSettings,
  PrayerName,
  PrayerStatus,
  PracticeType,
} from "@/lib/types";
import {
  getDB,
  todayStr,
  getPrayersForDate,
  savePrayer,
  getPracticesForDate,
  savePractice,
  getSleepAdhkarForDate,
  saveSleepAdhkar,
  getDailyReviewForDate,
  saveDailyReview,
  getSettings,
  saveSettings,
  getOnboardingState,
  saveOnboardingState,
} from "@/lib/db";

// Default settings
const DEFAULT_SETTINGS: AppSettings = {
  calculationMethod: "MuslimWorldLeague",
  madhab: "Shafi",
  locationMode: "gps",
  latitude: undefined,
  longitude: undefined,
  cityName: undefined,
  notificationsEnabled: false,
  notifyBeforeMinutes: 10,
  theme: "light",
};

// Constants
export const ISTIGHFAR_TARGET = 200;
export const SALAWAT_TARGET = 10;
export const SLEEP_SUBHANA_TARGET = 33;
export const SLEEP_ALHAMDULILLAH_TARGET = 33;
export const SLEEP_ALLAHU_AKBAR_TARGET = 34;

interface AppState {
  // Data
  prayers: PrayerRecord[];
  practices: PracticeRecord[];
  sleepAdhkar: SleepAdhkarRecord | null;
  dailyReview: DailyReviewRecord | null;
  settings: AppSettings;

  // UI state
  onboardingCompleted: boolean;
  onboardingStep: number;
  isLoading: boolean;
  currentDate: string;
  activeSheet: string | null; // Which bottom sheet is open

  // Actions
  initialize: () => Promise<void>;
  loadDayData: (date?: string) => Promise<void>;

  // Prayer
  setPrayerStatus: (prayer: PrayerName, status: PrayerStatus) => Promise<void>;

  // Practices
  incrementPractice: (type: PracticeType, amount: number) => Promise<void>;
  undoPractice: (type: PracticeType) => Promise<void>;
  setBooleanPractice: (type: PracticeType, done: boolean) => Promise<void>;

  // Sleep adhkar
  incrementSleepAdhkar: (
    sub: "subhana" | "alhamdulillah" | "allahuAkbar",
    amount: number
  ) => Promise<void>;
  resetSleepAdhkar: () => Promise<void>;

  // Daily review
  saveDailyReview: (review: Omit<DailyReviewRecord, "date" | "completedAt">) => Promise<void>;

  // Settings
  updateSettings: (s: Partial<AppSettings>) => Promise<void>;

  // Onboarding
  completeOnboarding: () => Promise<void>;
  setOnboardingStep: (step: number) => void;

  // Sheet
  openSheet: (name: string) => void;
  closeSheet: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  prayers: [],
  practices: [],
  sleepAdhkar: null,
  dailyReview: null,
  settings: DEFAULT_SETTINGS,
  onboardingCompleted: false,
  onboardingStep: 0,
  isLoading: true,
  currentDate: todayStr(),
  activeSheet: null,

  initialize: async () => {
    set({ isLoading: true });
    try {
      // Load settings
      const savedSettings = await getSettings();
      const settings = savedSettings
        ? { ...DEFAULT_SETTINGS, ...savedSettings }
        : DEFAULT_SETTINGS;

      // Load onboarding state
      const onboarding = await getOnboardingState();
      const onboardingCompleted = onboarding?.completed ?? false;

      set({ settings, onboardingCompleted });

      // Load today's data
      await get().loadDayData();
    } catch (err) {
      console.error("Init error:", err);
    } finally {
      set({ isLoading: false });
    }
  },

  loadDayData: async (date?: string) => {
    const d = date ?? todayStr();
    try {
      const [prayers, practices, sleepAdhkar, dailyReview] = await Promise.all([
        getPrayersForDate(d),
        getPracticesForDate(d),
        getSleepAdhkarForDate(d),
        getDailyReviewForDate(d),
      ]);
      set({
        prayers,
        practices,
        sleepAdhkar: sleepAdhkar ?? null,
        dailyReview: dailyReview ?? null,
        currentDate: d,
      });
    } catch (err) {
      console.error("Load day data error:", err);
    }
  },

  setPrayerStatus: async (prayer: PrayerName, status: PrayerStatus) => {
    const { currentDate } = get();
    const record: PrayerRecord = {
      date: currentDate,
      prayer,
      status,
      timestamp: Date.now(),
    };
    await savePrayer(record);
    await get().loadDayData(currentDate);
  },

  incrementPractice: async (type: PracticeType, amount: number) => {
    const { currentDate, practices } = get();
    const existing = practices.find((p) => p.type === type);
    const currentValue = existing?.value ?? 0;

    let maxValue = Infinity;
    if (type === "istighfar") maxValue = ISTIGHFAR_TARGET;
    if (type === "salawat") maxValue = SALAWAT_TARGET;

    const newValue = Math.min(currentValue + amount, maxValue);
    // Undo must reverse the amount actually applied, not the amount requested.
    // If the increment was clamped by the target (e.g. 190 + 33 -> clamped to
    // 200), the real delta was only 10, so that's what Undo should subtract.
    const actualDelta = newValue - currentValue;

    await savePractice({
      date: currentDate,
      type,
      value: newValue,
      lastIncrement: actualDelta,
      completed: newValue >= maxValue,
    });
    await get().loadDayData(currentDate);
  },

  undoPractice: async (type: PracticeType) => {
    const { currentDate, practices } = get();
    const existing = practices.find((p) => p.type === type);
    if (!existing) return;

    const lastIncrement = existing.lastIncrement ?? 1;
    const newValue = Math.max((existing.value ?? 0) - lastIncrement, 0);

    await savePractice({
      ...existing,
      value: newValue,
      lastIncrement: 0,
      completed: false,
    });
    await get().loadDayData(currentDate);
  },

  setBooleanPractice: async (type: PracticeType, done: boolean) => {
    const { currentDate } = get();
    await savePractice({
      date: currentDate,
      type,
      value: done ? 1 : 0,
      completed: done,
    });
    await get().loadDayData(currentDate);
  },

  incrementSleepAdhkar: async (sub, amount) => {
    const { currentDate, sleepAdhkar } = get();
    const current = sleepAdhkar ?? {
      date: currentDate,
      subhana: 0,
      alhamdulillah: 0,
      allahuAkbar: 0,
      completed: false,
    };

    const updated = { ...current };

    if (sub === "subhana") {
      updated.subhana = Math.min(current.subhana + amount, SLEEP_SUBHANA_TARGET);
    } else if (sub === "alhamdulillah") {
      updated.alhamdulillah = Math.min(current.alhamdulillah + amount, SLEEP_ALHAMDULILLAH_TARGET);
    } else if (sub === "allahuAkbar") {
      updated.allahuAkbar = Math.min(current.allahuAkbar + amount, SLEEP_ALLAHU_AKBAR_TARGET);
    }

    // Check completion atomically: all must reach their targets
    updated.completed =
      updated.subhana >= SLEEP_SUBHANA_TARGET &&
      updated.alhamdulillah >= SLEEP_ALHAMDULILLAH_TARGET &&
      updated.allahuAkbar >= SLEEP_ALLAHU_AKBAR_TARGET;

    await saveSleepAdhkar(updated);
    await get().loadDayData(currentDate);
  },

  resetSleepAdhkar: async () => {
    const { currentDate } = get();
    await saveSleepAdhkar({
      date: currentDate,
      subhana: 0,
      alhamdulillah: 0,
      allahuAkbar: 0,
      completed: false,
    });
    await get().loadDayData(currentDate);
  },

  saveDailyReview: async (review) => {
    const { currentDate } = get();
    const record: DailyReviewRecord = {
      date: currentDate,
      completedAt: Date.now(),
      ...review,
    };
    await saveDailyReview(record);
    await get().loadDayData(currentDate);
  },

  updateSettings: async (s: Partial<AppSettings>) => {
    const current = get().settings;
    const updated = { ...current, ...s };
    await saveSettings(updated);
    set({ settings: updated });
  },

  completeOnboarding: async () => {
    await saveOnboardingState({ completed: true, step: 6 });
    set({ onboardingCompleted: true });
  },

  setOnboardingStep: (step: number) => {
    set({ onboardingStep: step });
  },

  openSheet: (name: string) => set({ activeSheet: name }),
  closeSheet: () => set({ activeSheet: null }),
}));

// Selector helpers
export function getPrayerStatusFromStore(
  prayers: PrayerRecord[],
  prayer: PrayerName
): PrayerStatus {
  const record = prayers.find((p) => p.prayer === prayer);
  return record?.status ?? "NOT_RECORDED";
}

export function getPracticeFromStore(
  practices: PracticeRecord[],
  type: PracticeType
): PracticeRecord | undefined {
  return practices.find((p) => p.type === type);
}
