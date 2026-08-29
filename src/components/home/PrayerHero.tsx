"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAppStore } from "@/store/appStore";
import {
  getPrayerTimes,
  getNextPrayer,
  formatTime,
  formatCountdown,
  getHijriDate,
  getGregorianDateAr,
  PRAYER_NAMES_AR,
  PRAYER_ORDER,
} from "@/lib/prayerCalculation";
import { dateStr } from "@/lib/db";
import type { PrayerName, PrayerStatus, PrayerTimes } from "@/lib/types";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { getPrayerStatusFromStore } from "@/store/appStore";

const STATUS_CONFIG: Record<
  PrayerStatus,
  { label: string; color: string; bg: string; dot: string }
> = {
  NOT_RECORDED: {
    label: "لم يُسجَّل",
    color: "#9a928a",
    bg: "#f4f2ee",
    dot: "#d1cdc8",
  },
  ON_TIME_JAMAAH: {
    label: "جماعة",
    color: "#2d6a4f",
    bg: "#d8f3dc",
    dot: "#2d6a4f",
  },
  ON_TIME: {
    label: "في الوقت",
    color: "#2d6a4f",
    bg: "#d8f3dc",
    dot: "#2d6a4f",
  },
  LATE: {
    label: "متأخرًا",
    color: "#a07c00",
    bg: "#fdf3d7",
    dot: "#c9a227",
  },
  MISSED: {
    label: "فاتت",
    color: "#7a6f6a",
    bg: "#f4f2ee",
    dot: "#bbb5af",
  },
};

const STATUS_OPTIONS: PrayerStatus[] = [
  "ON_TIME_JAMAAH",
  "ON_TIME",
  "LATE",
  "MISSED",
  "NOT_RECORDED",
];

const STATUS_ICONS: Record<PrayerStatus, string> = {
  NOT_RECORDED: "○",
  ON_TIME_JAMAAH: "✦",
  ON_TIME: "✓",
  LATE: "◑",
  MISSED: "—",
};

export function PrayerHero() {
  const { settings, prayers, setPrayerStatus } = useAppStore();
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [nextPrayer, setNextPrayer] = useState<{
    name: PrayerName;
    time: Date;
    remainingMs: number;
  } | null>(null);
  const [countdown, setCountdown] = useState("--:--:--");
  const [selectedPrayer, setSelectedPrayer] = useState<PrayerName | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [timeProgress, setTimeProgress] = useState(0);

  const now = new Date();

  // Holds today's prayer times plus tomorrow's Fajr (needed so the "next
  // prayer" countdown can roll over correctly once Isha has passed, instead
  // of just going blank until the page is manually reloaded).
  const timesRef = useRef<{ times: PrayerTimes; tomorrowFajr: Date } | null>(
    null
  );
  const computedForDateRef = useRef<string | null>(null);

  const computePrayerTimes = useCallback(
    (forDate: Date) => {
      if (!settings.latitude || !settings.longitude) return null;
      const times = getPrayerTimes(
        settings.latitude,
        settings.longitude,
        forDate,
        settings.calculationMethod,
        settings.madhab
      );
      const tomorrow = new Date(forDate);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowTimes = getPrayerTimes(
        settings.latitude,
        settings.longitude,
        tomorrow,
        settings.calculationMethod,
        settings.madhab
      );
      const result = { times, tomorrowFajr: tomorrowTimes.fajr };
      timesRef.current = result;
      computedForDateRef.current = dateStr(forDate);
      setPrayerTimes(times);
      return result;
    },
    [settings]
  );

  useEffect(() => {
    const initial = computePrayerTimes(new Date());
    if (!initial) return;

    const updateCountdown = () => {
      const nowTick = new Date();

      // Recompute if the local calendar date has rolled over since we last
      // computed prayer times, so times/tomorrowFajr stay correct overnight.
      if (computedForDateRef.current !== dateStr(nowTick)) {
        computePrayerTimes(nowTick);
      }
      const current = timesRef.current;
      if (!current) return;
      const { times, tomorrowFajr } = current;

      const next = getNextPrayer(times, nowTick, tomorrowFajr);
      setNextPrayer(next);

      if (next) {
        const remaining = next.time.getTime() - nowTick.getTime();
        setCountdown(formatCountdown(remaining));

        const prayers5 = [
          times.fajr,
          times.dhuhr,
          times.asr,
          times.maghrib,
          times.isha,
        ];
        const passedPrayers = prayers5.filter((t) => t <= nowTick);
        const lastPrayer =
          passedPrayers.length > 0
            ? passedPrayers[passedPrayers.length - 1]
            : null;

        if (lastPrayer) {
          const totalInterval = next.time.getTime() - lastPrayer.getTime();
          const elapsed = nowTick.getTime() - lastPrayer.getTime();
          setTimeProgress(Math.min(elapsed / totalInterval, 1));
        }
      } else {
        setCountdown("--:--:--");
        setTimeProgress(1);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [computePrayerTimes]);

  const handlePrayerTap = (prayer: PrayerName) => {
    setSelectedPrayer(prayer);
    setSheetOpen(true);
  };

  const handleSetStatus = async (status: PrayerStatus) => {
    if (!selectedPrayer) return;
    await setPrayerStatus(selectedPrayer, status);
    setSheetOpen(false);
  };

  const hijriDate = getHijriDate(now);
  const gregorianDate = getGregorianDateAr(now);

  const prayerRows = PRAYER_ORDER.map((p) => ({
    name: p,
    nameAr: PRAYER_NAMES_AR[p],
    status: getPrayerStatusFromStore(prayers, p),
    time: prayerTimes
      ? formatTime(prayerTimes[p as keyof PrayerTimes] as Date)
      : "--:--",
    isNext: nextPrayer?.name === p,
  }));

  const completedCount = prayers.filter(
    (p) => p.status !== "NOT_RECORDED"
  ).length;

  const hasLocation = !!settings.latitude && !!settings.longitude;

  return (
    <>
      {/* Header area */}
      <div
        style={{
          padding: "1.25rem 1.25rem 0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div>
          <p
            style={{
              margin: 0,
              fontSize: "0.75rem",
              color: "#9a928a",
              marginBottom: "0.125rem",
              fontWeight: 400,
            }}
          >
            {hijriDate}
          </p>
          <p
            style={{
              margin: 0,
              fontSize: "0.8125rem",
              color: "#5a5450",
              fontWeight: 500,
            }}
          >
            {gregorianDate}
          </p>
        </div>

        {/* Small prayer completion badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.375rem",
            backgroundColor: completedCount > 0 ? "#d8f3dc" : "#f4f2ee",
            borderRadius: 20,
            padding: "0.3rem 0.75rem",
          }}
        >
          <span
            style={{
              fontSize: "0.8125rem",
              fontWeight: 600,
              color: completedCount > 0 ? "#2d6a4f" : "#9a928a",
            }}
          >
            {completedCount}/5 صلوات
          </span>
        </div>
      </div>

      {/* Greeting */}
      <div style={{ padding: "1rem 1.25rem 0" }}>
        <h1
          style={{
            margin: 0,
            fontSize: "clamp(1.375rem, 5.5vw, 1.875rem)",
            fontWeight: 700,
            color: "#1a1714",
            lineHeight: 1.25,
          }}
        >
          السلام عليكم 🤍
        </h1>
        <p
          style={{
            margin: "0.25rem 0 0",
            fontSize: "0.9375rem",
            color: "#5a5450",
          }}
        >
          نبدأ يومنا معًا
        </p>
      </div>

      {/* Next Prayer Hero Card */}
      <div style={{ padding: "1rem 1.25rem 0" }}>
        {hasLocation ? (
          <div
            style={{
              background: "linear-gradient(135deg, #2d6a4f 0%, #1b4332 100%)",
              borderRadius: 20,
              padding: "1.375rem 1.375rem 1.25rem",
              overflow: "hidden",
              position: "relative",
              boxShadow:
                "0 6px 24px rgba(45, 106, 79, 0.28), 0 1px 4px rgba(45, 106, 79, 0.2)",
            }}
          >
            {/* Decorative elements */}
            <div
              style={{
                position: "absolute",
                top: -50,
                left: -30,
                width: 180,
                height: 180,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.04)",
                pointerEvents: "none",
              }}
            />
            <div
              style={{
                position: "absolute",
                bottom: -20,
                right: -10,
                width: 120,
                height: 120,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.03)",
                pointerEvents: "none",
              }}
            />

            {nextPrayer ? (
              <div style={{ position: "relative" }}>
                <p
                  style={{
                    margin: "0 0 0.875rem",
                    fontSize: "0.75rem",
                    color: "rgba(255,255,255,0.55)",
                    fontWeight: 500,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                  }}
                >
                  الصلاة القادمة
                </p>

                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    marginBottom: "1.125rem",
                  }}
                >
                  <div>
                    <h2
                      style={{
                        margin: 0,
                        fontSize: "2.25rem",
                        fontWeight: 700,
                        color: "#fff",
                        lineHeight: 1,
                        marginBottom: "0.375rem",
                      }}
                    >
                      {PRAYER_NAMES_AR[nextPrayer.name]}
                    </h2>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "1.0625rem",
                        color: "rgba(255,255,255,0.75)",
                        fontWeight: 500,
                        direction: "ltr",
                        textAlign: "right",
                      }}
                    >
                      {prayerTimes
                        ? formatTime(prayerTimes[nextPrayer.name as keyof PrayerTimes] as Date)
                        : "--:--"}
                    </p>
                  </div>

                  <div style={{ textAlign: "left" }}>
                    <p
                      style={{
                        margin: "0 0 0.125rem",
                        fontSize: "0.6875rem",
                        color: "rgba(255,255,255,0.45)",
                        letterSpacing: "0.05em",
                      }}
                    >
                      متبقي
                    </p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "1.5rem",
                        fontWeight: 700,
                        color: "#fff",
                        fontVariantNumeric: "tabular-nums",
                        letterSpacing: "0.03em",
                        direction: "ltr",
                        fontFamily: "'IBM Plex Sans Arabic', monospace",
                      }}
                    >
                      {countdown}
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <div
                  style={{
                    height: 3,
                    backgroundColor: "rgba(255,255,255,0.15)",
                    borderRadius: 2,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${timeProgress * 100}%`,
                      background:
                        "linear-gradient(90deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.85) 100%)",
                      borderRadius: 2,
                      transition: "width 1s linear",
                    }}
                  />
                </div>
              </div>
            ) : (
              <div style={{ position: "relative" }}>
                <p
                  style={{
                    margin: "0 0 0.5rem",
                    fontSize: "0.75rem",
                    color: "rgba(255,255,255,0.55)",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  الصلاة القادمة
                </p>
                <h2
                  style={{
                    margin: 0,
                    fontSize: "1.5rem",
                    fontWeight: 700,
                    color: "#fff",
                  }}
                >
                  انتهت صلوات اليوم 🤍
                </h2>
              </div>
            )}
          </div>
        ) : (
          /* No location card */
          <div
            style={{
              backgroundColor: "#fff",
              borderRadius: 20,
              padding: "1.375rem",
              border: "1px solid #e8e3da",
              boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
            }}
          >
            <p
              style={{
                margin: "0 0 0.5rem",
                fontSize: "0.9375rem",
                fontWeight: 600,
                color: "#1a1714",
              }}
            >
              📍 لم يتم تحديد الموقع
            </p>
            <p
              style={{
                margin: "0 0 0.875rem",
                fontSize: "0.875rem",
                color: "#5a5450",
                lineHeight: 1.5,
              }}
            >
              أضف موقعك لعرض أوقات الصلاة وبدء التتبع.
            </p>
            <p
              style={{
                margin: 0,
                fontSize: "0.8125rem",
                color: "#9a928a",
              }}
            >
              من الإعدادات &larr; الموقع
            </p>
          </div>
        )}
      </div>

      {/* Prayer Status */}
      {hasLocation && (
        <div style={{ padding: "1rem 1.25rem 0" }}>
          <div
            style={{
              backgroundColor: "#fff",
              borderRadius: 18,
              overflow: "hidden",
              border: "1px solid #e8e3da",
              boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
            }}
          >
            {prayerRows.map((row, idx) => {
              const cfg = STATUS_CONFIG[row.status];
              return (
                <button
                  key={row.name}
                  onClick={() => handlePrayerTap(row.name)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.8125rem 1rem",
                    border: "none",
                    borderTop: idx > 0 ? "1px solid #f4f2ee" : "none",
                    backgroundColor: row.isNext
                      ? "rgba(45, 106, 79, 0.03)"
                      : "#fff",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "background-color 0.1s",
                    minHeight: 52,
                  }}
                  onTouchStart={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor =
                      "#f9f8f6";
                  }}
                  onTouchEnd={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = row.isNext
                      ? "rgba(45, 106, 79, 0.03)"
                      : "#fff";
                  }}
                >
                  {/* Right: indicator + name */}
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        backgroundColor: cfg.dot,
                        border: row.status === "NOT_RECORDED" ? "1.5px solid #d1cdc8" : "none",
                        flexShrink: 0,
                        boxSizing: "border-box",
                      }}
                    />
                    <div>
                      <span
                        style={{
                          fontSize: "0.9375rem",
                          fontWeight: row.isNext ? 600 : 500,
                          color: "#1a1714",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        {row.nameAr}
                        {row.isNext && (
                          <span
                            style={{
                              fontSize: "0.625rem",
                              backgroundColor: "#2d6a4f",
                              color: "#fff",
                              borderRadius: 4,
                              padding: "0.1rem 0.4rem",
                              fontWeight: 600,
                              letterSpacing: "0.02em",
                            }}
                          >
                            قادمة
                          </span>
                        )}
                      </span>
                      <span
                        style={{
                          display: "block",
                          fontSize: "0.75rem",
                          color: "#9a928a",
                          direction: "ltr",
                          textAlign: "right",
                          marginTop: "0.0625rem",
                        }}
                      >
                        {row.time}
                      </span>
                    </div>
                  </div>

                  {/* Left: status chip */}
                  <span
                    style={{
                      fontSize: "0.75rem",
                      color: cfg.color,
                      backgroundColor: cfg.bg,
                      padding: "0.25rem 0.625rem",
                      borderRadius: 20,
                      fontWeight: 500,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {cfg.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Prayer Status Sheet */}
      <BottomSheet
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={selectedPrayer ? `صلاة ${PRAYER_NAMES_AR[selectedPrayer]}` : ""}
      >
        <div style={{ padding: "1.25rem" }}>
          <p
            style={{
              margin: "0 0 1rem",
              fontSize: "0.875rem",
              color: "#5a5450",
              lineHeight: 1.6,
            }}
          >
            سجّل كيف أدّيت هذه الصلاة. عدم التسجيل لا يعني التقصير.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {STATUS_OPTIONS.map((status) => {
              const cfg = STATUS_CONFIG[status];
              const isSelected =
                selectedPrayer &&
                getPrayerStatusFromStore(prayers, selectedPrayer) === status;
              return (
                <button
                  key={status}
                  onClick={() => handleSetStatus(status)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.875rem",
                    padding: "0.875rem 1rem",
                    borderRadius: 14,
                    border: `1.5px solid ${isSelected ? cfg.color : "#e8e3da"}`,
                    backgroundColor: isSelected ? cfg.bg : "#fff",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "all 0.15s",
                    width: "100%",
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      backgroundColor: cfg.bg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1rem",
                      color: cfg.color,
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {STATUS_ICONS[status]}
                  </div>
                  <span
                    style={{
                      fontSize: "0.9375rem",
                      fontWeight: isSelected ? 600 : 500,
                      color: isSelected ? cfg.color : "#1a1714",
                      flex: 1,
                      textAlign: "right",
                    }}
                  >
                    {cfg.label}
                  </span>
                  {isSelected && (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="8" fill={cfg.color} />
                      <path
                        d="M4.5 8L7 10.5L11.5 6"
                        stroke="white"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </BottomSheet>
    </>
  );
}
