import {
  CalculationMethod,
  Coordinates,
  PrayerTimes as AdhanPrayerTimes,
  Madhab,
  SunnahTimes,
} from "adhan";
import type { PrayerName, PrayerTimes, NextPrayer } from "./types";

export type CalculationMethodName =
  | "MuslimWorldLeague"
  | "Egyptian"
  | "Karachi"
  | "UmmAlQura"
  | "Dubai"
  | "MoonsightingCommittee"
  | "NorthAmerica"
  | "Kuwait"
  | "Qatar"
  | "Singapore"
  | "Tehran"
  | "Turkey";

export type MadhabName = "Shafi" | "Hanafi";

export const CALCULATION_METHODS: Record<
  CalculationMethodName,
  { label: string; labelAr: string }
> = {
  MuslimWorldLeague: { label: "Muslim World League", labelAr: "رابطة العالم الإسلامي" },
  Egyptian: { label: "Egyptian", labelAr: "الهيئة المصرية" },
  Karachi: { label: "University of Karachi", labelAr: "جامعة كراتشي" },
  UmmAlQura: { label: "Umm al-Qura", labelAr: "أم القرى" },
  Dubai: { label: "Dubai", labelAr: "دبي" },
  MoonsightingCommittee: { label: "Moonsighting Committee", labelAr: "لجنة رؤية الهلال" },
  NorthAmerica: { label: "North America (ISNA)", labelAr: "أمريكا الشمالية (ISNA)" },
  Kuwait: { label: "Kuwait", labelAr: "الكويت" },
  Qatar: { label: "Qatar", labelAr: "قطر" },
  Singapore: { label: "Singapore", labelAr: "سنغافورة" },
  Tehran: { label: "Tehran", labelAr: "طهران" },
  Turkey: { label: "Turkey", labelAr: "تركيا" },
};

export const MADHABS: Record<MadhabName, { label: string; labelAr: string }> = {
  Shafi: { label: "Shafi / Maliki / Hanbali", labelAr: "شافعي / مالكي / حنبلي" },
  Hanafi: { label: "Hanafi", labelAr: "حنفي" },
};

export function getPrayerTimes(
  lat: number,
  lng: number,
  date: Date,
  methodName: string,
  madhabName: string
): PrayerTimes {
  const coords = new Coordinates(lat, lng);
  const method =
    CalculationMethod[methodName as CalculationMethodName]?.() ??
    CalculationMethod.MuslimWorldLeague();

  if (madhabName === "Hanafi") {
    method.madhab = Madhab.Hanafi;
  } else {
    method.madhab = Madhab.Shafi;
  }

  const adhanTimes = new AdhanPrayerTimes(coords, date, method);

  return {
    fajr: adhanTimes.fajr,
    sunrise: adhanTimes.sunrise,
    dhuhr: adhanTimes.dhuhr,
    asr: adhanTimes.asr,
    maghrib: adhanTimes.maghrib,
    isha: adhanTimes.isha,
  };
}

export const PRAYER_NAMES_AR: Record<PrayerName, string> = {
  fajr: "الفجر",
  dhuhr: "الظهر",
  asr: "العصر",
  maghrib: "المغرب",
  isha: "العشاء",
};

export const PRAYER_ORDER: PrayerName[] = [
  "fajr",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

export function getNextPrayer(
  prayerTimes: PrayerTimes,
  now: Date,
  tomorrowFajr?: Date
): NextPrayer | null {
  const prayers: { name: PrayerName; time: Date }[] = [
    { name: "fajr", time: prayerTimes.fajr },
    { name: "dhuhr", time: prayerTimes.dhuhr },
    { name: "asr", time: prayerTimes.asr },
    { name: "maghrib", time: prayerTimes.maghrib },
    { name: "isha", time: prayerTimes.isha },
  ];

  for (const p of prayers) {
    if (p.time > now) {
      return {
        name: p.name,
        time: p.time,
        remainingMs: p.time.getTime() - now.getTime(),
      };
    }
  }

  // All of today's prayers have passed – next up is tomorrow's Fajr.
  if (tomorrowFajr) {
    return {
      name: "fajr",
      time: tomorrowFajr,
      remainingMs: tomorrowFajr.getTime() - now.getTime(),
    };
  }

  return null;
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("ar-SA", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatCountdown(ms: number): string {
  if (ms <= 0) return "00:00:00";
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((v) => v.toString().padStart(2, "0"))
    .join(":");
}

export function getHijriDate(date: Date): string {
  return date.toLocaleDateString("ar-SA-u-ca-islamic", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function getGregorianDateAr(date: Date): string {
  return date.toLocaleDateString("ar-SA", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
