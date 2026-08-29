"use client";

import { useState, useEffect } from "react";
import { useAppStore } from "@/store/appStore";
import { todayStr } from "@/lib/db";
import { OnboardingFlow } from "./onboarding/OnboardingFlow";
import { HomeScreen } from "./HomeScreen";
import { WeeklyReport } from "./weekly/WeeklyReport";
import { SettingsScreen } from "./settings/SettingsScreen";
import { BottomNav } from "./layout/BottomNav";

type Tab = "home" | "weekly" | "settings";

export function AppShell() {
  const { initialize, isLoading, onboardingCompleted, currentDate, loadDayData } =
    useAppStore();
  const [activeTab, setActiveTab] = useState<Tab>("home");

  useEffect(() => {
    initialize();
  }, [initialize]);

  // If the app is left open across local midnight, currentDate would
  // otherwise stay frozen on the previous day (NOT_RECORDED prayers would
  // keep showing as yesterday's, counters wouldn't reset, etc.) until the
  // user manually refreshes. Poll for the local date changing and reload.
  useEffect(() => {
    const id = setInterval(() => {
      const today = todayStr();
      if (today !== currentDate) {
        loadDayData(today);
      }
    }, 30_000);
    return () => clearInterval(id);
  }, [currentDate, loadDayData]);

  // Loading screen
  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#faf9f6",
          direction: "rtl",
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 20,
            backgroundColor: "#d8f3dc",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "1.25rem",
            fontSize: "1.75rem",
          }}
        >
          📖
        </div>
        <p
          style={{
            fontSize: "1.25rem",
            fontWeight: 700,
            color: "#1a1714",
            margin: 0,
          }}
        >
          أهل القرآن
        </p>
        <div
          style={{
            marginTop: "1.5rem",
            width: 32,
            height: 3,
            backgroundColor: "#d8f3dc",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              backgroundColor: "#2d6a4f",
              width: "60%",
              animation: "shimmer 1.5s ease-in-out infinite",
              backgroundImage:
                "linear-gradient(90deg, #2d6a4f 0%, #40916c 50%, #2d6a4f 100%)",
              backgroundSize: "200% 100%",
            }}
          />
        </div>
      </div>
    );
  }

  // Onboarding
  if (!onboardingCompleted) {
    return <OnboardingFlow />;
  }

  // Main App
  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "#faf9f6",
        direction: "rtl",
        maxWidth: 600,
        margin: "0 auto",
        position: "relative",
      }}
    >
      {/* Main content */}
      <main style={{ minHeight: "100dvh" }}>
        {activeTab === "home" && <HomeScreen />}
        {activeTab === "weekly" && <WeeklyReport />}
        {activeTab === "settings" && <SettingsScreen />}
      </main>

      {/* Bottom navigation */}
      <BottomNav active={activeTab} onChange={setActiveTab} />
    </div>
  );
}
