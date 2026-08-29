"use client";

import { useState } from "react";
import { useAppStore } from "@/store/appStore";

const STRENGTHS = [
  "الصلاة",
  "الذكر",
  "القرآن",
  "الدعاء",
  "الوتر",
  "الضحى",
  "الاستغفار",
  "الصلاة على النبي",
];

const OBSTACLES = [
  "انشغال",
  "نسيان",
  "تعب",
  "ظروف طارئة",
  "ضعف همة",
  "إغراءات",
  "وقت ضيق",
];

export function DailyReviewSheet({ onClose }: { onClose: () => void }) {
  const { saveDailyReview, dailyReview } = useAppStore();
  const [selectedStrengths, setSelectedStrengths] = useState<string[]>(
    dailyReview?.strengths ?? []
  );
  const [selectedObstacles, setSelectedObstacles] = useState<string[]>(
    dailyReview?.obstacles ?? []
  );
  const [notes, setNotes] = useState(dailyReview?.notes ?? "");
  const [gratitude, setGratitude] = useState(dailyReview?.gratitude ?? "");
  const [saved, setSaved] = useState(false);

  const toggle = (
    list: string[],
    setList: (v: string[]) => void,
    item: string
  ) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleSave = async () => {
    await saveDailyReview({
      strengths: selectedStrengths,
      obstacles: selectedObstacles,
      notes,
      gratitude,
    });
    setSaved(true);
    setTimeout(onClose, 1200);
  };

  if (saved) {
    return (
      <div
        style={{
          padding: "3rem 1.5rem",
          textAlign: "center",
          animation: "fadeIn 0.3s ease-out",
        }}
      >
        <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🤍</div>
        <h3
          style={{
            margin: "0 0 0.5rem",
            fontSize: "1.25rem",
            fontWeight: 700,
            color: "#1a1714",
          }}
        >
          جزاك الله خيرًا
        </h3>
        <p style={{ margin: 0, color: "#5a5450", fontSize: "0.9375rem" }}>
          تم حفظ مراجعتك
        </p>
      </div>
    );
  }

  return (
    <div style={{ padding: "1.25rem" }}>
      {/* Intro */}
      <p
        style={{
          margin: "0 0 1.5rem",
          fontSize: "0.9375rem",
          color: "#5a5450",
          lineHeight: 1.7,
          padding: "0.875rem 1rem",
          backgroundColor: "#f4f2ee",
          borderRadius: 12,
        }}
      >
        لحظة هادئة للتأمل في يومك. لا يوجد إجابة صح أو غلط.
      </p>

      {/* Strengths */}
      <Section title="ما الذي سار بشكل جيد اليوم؟">
        <ChipGroup
          items={STRENGTHS}
          selected={selectedStrengths}
          onToggle={(item) => toggle(selectedStrengths, setSelectedStrengths, item)}
          color="#2d6a4f"
          bg="#d8f3dc"
        />
      </Section>

      {/* Obstacles */}
      <Section title="هل كان هناك شيء يعيق؟">
        <ChipGroup
          items={OBSTACLES}
          selected={selectedObstacles}
          onToggle={(item) => toggle(selectedObstacles, setSelectedObstacles, item)}
          color="#c9a227"
          bg="#fdf3d7"
        />
      </Section>

      {/* Gratitude */}
      <Section title="شيء تشكر الله عليه اليوم">
        <textarea
          value={gratitude}
          onChange={(e) => setGratitude(e.target.value)}
          placeholder="اكتب ما تشاء..."
          rows={2}
          style={{
            width: "100%",
            padding: "0.875rem",
            backgroundColor: "#fff",
            border: "1px solid #e8e3da",
            borderRadius: 12,
            fontSize: "0.9375rem",
            color: "#1a1714",
            fontFamily: "inherit",
            resize: "none",
            outline: "none",
            direction: "rtl",
            boxSizing: "border-box",
          }}
        />
      </Section>

      {/* Notes */}
      <Section title="ملاحظات (اختياري)">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="أي شيء تريد تدوينه..."
          rows={2}
          style={{
            width: "100%",
            padding: "0.875rem",
            backgroundColor: "#fff",
            border: "1px solid #e8e3da",
            borderRadius: 12,
            fontSize: "0.9375rem",
            color: "#1a1714",
            fontFamily: "inherit",
            resize: "none",
            outline: "none",
            direction: "rtl",
            boxSizing: "border-box",
          }}
        />
      </Section>

      {/* Save */}
      <button
        onClick={handleSave}
        style={{
          width: "100%",
          padding: "1rem",
          backgroundColor: "#2d6a4f",
          color: "#fff",
          border: "none",
          borderRadius: 14,
          fontSize: "1.0625rem",
          fontWeight: 600,
          cursor: "pointer",
          fontFamily: "inherit",
          marginTop: "0.5rem",
        }}
      >
        حفظ المراجعة
      </button>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: "1.25rem" }}>
      <p
        style={{
          margin: "0 0 0.625rem",
          fontSize: "0.875rem",
          fontWeight: 600,
          color: "#1a1714",
        }}
      >
        {title}
      </p>
      {children}
    </div>
  );
}

function ChipGroup({
  items,
  selected,
  onToggle,
  color,
  bg,
}: {
  items: string[];
  selected: string[];
  onToggle: (item: string) => void;
  color: string;
  bg: string;
}) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
      {items.map((item) => {
        const isSelected = selected.includes(item);
        return (
          <button
            key={item}
            onClick={() => onToggle(item)}
            style={{
              padding: "0.375rem 0.875rem",
              borderRadius: 20,
              border: `1px solid ${isSelected ? color : "#e8e3da"}`,
              backgroundColor: isSelected ? bg : "#fff",
              color: isSelected ? color : "#5a5450",
              fontSize: "0.875rem",
              fontWeight: isSelected ? 600 : 400,
              cursor: "pointer",
              fontFamily: "inherit",
              transition: "all 0.15s",
            }}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}
