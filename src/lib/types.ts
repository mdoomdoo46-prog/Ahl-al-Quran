// Prayer status types
export type PrayerStatus =
  | "NOT_RECORDED"
  | "ON_TIME_JAMAAH"
  | "ON_TIME"
  | "LATE"
  | "MISSED";

export type PrayerName =
  | "fajr"
  | "dhuhr"
  | "asr"
  | "maghrib"
  | "isha";

export interface PrayerRecord {
  id?: number;
  date: string; // YYYY-MM-DD
  prayer: PrayerName;
  status: PrayerStatus;
  timestamp?: number;
}

// Practice types
export type PracticeType =
  | "istighfar"
  | "salawat"
  | "quran"
  | "dua"
  | "witr"
  | "duha"
  | "sleep_adhkar"
  | "daily_review";

export interface PracticeRecord {
  id?: number;
  date: string; // YYYY-MM-DD
  type: PracticeType;
  value: number; // count for counters, 1 for boolean, 0 for not done
  lastIncrement?: number; // for undo
  completed?: boolean;
  notes?: string;
}

// Sleep adhkar sub-record
export interface SleepAdhkarRecord {
  id?: number;
  date: string;
  subhana: number; // 33
  alhamdulillah: number; // 33
  allahuAkbar: number; // 34
  completed: boolean;
}

// Daily review
export interface DailyReviewRecord {
  id?: number;
  date: string;
  completedAt: number;
  strengths: string[];
  obstacles: string[];
  notes: string;
  gratitude: string;
}

// Weekly report
export interface WeeklyReport {
  weekStart: string; // Saturday YYYY-MM-DD
  weekEnd: string;   // Friday YYYY-MM-DD
  prayerScore: number; // 0-100
  istighfarScore: number;
  salawatScore: number;
  quranDays: number;
  duaDays: number;
  witrDays: number;
  duhaDays: number;
  sleepAdhkarDays: number;
  reviewDays: number;
}

// Settings
export interface AppSettings {
  calculationMethod: string;
  madhab: string;
  locationMode: "gps" | "manual";
  latitude?: number;
  longitude?: number;
  cityName?: string;
  notificationsEnabled: boolean;
  notifyBeforeMinutes: number;
  theme: "light" | "dark" | "system";
}

// Onboarding state
export interface OnboardingState {
  completed: boolean;
  step: number;
}

// Prayer times
export interface PrayerTimes {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

export interface NextPrayer {
  name: PrayerName;
  time: Date;
  remainingMs: number;
}
