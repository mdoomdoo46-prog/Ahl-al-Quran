import { openDB, type IDBPDatabase } from "idb";
import type {
  PrayerRecord,
  PracticeRecord,
  SleepAdhkarRecord,
  DailyReviewRecord,
  AppSettings,
  OnboardingState,
} from "./types";

const DB_NAME = "ahl-al-quran-db";
const DB_VERSION = 1;

export type AhlDB = {
  prayers: {
    key: number;
    value: PrayerRecord;
    indexes: { "by-date": string; "by-date-prayer": [string, string] };
  };
  practices: {
    key: number;
    value: PracticeRecord;
    indexes: { "by-date": string; "by-date-type": [string, string] };
  };
  sleepAdhkar: {
    key: number;
    value: SleepAdhkarRecord;
    indexes: { "by-date": string };
  };
  dailyReviews: {
    key: number;
    value: DailyReviewRecord;
    indexes: { "by-date": string };
  };
  settings: {
    key: string;
    value: AppSettings | OnboardingState;
  };
};

let dbPromise: Promise<IDBPDatabase<AhlDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<AhlDB>> {
  if (!dbPromise) {
    dbPromise = openDB<AhlDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Prayers store
        if (!db.objectStoreNames.contains("prayers")) {
          const prayerStore = db.createObjectStore("prayers", {
            keyPath: "id",
            autoIncrement: true,
          });
          prayerStore.createIndex("by-date", "date");
          prayerStore.createIndex("by-date-prayer", ["date", "prayer"]);
        }

        // Practices store
        if (!db.objectStoreNames.contains("practices")) {
          const practiceStore = db.createObjectStore("practices", {
            keyPath: "id",
            autoIncrement: true,
          });
          practiceStore.createIndex("by-date", "date");
          practiceStore.createIndex("by-date-type", ["date", "type"]);
        }

        // Sleep adhkar store
        if (!db.objectStoreNames.contains("sleepAdhkar")) {
          const sleepStore = db.createObjectStore("sleepAdhkar", {
            keyPath: "id",
            autoIncrement: true,
          });
          sleepStore.createIndex("by-date", "date");
        }

        // Daily reviews store
        if (!db.objectStoreNames.contains("dailyReviews")) {
          const reviewStore = db.createObjectStore("dailyReviews", {
            keyPath: "id",
            autoIncrement: true,
          });
          reviewStore.createIndex("by-date", "date");
        }

        // Settings store
        if (!db.objectStoreNames.contains("settings")) {
          db.createObjectStore("settings", { keyPath: "key" } as never);
        }
      },
    });
  }
  return dbPromise;
}

// Helper: format a Date as a LOCAL YYYY-MM-DD string.
// IMPORTANT: Never use `Date.toISOString()` for app "date" values. toISOString()
// converts to UTC, which silently shifts the calendar date backward or forward
// depending on the user's timezone offset (e.g. any user east of UTC — Cairo,
// Riyadh, etc. — sees local midnight roll back to the *previous* day's date).
// That breaks daily records, the daily reset, and Saturday→Friday week
// boundaries. Always build the date string from local getFullYear/getMonth/getDate.
export function dateStr(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Helper: today's date string (local time)
export function todayStr(): string {
  return dateStr(new Date());
}

// Prayer operations
export async function getPrayersForDate(date: string): Promise<PrayerRecord[]> {
  const db = await getDB();
  return db.getAllFromIndex("prayers", "by-date", date);
}

export async function savePrayer(record: PrayerRecord): Promise<void> {
  const db = await getDB();
  // Check if exists
  const existing = await db.getAllFromIndex(
    "prayers",
    "by-date-prayer",
    [record.date, record.prayer]
  );
  if (existing.length > 0) {
    const id = existing[0].id!;
    await db.put("prayers", { ...record, id });
  } else {
    await db.add("prayers", record);
  }
}

// Practice operations
export async function getPracticeForDate(
  date: string,
  type: string
): Promise<PracticeRecord | undefined> {
  const db = await getDB();
  const results = await db.getAllFromIndex("practices", "by-date-type", [
    date,
    type,
  ]);
  return results[0];
}

export async function getPracticesForDate(
  date: string
): Promise<PracticeRecord[]> {
  const db = await getDB();
  return db.getAllFromIndex("practices", "by-date", date);
}

export async function savePractice(record: PracticeRecord): Promise<void> {
  const db = await getDB();
  const existing = await db.getAllFromIndex("practices", "by-date-type", [
    record.date,
    record.type,
  ]);
  if (existing.length > 0) {
    const id = existing[0].id!;
    await db.put("practices", { ...record, id });
  } else {
    await db.add("practices", record);
  }
}

// Sleep adhkar
export async function getSleepAdhkarForDate(
  date: string
): Promise<SleepAdhkarRecord | undefined> {
  const db = await getDB();
  const results = await db.getAllFromIndex("sleepAdhkar", "by-date", date);
  return results[0];
}

export async function saveSleepAdhkar(record: SleepAdhkarRecord): Promise<void> {
  const db = await getDB();
  const existing = await db.getAllFromIndex("sleepAdhkar", "by-date", record.date);
  if (existing.length > 0) {
    const id = existing[0].id!;
    await db.put("sleepAdhkar", { ...record, id });
  } else {
    await db.add("sleepAdhkar", record);
  }
}

// Daily reviews
export async function getDailyReviewForDate(
  date: string
): Promise<DailyReviewRecord | undefined> {
  const db = await getDB();
  const results = await db.getAllFromIndex("dailyReviews", "by-date", date);
  return results[0];
}

export async function saveDailyReview(record: DailyReviewRecord): Promise<void> {
  const db = await getDB();
  const existing = await db.getAllFromIndex("dailyReviews", "by-date", record.date);
  if (existing.length > 0) {
    const id = existing[0].id!;
    await db.put("dailyReviews", { ...record, id });
  } else {
    await db.add("dailyReviews", record);
  }
}

// Get prayers for date range
export async function getPrayersForRange(
  startDate: string,
  endDate: string
): Promise<PrayerRecord[]> {
  const db = await getDB();
  const all = await db.getAll("prayers");
  return all.filter((p) => p.date >= startDate && p.date <= endDate);
}

// Get practices for date range
export async function getPracticesForRange(
  startDate: string,
  endDate: string
): Promise<PracticeRecord[]> {
  const db = await getDB();
  const all = await db.getAll("practices");
  return all.filter((p) => p.date >= startDate && p.date <= endDate);
}

// Get sleep adhkar for date range
export async function getSleepAdhkarForRange(
  startDate: string,
  endDate: string
): Promise<SleepAdhkarRecord[]> {
  const db = await getDB();
  const all = await db.getAll("sleepAdhkar");
  return all.filter((p) => p.date >= startDate && p.date <= endDate);
}

// Settings
export async function getSettings(): Promise<AppSettings | null> {
  const db = await getDB();
  const result = await db.get("settings" as never, "app-settings" as never) as AppSettings | undefined;
  return result ?? null;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await getDB();
  await db.put("settings" as never, { ...settings, key: "app-settings" } as never);
}

export async function getOnboardingState(): Promise<OnboardingState | null> {
  const db = await getDB();
  const result = await db.get("settings" as never, "onboarding" as never) as OnboardingState | undefined;
  return result ?? null;
}

export async function saveOnboardingState(state: OnboardingState): Promise<void> {
  const db = await getDB();
  await db.put("settings" as never, { ...state, key: "onboarding" } as never);
}
