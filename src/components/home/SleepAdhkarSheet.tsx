"use client";

import { useAppStore } from "@/store/appStore";
import { ProgressRing } from "@/components/ui/ProgressRing";
import {
  SLEEP_SUBHANA_TARGET,
  SLEEP_ALHAMDULILLAH_TARGET,
  SLEEP_ALLAHU_AKBAR_TARGET,
} from "@/store/appStore";

const ADHKAR = [
  {
    key: "subhana" as const,
    text: "سبحان الله",
    target: SLEEP_SUBHANA_TARGET,
  },
  {
    key: "alhamdulillah" as const,
    text: "الحمد لله",
    target: SLEEP_ALHAMDULILLAH_TARGET,
  },
  {
    key: "allahuAkbar" as const,
    text: "الله أكبر",
    target: SLEEP_ALLAHU_AKBAR_TARGET,
  },
];

export function SleepAdhkarSheet() {
  const { sleepAdhkar, incrementSleepAdhkar, resetSleepAdhkar } = useAppStore();

  const values = {
    subhana: sleepAdhkar?.subhana ?? 0,
    alhamdulillah: sleepAdhkar?.alhamdulillah ?? 0,
    allahuAkbar: sleepAdhkar?.allahuAkbar ?? 0,
  };

  const isComplete = sleepAdhkar?.completed ?? false;

  return (
    <div style={{ padding: "1rem 1.25rem 1.5rem" }}>
      {isComplete ? (
        <div
          style={{
            textAlign: "center",
            padding: "2rem 1rem",
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              backgroundColor: "#d8f3dc",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1rem",
              fontSize: "1.75rem",
            }}
          >
            🌙
          </div>
          <h3
            style={{
              margin: "0 0 0.5rem",
              fontSize: "1.25rem",
              fontWeight: 700,
              color: "#1a1714",
            }}
          >
            ما شاء الله
          </h3>
          <p
            style={{
              margin: "0 0 1.5rem",
              color: "#5a5450",
              fontSize: "0.9375rem",
            }}
          >
            أتممت أذكار النوم
          </p>
          <button
            onClick={resetSleepAdhkar}
            style={{
              padding: "0.625rem 1.5rem",
              backgroundColor: "#f4f2ee",
              color: "#5a5450",
              border: "1px solid #e8e3da",
              borderRadius: 10,
              fontSize: "0.875rem",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            إعادة
          </button>
        </div>
      ) : (
        <div>
          <p
            style={{
              margin: "0 0 1.25rem",
              fontSize: "0.875rem",
              color: "#5a5450",
              lineHeight: 1.6,
            }}
          >
            اقرأ كلًا من هذه الأذكار قبل النوم.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {ADHKAR.map((dhikr) => {
              const val = values[dhikr.key];
              const done = val >= dhikr.target;
              return (
                <div
                  key={dhikr.key}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1rem",
                    backgroundColor: done ? "#f0fdf4" : "#fff",
                    borderRadius: 14,
                    padding: "1rem",
                    border: `1px solid ${done ? "#d8f3dc" : "#e8e3da"}`,
                    transition: "all 0.2s",
                  }}
                >
                  {/* Ring */}
                  <ProgressRing
                    value={val}
                    max={dhikr.target}
                    size={52}
                    strokeWidth={4}
                    color={done ? "#2d6a4f" : "#2d6a4f"}
                    trackColor="#e8e3da"
                  >
                    <span
                      style={{
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        color: done ? "#2d6a4f" : "#1a1714",
                      }}
                    >
                      {done ? "✓" : val}
                    </span>
                  </ProgressRing>

                  {/* Text */}
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "1.0625rem",
                        fontWeight: 600,
                        color: "#1a1714",
                      }}
                    >
                      {dhikr.text}
                    </p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.8125rem",
                        color: "#9a928a",
                      }}
                    >
                      {val} / {dhikr.target}
                    </p>
                  </div>

                  {/* Tap button */}
                  {!done && (
                    <button
                      onClick={() => incrementSleepAdhkar(dhikr.key, 1)}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        backgroundColor: "#2d6a4f",
                        color: "#fff",
                        border: "none",
                        fontSize: "1.25rem",
                        cursor: "pointer",
                        fontFamily: "inherit",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      +
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
