"use client";

import { Home, BarChart2, Settings } from "lucide-react";

type Tab = "home" | "weekly" | "settings";

interface BottomNavProps {
  active: Tab;
  onChange: (tab: Tab) => void;
}

const TABS = [
  { id: "home" as Tab, icon: Home, label: "الرئيسية" },
  { id: "weekly" as Tab, icon: BarChart2, label: "الأسبوع" },
  { id: "settings" as Tab, icon: Settings, label: "الإعدادات" },
];

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 40,
        paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
        paddingTop: "0.25rem",
        paddingLeft: "1rem",
        paddingRight: "1rem",
        background: "rgba(250, 249, 246, 0.92)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderTop: "1px solid #e8e3da",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
          maxWidth: 480,
          margin: "0 auto",
        }}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.25rem",
                padding: "0.5rem 1.25rem",
                borderRadius: 14,
                border: "none",
                backgroundColor: "transparent",
                cursor: "pointer",
                fontFamily: "inherit",
                transition: "all 0.2s",
                flex: 1,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 32,
                  borderRadius: 10,
                  backgroundColor: isActive ? "#d8f3dc" : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s",
                }}
              >
                <Icon
                  size={20}
                  color={isActive ? "#2d6a4f" : "#9a928a"}
                  strokeWidth={isActive ? 2.5 : 2}
                />
              </div>
              <span
                style={{
                  fontSize: "0.6875rem",
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? "#2d6a4f" : "#9a928a",
                  lineHeight: 1,
                }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
