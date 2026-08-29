"use client";

import { useState, useCallback } from "react";
import { useAppStore } from "@/store/appStore";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { RotateCcw } from "lucide-react";
import type { PracticeType } from "@/lib/types";

interface CounterSheetProps {
  type: PracticeType;
  title: string;
  target: number;
  subtitle?: string;
  increments?: number[];
  onClose: () => void;
}

export function CounterSheet({
  type,
  title,
  target,
  subtitle,
  increments = [1, 10, 33],
  onClose,
}: CounterSheetProps) {
  const { practices, incrementPractice, undoPractice } = useAppStore();
  const [bumpKey, setBumpKey] = useState(0);
  const [pressing, setPressing] = useState(false);

  const current = practices.find((p) => p.type === type);
  const value = current?.value ?? 0;
  const lastIncrement = current?.lastIncrement ?? 0;
  const isComplete = value >= target;

  const percentage = Math.min(Math.round((value / target) * 100), 100);

  const handleIncrement = useCallback(
    async (amount: number) => {
      if (isComplete) return;
      await incrementPractice(type, amount);
      setBumpKey((k) => k + 1);
    },
    [type, incrementPractice, isComplete]
  );

  const handleUndo = useCallback(async () => {
    await undoPractice(type);
    setBumpKey((k) => k + 1);
  }, [type, undoPractice]);

  // Format large numbers with Arabic numerals feel
  const displayValue = value.toLocaleString("ar-SA");
  const displayTarget = target.toLocaleString("ar-SA");

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "0.5rem 1.5rem 1rem",
      }}
    >
      {/* Progress ring + counter */}
      <div style={{ marginBottom: "1.25rem" }}>
        <ProgressRing
          value={value}
          max={target}
          size={176}
          strokeWidth={10}
          color={isComplete ? "#2d6a4f" : "#2d6a4f"}
          trackColor="#e8e3da"
        >
          <div style={{ textAlign: "center" }}>
            <p
              key={bumpKey}
              style={{
                margin: 0,
                fontSize: "2.75rem",
                fontWeight: 700,
                color: "#1a1714",
                lineHeight: 1,
                animation:
                  bumpKey > 0 ? "countBump 0.22s ease-out" : "none",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {value}
            </p>
            <p
              style={{
                margin: "0.25rem 0 0",
                fontSize: "0.75rem",
                color: "#9a928a",
                fontWeight: 500,
              }}
            >
              من {target}
            </p>
          </div>
        </ProgressRing>
      </div>

      {/* Title + subtitle */}
      <h2
        style={{
          margin: "0 0 0.25rem",
          fontSize: "1.25rem",
          fontWeight: 700,
          color: "#1a1714",
          textAlign: "center",
        }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          style={{
            margin: "0 0 0.75rem",
            fontSize: "0.875rem",
            color: "#5a5450",
            textAlign: "center",
            fontStyle: "italic",
          }}
        >
          {subtitle}
        </p>
      )}

      {/* Percentage pill */}
      <div
        style={{
          backgroundColor: isComplete ? "#d8f3dc" : "#f4f2ee",
          borderRadius: 20,
          padding: "0.25rem 1rem",
          marginBottom: "1.5rem",
          transition: "background-color 0.3s",
        }}
      >
        <span
          style={{
            fontSize: "0.875rem",
            fontWeight: 600,
            color: isComplete ? "#2d6a4f" : "#5a5450",
          }}
        >
          {isComplete ? "✓ اكتملت الجلسة" : `${percentage}٪ مكتمل`}
        </span>
      </div>

      {/* Main +1 big button */}
      <button
        onClick={() => handleIncrement(1)}
        onTouchStart={() => setPressing(true)}
        onTouchEnd={() => setPressing(false)}
        onTouchCancel={() => setPressing(false)}
        disabled={isComplete}
        style={{
          width: "100%",
          height: 68,
          backgroundColor: isComplete ? "#d8f3dc" : pressing ? "#245a42" : "#2d6a4f",
          color: isComplete ? "#2d6a4f" : "#fff",
          border: "none",
          borderRadius: 18,
          fontSize: "1.5rem",
          fontWeight: 700,
          cursor: isComplete ? "default" : "pointer",
          fontFamily: "inherit",
          marginBottom: "0.75rem",
          transition: "all 0.1s",
          boxShadow: isComplete
            ? "none"
            : pressing
            ? "0 2px 8px rgba(45, 106, 79, 0.2)"
            : "0 4px 16px rgba(45, 106, 79, 0.3)",
          transform: pressing ? "scale(0.97)" : "scale(1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.375rem",
        }}
      >
        {isComplete ? (
          <span>✓ اكتمل</span>
        ) : (
          <>
            <span style={{ fontSize: "1.125rem", opacity: 0.8 }}>+</span>
            <span>١</span>
          </>
        )}
      </button>

      {/* Quick increment buttons */}
      {!isComplete && (
        <div
          style={{
            display: "flex",
            gap: "0.625rem",
            width: "100%",
            marginBottom: "0.75rem",
          }}
        >
          {increments
            .filter((n) => n !== 1)
            .map((amount) => (
              <button
                key={amount}
                onClick={() => handleIncrement(amount)}
                style={{
                  flex: 1,
                  height: 52,
                  backgroundColor: "#f4f2ee",
                  color: "#1a1714",
                  border: "1px solid #e8e3da",
                  borderRadius: 14,
                  fontSize: "1rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  transition: "all 0.1s",
                }}
                onTouchStart={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "#e8e3da";
                  (e.currentTarget as HTMLElement).style.transform = "scale(0.97)";
                }}
                onTouchEnd={(e) => {
                  (e.currentTarget as HTMLElement).style.backgroundColor = "#f4f2ee";
                  (e.currentTarget as HTMLElement).style.transform = "scale(1)";
                }}
              >
                +{amount}
              </button>
            ))}
        </div>
      )}

      {/* Undo button */}
      {value > 0 && (
        <button
          onClick={handleUndo}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.375rem",
            padding: "0.625rem 1.25rem",
            backgroundColor: "transparent",
            color: "#9a928a",
            border: "none",
            borderRadius: 10,
            fontSize: "0.8125rem",
            fontWeight: 500,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          <RotateCcw size={14} />
          تراجع
          {lastIncrement > 0 && (
            <span
              style={{
                backgroundColor: "#f4f2ee",
                color: "#5a5450",
                borderRadius: 4,
                padding: "0.1rem 0.375rem",
                fontSize: "0.75rem",
                fontWeight: 600,
              }}
            >
              -{lastIncrement}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
