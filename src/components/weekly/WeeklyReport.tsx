"use client";

import { useState, useEffect } from "react";
import {
  getCurrentWeekRange,
  getPreviousWeekRange,
  getWeekDates,
  getWeekStart,
} from "@/lib/weekUtils";
import {
  getPrayersForRange,
  getPracticesForRange,
  getSleepAdhkarForRange,
  getDB,
} from "@/lib/db";
import { PRAYER_ORDER, PRAYER_NAMES_AR } from "@/lib/prayerCalculation";
import { ISTIGHFAR_TARGET, SALAWAT_TARGET } from "@/store/appStore";
import type { PrayerRecord, PracticeRecord, SleepAdhkarRecord } from "@/lib/types";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { DailyReviewRecord } from "@/lib/types";

interface WeekData {
  prayers: PrayerRecord[];
  practices: PracticeRecord[];
  sleepAdhkar: SleepAdhkarRecord[];
  reviews: DailyReviewRecord[];
  weekDates: string[];
  start: string;
  end: string;
}

function computeScores(data: WeekData) {
  const { prayers, practices, sleepAdhkar, weekDates } = data;
  const days = 7;

  // Prayer score: completions / (5 * 7)
  const prayerCompletions = prayers.filter(
    (p) => p.status === "ON_TIME" || p.status === "ON_TIME_JAMAAH" || p.status === "LATE"
  ).length;
  const prayerScore = Math.round((prayerCompletions / (5 * days)) * 100);

  // Istighfar: days with target reached
  const istighfarDays = weekDates.filter((d) => {
    const p = practices.find((pr) => pr.date === d && pr.type === "istighfar");
    return (p?.value ?? 0) >= ISTIGHFAR_TARGET;
  }).length;

  // Salawat: days with target reached
  const salawatDays = weekDates.filter((d) => {
    const p = practices.find((pr) => pr.date === d && pr.type === "salawat");
    return (p?.value ?? 0) >= SALAWAT_TARGET;
  }).length;

  // Boolean practices
  const quranDays = weekDates.filter((d) =>
    practices.some((p) => p.date === d && p.type === "quran" && p.value > 0)
  ).length;

  const duaDays = weekDates.filter((d) =>
    practices.some((p) => p.date === d && p.type === "dua" && p.value > 0)
  ).length;

  const witrDays = weekDates.filter((d) =>
    practices.some((p) => p.date === d && p.type === "witr" && p.value > 0)
  ).length;

  const duhaDays = weekDates.filter((d) =>
    practices.some((p) => p.date === d && p.type === "duha" && p.value > 0)
  ).length;

  const sleepDays = sleepAdhkar.filter((s) => s.completed).length;

  const reviewDays = data.reviews ? data.reviews.filter((r) =>
    weekDates.includes(r.date)
  ).length : 0;

  return {
    prayerScore,
    prayerCompletions,
    istighfarDays,
    salawatDays,
    quranDays,
    duaDays,
    witrDays,
    duhaDays,
    sleepDays,
    reviewDays,
    days,
  };
}

function getInsights(scores: ReturnType<typeof computeScores>) {
  const groups = [
    { name: "الصلاة", score: scores.prayerScore, type: "percentage" },
    {
      name: "الاستغفار",
      score: Math.round((scores.istighfarDays / scores.days) * 100),
      type: "days",
    },
    {
      name: "الصلاة على النبي",
      score: Math.round((scores.salawatDays / scores.days) * 100),
      type: "days",
    },
    {
      name: "القرآن",
      score: Math.round((scores.quranDays / scores.days) * 100),
      type: "days",
    },
    {
      name: "الدعاء",
      score: Math.round((scores.duaDays / scores.days) * 100),
      type: "days",
    },
    {
      name: "الوتر",
      score: Math.round((scores.witrDays / scores.days) * 100),
      type: "days",
    },
    {
      name: "الضحى",
      score: Math.round((scores.duhaDays / scores.days) * 100),
      type: "days",
    },
    {
      name: "أذكار النوم",
      score: Math.round((scores.sleepDays / scores.days) * 100),
      type: "days",
    },
  ];

  const sorted = [...groups].sort((a, b) => b.score - a.score);
  const strongest = sorted[0];
  const needsAttention = sorted[sorted.length - 1];

  return { strongest, needsAttention };
}

export function WeeklyReport() {
  const [weekOffset, setWeekOffset] = useState(0); // 0 = current, -1 = previous
  const [data, setData] = useState<WeekData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const range =
          weekOffset === 0 ? getCurrentWeekRange() : getPreviousWeekRange();

        const weekStart = getWeekStart(new Date(range.start + "T00:00:00"));
        const weekDates = getWeekDates(weekStart);

        const db = await getDB();
        const allReviews = await db.getAll("dailyReviews" as never) as DailyReviewRecord[];
        const reviews = allReviews.filter(
          (r) => r.date >= range.start && r.date <= range.end
        );

        const [prayers, practices, sleepAdhkar] = await Promise.all([
          getPrayersForRange(range.start, range.end),
          getPracticesForRange(range.start, range.end),
          getSleepAdhkarForRange(range.start, range.end),
        ]);

        setData({ prayers, practices, sleepAdhkar, reviews, weekDates, ...range });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [weekOffset]);

  const scores = data ? computeScores(data) : null;
  const insights = scores ? getInsights(scores) : null;

  const weekLabel =
    weekOffset === 0 ? "هذا الأسبوع" : "الأسبوع الماضي";

  return (
    <div
      style={{
        minHeight: "100%",
        paddingBottom: "2rem",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "1.5rem 1.25rem 1rem",
          borderBottom: "1px solid #e8e3da",
        }}
      >
        <h1
          style={{
            margin: "0 0 0.25rem",
            fontSize: "1.5rem",
            fontWeight: 700,
            color: "#1a1714",
          }}
        >
          ملخص أسبوعك
        </h1>

        {/* Week nav */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            marginTop: "0.75rem",
          }}
        >
          <button
            onClick={() => setWeekOffset(Math.max(weekOffset - 1, -1))}
            disabled={weekOffset <= -1}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              backgroundColor: weekOffset <= -1 ? "#f4f2ee" : "#fff",
              border: "1px solid #e8e3da",
              cursor: weekOffset <= -1 ? "default" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: weekOffset <= -1 ? "#d1cdc8" : "#5a5450",
            }}
          >
            <ChevronRight size={16} />
          </button>

          <span
            style={{
              flex: 1,
              textAlign: "center",
              fontSize: "0.9375rem",
              fontWeight: 600,
              color: "#1a1714",
            }}
          >
            {weekLabel}
            {data && (
              <span
                style={{
                  display: "block",
                  fontSize: "0.75rem",
                  color: "#9a928a",
                  fontWeight: 400,
                  marginTop: "0.125rem",
                }}
              >
                {data.start} — {data.end}
              </span>
            )}
          </span>

          <button
            onClick={() => setWeekOffset(Math.min(weekOffset + 1, 0))}
            disabled={weekOffset >= 0}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              backgroundColor: weekOffset >= 0 ? "#f4f2ee" : "#fff",
              border: "1px solid #e8e3da",
              cursor: weekOffset >= 0 ? "default" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: weekOffset >= 0 ? "#d1cdc8" : "#5a5450",
            }}
          >
            <ChevronLeft size={16} />
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : scores ? (
        <div style={{ padding: "1.25rem" }}>
          {/* Prayer grid */}
          <SectionTitle>الصلوات</SectionTitle>
          <PrayerWeekGrid
            prayers={data?.prayers ?? []}
            weekDates={data?.weekDates ?? []}
          />

          {/* Practices overview */}
          <SectionTitle style={{ marginTop: "1.5rem" }}>الممارسات</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
            <PracticeRow
              icon="🤲"
              label="الاستغفار"
              days={scores.istighfarDays}
              total={scores.days}
            />
            <PracticeRow
              icon="☪️"
              label="الصلاة على النبي"
              days={scores.salawatDays}
              total={scores.days}
            />
            <PracticeRow
              icon="📖"
              label="القرآن"
              days={scores.quranDays}
              total={scores.days}
            />
            <PracticeRow
              icon="🌿"
              label="الدعاء"
              days={scores.duaDays}
              total={scores.days}
            />
            <PracticeRow
              icon="🕌"
              label="الوتر"
              days={scores.witrDays}
              total={scores.days}
            />
            <PracticeRow
              icon="☀️"
              label="الضحى"
              days={scores.duhaDays}
              total={scores.days}
            />
            <PracticeRow
              icon="🌙"
              label="أذكار النوم"
              days={scores.sleepDays}
              total={scores.days}
            />
          </div>

          {/* Insights */}
          {insights && (
            <>
              <SectionTitle style={{ marginTop: "1.5rem" }}>تأملات الأسبوع</SectionTitle>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                }}
              >
                <InsightCard
                  icon="✨"
                  title="أقوى جانب هذا الأسبوع"
                  content={insights.strongest.name}
                  color="#2d6a4f"
                  bg="#d8f3dc"
                />
                <InsightCard
                  icon="🌱"
                  title="جانب يحتاج مساحة أكبر"
                  content={`قد يكون ${insights.needsAttention.name} بحاجة إلى مساحة أكبر هذا الأسبوع.`}
                  color="#c9a227"
                  bg="#fdf3d7"
                />
                <InsightCard
                  icon="🎯"
                  title="تركيز الأسبوع القادم"
                  content={`ركّز هذا الأسبوع على ${insights.needsAttention.name} وابدأ بخطوة صغيرة.`}
                  color="#5a5450"
                  bg="#f4f2ee"
                />
              </div>
            </>
          )}
        </div>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}

function PrayerWeekGrid({
  prayers,
  weekDates,
}: {
  prayers: PrayerRecord[];
  weekDates: string[];
}) {
  const DAY_LABELS = ["سبت", "احد", "اثنين", "ثلاثاء", "اربعاء", "خميس", "جمعه"];

  const getStatus = (date: string, prayer: string) => {
    const record = prayers.find((p) => p.date === date && p.prayer === prayer);
    if (!record) return "NOT_RECORDED";
    return record.status;
  };

  const statusColor = (status: string) => {
    if (status === "ON_TIME_JAMAAH" || status === "ON_TIME") return "#2d6a4f";
    if (status === "LATE") return "#c9a227";
    if (status === "MISSED") return "#e8e3da";
    return "#f4f2ee";
  };

  return (
    <div
      style={{
        backgroundColor: "#fff",
        borderRadius: 16,
        border: "1px solid #e8e3da",
        overflow: "hidden",
      }}
    >
      {/* Header row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "80px repeat(7, 1fr)",
          padding: "0.625rem 0.75rem",
          backgroundColor: "#f4f2ee",
          borderBottom: "1px solid #e8e3da",
        }}
      >
        <span style={{ fontSize: "0.75rem", color: "#9a928a" }}>الصلاة</span>
        {DAY_LABELS.map((d, i) => (
          <span
            key={i}
            style={{
              fontSize: "0.75rem",
              color: "#9a928a",
              textAlign: "center",
            }}
          >
            {d}
          </span>
        ))}
      </div>

      {/* Prayer rows */}
      {PRAYER_ORDER.map((prayer, pidx) => (
        <div
          key={prayer}
          style={{
            display: "grid",
            gridTemplateColumns: "80px repeat(7, 1fr)",
            padding: "0.5rem 0.75rem",
            borderBottom:
              pidx < PRAYER_ORDER.length - 1 ? "1px solid #f4f2ee" : "none",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: "0.8125rem",
              color: "#5a5450",
              fontWeight: 500,
            }}
          >
            {PRAYER_NAMES_AR[prayer]}
          </span>
          {weekDates.map((date, di) => {
            const status = getStatus(date, prayer);
            const color = statusColor(status);
            return (
              <div
                key={di}
                style={{ display: "flex", justifyContent: "center" }}
              >
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    backgroundColor: color,
                    border:
                      status === "NOT_RECORDED"
                        ? "1.5px solid #e8e3da"
                        : "none",
                  }}
                />
              </div>
            );
          })}
        </div>
      ))}

      {/* Legend */}
      <div
        style={{
          display: "flex",
          gap: "1rem",
          padding: "0.625rem 0.75rem",
          backgroundColor: "#f9f8f6",
          borderTop: "1px solid #e8e3da",
          flexWrap: "wrap",
        }}
      >
        {[
          { color: "#2d6a4f", label: "في الوقت" },
          { color: "#c9a227", label: "متأخرًا" },
          { color: "#e8e3da", label: "لم يُسجَّل" },
        ].map((item) => (
          <div
            key={item.label}
            style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor: item.color,
              }}
            />
            <span style={{ fontSize: "0.75rem", color: "#9a928a" }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PracticeRow({
  icon,
  label,
  days,
  total,
}: {
  icon: string;
  label: string;
  days: number;
  total: number;
}) {
  const pct = Math.round((days / total) * 100);
  const color = pct >= 70 ? "#2d6a4f" : pct >= 40 ? "#c9a227" : "#9a928a";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.875rem",
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: "0.875rem 1rem",
        border: "1px solid #e8e3da",
      }}
    >
      <span style={{ fontSize: "1.125rem" }}>{icon}</span>
      <div style={{ flex: 1 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "0.375rem",
          }}
        >
          <span
            style={{
              fontSize: "0.875rem",
              fontWeight: 500,
              color: "#1a1714",
            }}
          >
            {label}
          </span>
          <span
            style={{
              fontSize: "0.8125rem",
              fontWeight: 600,
              color,
            }}
          >
            {days} / {total}
          </span>
        </div>
        <div
          style={{
            height: 4,
            backgroundColor: "#e8e3da",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${pct}%`,
              backgroundColor: color,
              borderRadius: 2,
              transition: "width 0.6s ease",
            }}
          />
        </div>
      </div>
    </div>
  );
}

function InsightCard({
  icon,
  title,
  content,
  color,
  bg,
}: {
  icon: string;
  title: string;
  content: string;
  color: string;
  bg: string;
}) {
  return (
    <div
      style={{
        backgroundColor: bg,
        borderRadius: 14,
        padding: "1rem",
        border: `1px solid ${color}22`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          marginBottom: "0.375rem",
        }}
      >
        <span>{icon}</span>
        <span
          style={{
            fontSize: "0.8125rem",
            fontWeight: 600,
            color,
          }}
        >
          {title}
        </span>
      </div>
      <p
        style={{
          margin: 0,
          fontSize: "0.9375rem",
          color: "#1a1714",
          lineHeight: 1.5,
          fontWeight: 500,
        }}
      >
        {content}
      </p>
    </div>
  );
}

function SectionTitle({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <h3
      style={{
        margin: "0 0 0.75rem",
        fontSize: "0.9375rem",
        fontWeight: 600,
        color: "#1a1714",
        ...style,
      }}
    >
      {children}
    </h3>
  );
}

function LoadingSkeleton() {
  return (
    <div style={{ padding: "1.25rem" }}>
      {[...Array(4)].map((_, i) => (
        <div
          key={i}
          style={{
            height: 56,
            backgroundColor: "#f4f2ee",
            borderRadius: 12,
            marginBottom: "0.75rem",
            animation: "pulse-soft 1.5s ease-in-out infinite",
          }}
        />
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div
      style={{
        padding: "3rem 2rem",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>📋</div>
      <p
        style={{
          fontSize: "1rem",
          fontWeight: 600,
          color: "#1a1714",
          margin: "0 0 0.5rem",
        }}
      >
        لا توجد بيانات بعد
      </p>
      <p style={{ fontSize: "0.875rem", color: "#9a928a", margin: 0 }}>
        ابدأ بتسجيل صلواتك وأذكارك اليومية
      </p>
    </div>
  );
}
