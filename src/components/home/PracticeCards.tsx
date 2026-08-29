"use client";

import { useState } from "react";
import { useAppStore, ISTIGHFAR_TARGET, SALAWAT_TARGET } from "@/store/appStore";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CounterSheet } from "./CounterSheet";
import { SleepAdhkarSheet } from "./SleepAdhkarSheet";
import { DailyReviewSheet } from "./DailyReviewSheet";
import type { PracticeType } from "@/lib/types";

interface PracticeCardDef {
  type: PracticeType;
  titleAr: string;
  icon: string;
  kind: "counter" | "boolean" | "sleep_adhkar" | "review";
  target?: number;
  increments?: number[];
  subtitle?: string;
  accentColor?: string;
}

const PRACTICES: PracticeCardDef[] = [
  {
    type: "istighfar",
    titleAr: "الاستغفار",
    icon: "🤲",
    kind: "counter",
    target: ISTIGHFAR_TARGET,
    increments: [1, 10, 33],
    subtitle: "أستغفر الله",
    accentColor: "#2d6a4f",
  },
  {
    type: "salawat",
    titleAr: "الصلاة على النبي",
    icon: "☪️",
    kind: "counter",
    target: SALAWAT_TARGET,
    increments: [1, 5, 10],
    subtitle: "اللهم صل على سيدنا محمد",
    accentColor: "#1b4332",
  },
  {
    type: "quran",
    titleAr: "القرآن",
    icon: "📖",
    kind: "boolean",
    subtitle: "قرأت اليوم",
    accentColor: "#2d6a4f",
  },
  {
    type: "dua",
    titleAr: "الدعاء",
    icon: "🌿",
    kind: "boolean",
    subtitle: "دعاء اليوم",
    accentColor: "#2d6a4f",
  },
  {
    type: "witr",
    titleAr: "صلاة الوتر",
    icon: "🕌",
    kind: "boolean",
    subtitle: "وتر الليلة",
    accentColor: "#2d6a4f",
  },
  {
    type: "duha",
    titleAr: "صلاة الضحى",
    icon: "☀️",
    kind: "boolean",
    subtitle: "الضحى اليوم",
    accentColor: "#c9a227",
  },
  {
    type: "sleep_adhkar",
    titleAr: "أذكار النوم",
    icon: "🌙",
    kind: "sleep_adhkar",
    subtitle: "٣٣ · ٣٣ · ٣٤",
    accentColor: "#1b4332",
  },
  {
    type: "daily_review",
    titleAr: "مراجعة اليوم",
    icon: "✍️",
    kind: "review",
    subtitle: "تأمل قصير",
    accentColor: "#5a5450",
  },
];

export function PracticeCards() {
  const { practices, sleepAdhkar, dailyReview, setBooleanPractice } =
    useAppStore();
  const [openSheet, setOpenSheet] = useState<PracticeType | null>(null);

  const getStatus = (card: PracticeCardDef) => {
    if (card.kind === "counter") {
      const p = practices.find((pr) => pr.type === card.type);
      const val = p?.value ?? 0;
      return { done: val >= (card.target ?? 1), value: val };
    }
    if (card.kind === "boolean") {
      const p = practices.find((pr) => pr.type === card.type);
      return { done: (p?.value ?? 0) > 0, value: p?.value ?? 0 };
    }
    if (card.kind === "sleep_adhkar") {
      return { done: sleepAdhkar?.completed ?? false, value: 0 };
    }
    if (card.kind === "review") {
      return { done: !!dailyReview, value: 0 };
    }
    return { done: false, value: 0 };
  };

  const handleCardTap = async (card: PracticeCardDef) => {
    if (card.kind === "boolean") {
      const current = getStatus(card);
      await setBooleanPractice(card.type, !current.done);
      return;
    }
    setOpenSheet(card.type);
  };

  const donePractices = PRACTICES.filter((c) => getStatus(c).done).length;

  return (
    <>
      {/* Section header */}
      <div
        style={{
          padding: "1.375rem 1.25rem 0.875rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <h3
            style={{
              margin: 0,
              fontSize: "1rem",
              fontWeight: 700,
              color: "#1a1714",
            }}
          >
            ورد اليوم
          </h3>
          <p style={{ margin: 0, fontSize: "0.75rem", color: "#9a928a", marginTop: "0.125rem" }}>
            {donePractices === 0
              ? "لم تبدأ بعد"
              : donePractices === PRACTICES.length
              ? "أتممت وردك 🤍"
              : `${donePractices} من ${PRACTICES.length} مكتملة`}
          </p>
        </div>

        {/* Progress dots */}
        <div style={{ display: "flex", gap: 4 }}>
          {PRACTICES.map((c, i) => {
            const done = getStatus(c).done;
            return (
              <div
                key={i}
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  backgroundColor: done ? "#2d6a4f" : "#e8e3da",
                  transition: "background-color 0.3s",
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Cards grid */}
      <div
        style={{
          padding: "0 1.25rem",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "0.6875rem",
        }}
      >
        {PRACTICES.map((card, idx) => {
          const { done, value } = getStatus(card);
          return (
            <PracticeCard
              key={card.type}
              card={card}
              done={done}
              value={value}
              onTap={() => handleCardTap(card)}
              animDelay={idx * 0.04}
            />
          );
        })}
      </div>

      {/* Counter sheets */}
      {PRACTICES.filter((c) => c.kind === "counter").map((card) => (
        <BottomSheet
          key={card.type}
          isOpen={openSheet === card.type}
          onClose={() => setOpenSheet(null)}
          title={card.titleAr}
        >
          <CounterSheet
            type={card.type}
            title={card.titleAr}
            target={card.target!}
            subtitle={card.subtitle}
            increments={card.increments}
            onClose={() => setOpenSheet(null)}
          />
        </BottomSheet>
      ))}

      {/* Sleep adhkar sheet */}
      <BottomSheet
        isOpen={openSheet === "sleep_adhkar"}
        onClose={() => setOpenSheet(null)}
        title="أذكار النوم"
      >
        <SleepAdhkarSheet />
      </BottomSheet>

      {/* Daily review sheet */}
      <BottomSheet
        isOpen={openSheet === "daily_review"}
        onClose={() => setOpenSheet(null)}
        title="مراجعة اليوم"
        tall
      >
        <DailyReviewSheet onClose={() => setOpenSheet(null)} />
      </BottomSheet>
    </>
  );
}

function PracticeCard({
  card,
  done,
  value,
  onTap,
  animDelay,
}: {
  card: PracticeCardDef;
  done: boolean;
  value: number;
  onTap: () => void;
  animDelay: number;
}) {
  const isCounter = card.kind === "counter";
  const pct =
    isCounter && card.target ? Math.min(Math.round((value / card.target) * 100), 100) : 0;

  return (
    <button
      onClick={onTap}
      style={{
        backgroundColor: done ? "#f0fdf4" : "#fff",
        border: `1px solid ${done ? "#b7e4c7" : "#e8e3da"}`,
        borderRadius: 18,
        padding: "1rem 0.875rem",
        cursor: "pointer",
        fontFamily: "inherit",
        textAlign: "right",
        position: "relative",
        overflow: "hidden",
        transition: "transform 0.1s, box-shadow 0.15s",
        boxShadow: done
          ? "0 2px 8px rgba(45, 106, 79, 0.1)"
          : "0 1px 4px rgba(0,0,0,0.04)",
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
        minHeight: 108,
      }}
      onTouchStart={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "scale(0.97)";
        (e.currentTarget as HTMLElement).style.boxShadow = "0 1px 2px rgba(0,0,0,0.06)";
      }}
      onTouchEnd={(e) => {
        (e.currentTarget as HTMLElement).style.transform = "scale(1)";
        (e.currentTarget as HTMLElement).style.boxShadow = done
          ? "0 2px 8px rgba(45, 106, 79, 0.1)"
          : "0 1px 4px rgba(0,0,0,0.04)";
      }}
    >
      {/* Done checkmark badge */}
      {done && (
        <div
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            width: 22,
            height: 22,
            borderRadius: "50%",
            backgroundColor: "#2d6a4f",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="11" height="8" viewBox="0 0 11 8" fill="none">
            <path
              d="M1 4L4 7L10 1"
              stroke="white"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* Icon */}
      <span
        style={{
          fontSize: "1.5rem",
          lineHeight: 1,
          filter: done ? "none" : "none",
        }}
      >
        {card.icon}
      </span>

      {/* Title */}
      <p
        style={{
          margin: 0,
          fontSize: "0.875rem",
          fontWeight: 600,
          color: done ? "#1a4f36" : "#1a1714",
          lineHeight: 1.3,
        }}
      >
        {card.titleAr}
      </p>

      {/* Progress / status */}
      <div style={{ marginTop: "auto" }}>
        {isCounter && card.target ? (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.3rem",
              }}
            >
              <span
                style={{
                  fontSize: "0.6875rem",
                  color: done ? "#2d6a4f" : "#9a928a",
                  fontWeight: done ? 600 : 400,
                }}
              >
                {done ? "مكتمل" : `${value} / ${card.target}`}
              </span>
              {!done && (
                <span
                  style={{
                    fontSize: "0.6875rem",
                    color: "#b5b0aa",
                  }}
                >
                  {pct}٪
                </span>
              )}
            </div>
            <div
              style={{
                height: 3,
                backgroundColor: "#e8e3da",
                borderRadius: 2,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${pct}%`,
                  backgroundColor: done ? "#2d6a4f" : "#95c9a8",
                  borderRadius: 2,
                  transition: "width 0.5s ease",
                }}
              />
            </div>
          </div>
        ) : (
          <span
            style={{
              fontSize: "0.75rem",
              color: done ? "#2d6a4f" : "#b5b0aa",
              fontWeight: done ? 600 : 400,
            }}
          >
            {done
              ? "✓ تم اليوم"
              : card.kind === "boolean"
              ? "اضغط للتسجيل"
              : "اضغط للفتح"}
          </span>
        )}
      </div>
    </button>
  );
}
