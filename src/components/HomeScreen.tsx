"use client";

import { PrayerHero } from "./home/PrayerHero";
import { PracticeCards } from "./home/PracticeCards";
import { useAppStore, ISTIGHFAR_TARGET, SALAWAT_TARGET } from "@/store/appStore";

export function HomeScreen() {
  const { prayers, practices, sleepAdhkar, dailyReview } = useAppStore();

  // Calculate overall completion for the day
  const prayersDone = prayers.filter(
    (p) => p.status !== "NOT_RECORDED" && p.status !== "MISSED"
  ).length;

  const istighfarDone =
    (practices.find((p) => p.type === "istighfar")?.value ?? 0) >= ISTIGHFAR_TARGET;
  const salawatDone =
    (practices.find((p) => p.type === "salawat")?.value ?? 0) >= SALAWAT_TARGET;
  const quranDone = (practices.find((p) => p.type === "quran")?.value ?? 0) > 0;
  const duaDone = (practices.find((p) => p.type === "dua")?.value ?? 0) > 0;
  const witrDone = (practices.find((p) => p.type === "witr")?.value ?? 0) > 0;
  const duhaDone = (practices.find((p) => p.type === "duha")?.value ?? 0) > 0;
  const sleepDone = sleepAdhkar?.completed ?? false;
  const reviewDone = !!dailyReview;

  const allDone =
    prayersDone === 5 &&
    istighfarDone &&
    salawatDone &&
    quranDone &&
    duaDone &&
    witrDone &&
    duhaDone &&
    sleepDone &&
    reviewDone;

  return (
    <div style={{ paddingBottom: "5.5rem" }}>
      <PrayerHero />
      <PracticeCards />

      {/* Day complete banner */}
      {allDone && (
        <div
          style={{
            margin: "0.75rem 1.25rem 0",
            padding: "1.25rem",
            backgroundColor: "#d8f3dc",
            borderRadius: 16,
            border: "1px solid #95c9a8",
            textAlign: "center",
            animation: "fadeInUp 0.4s ease-out",
          }}
        >
          <p
            style={{
              margin: "0 0 0.25rem",
              fontSize: "1.125rem",
              fontWeight: 700,
              color: "#1a1714",
            }}
          >
            ما شاء الله 🤍
          </p>
          <p style={{ margin: 0, fontSize: "0.875rem", color: "#2d6a4f", fontWeight: 500 }}>
            أتممت وردك اليوم
          </p>
        </div>
      )}

      <div style={{ height: "1.5rem" }} />
    </div>
  );
}
