"use client";

import { useState, useEffect } from "react";
import { useAppStore } from "@/store/appStore";
import {
  MapPin,
  Bell,
  Heart,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Sun,
} from "lucide-react";
import type { CalculationMethodName, MadhabName } from "@/lib/prayerCalculation";
import { CALCULATION_METHODS, MADHABS } from "@/lib/prayerCalculation";

const STEPS = 6;

export function OnboardingFlow() {
  const { setOnboardingStep, completeOnboarding, updateSettings, settings } =
    useAppStore();
  const [step, setStep] = useState(0);
  const [locationStatus, setLocationStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [cityName, setCityName] = useState("");
  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const [locationMode, setLocationMode] = useState<"gps" | "manual">("gps");

  const goNext = () => {
    if (step < STEPS - 1) {
      setStep((s) => s + 1);
      setOnboardingStep(step + 1);
    }
  };

  const goBack = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  const handleGPS = async () => {
    setLocationStatus("loading");
    try {
      const pos = await new Promise<GeolocationPosition>((res, rej) => {
        navigator.geolocation.getCurrentPosition(res, rej, {
          timeout: 10000,
          enableHighAccuracy: false,
        });
      });
      await updateSettings({
        locationMode: "gps",
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      setLocationStatus("success");
    } catch {
      setLocationStatus("error");
    }
  };

  const handleManual = async () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    if (!isNaN(lat) && !isNaN(lng)) {
      await updateSettings({
        locationMode: "manual",
        latitude: lat,
        longitude: lng,
        cityName,
      });
      setLocationStatus("success");
    }
  };

  const handleComplete = async () => {
    await completeOnboarding();
  };

  const handleNotifications = async (enabled: boolean) => {
    if (enabled && "Notification" in window) {
      const permission = await Notification.requestPermission();
      await updateSettings({ notificationsEnabled: permission === "granted" });
    } else {
      await updateSettings({ notificationsEnabled: false });
    }
    goNext();
  };

  const progress = ((step + 1) / STEPS) * 100;

  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "#faf9f6",
        display: "flex",
        flexDirection: "column",
        direction: "rtl",
      }}
    >
      {/* Progress bar */}
      <div
        style={{
          height: 3,
          backgroundColor: "#e8e3da",
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 10,
        }}
      >
        <div
          style={{
            height: "100%",
            backgroundColor: "#2d6a4f",
            width: `${progress}%`,
            transition: "width 0.4s ease",
            borderRadius: "0 2px 2px 0",
          }}
        />
      </div>

      {/* Back button */}
      {step > 0 && (
        <button
          onClick={goBack}
          style={{
            position: "fixed",
            top: "1rem",
            right: "1rem",
            zIndex: 10,
            width: 40,
            height: 40,
            borderRadius: "50%",
            backgroundColor: "#f4f2ee",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#5a5450",
          }}
        >
          <ChevronRight size={20} />
        </button>
      )}

      {/* Steps */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          padding: "5rem 1.5rem 2rem",
        }}
      >
        {step === 0 && <StepWelcome onNext={goNext} />}
        {step === 1 && <StepPhilosophy onNext={goNext} />}
        {step === 2 && (
          <StepLocation
            locationStatus={locationStatus}
            locationMode={locationMode}
            setLocationMode={setLocationMode}
            cityName={cityName}
            setCityName={setCityName}
            manualLat={manualLat}
            setManualLat={setManualLat}
            manualLng={manualLng}
            setManualLng={setManualLng}
            onGPS={handleGPS}
            onManual={handleManual}
            onNext={goNext}
          />
        )}
        {step === 3 && (
          <StepPrayerSettings
            settings={settings}
            onUpdate={updateSettings}
            onNext={goNext}
          />
        )}
        {step === 4 && <StepNotifications onComplete={handleNotifications} />}
        {step === 5 && <StepComplete onFinish={handleComplete} />}
      </div>
    </div>
  );
}

function StepWelcome({ onNext }: { onNext: () => void }) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        animation: "fadeInUp 0.5s ease-out",
      }}
    >
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {/* Icon */}
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: 24,
            backgroundColor: "#d8f3dc",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "2rem",
          }}
        >
          <BookOpen size={36} color="#2d6a4f" />
        </div>

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            backgroundColor: "#f4f2ee",
            borderRadius: 8,
            padding: "0.375rem 0.75rem",
            marginBottom: "1.25rem",
            width: "fit-content",
          }}
        >
          <span style={{ fontSize: "0.8125rem", color: "#5a5450", fontWeight: 500 }}>
            تطبيقك اليومي الهادئ
          </span>
        </div>

        <h1
          style={{
            fontSize: "clamp(2rem, 8vw, 2.75rem)",
            fontWeight: 700,
            color: "#1a1714",
            margin: "0 0 1rem",
            lineHeight: 1.2,
          }}
        >
          أهل القرآن
        </h1>

        <p
          style={{
            fontSize: "1.0625rem",
            color: "#5a5450",
            margin: 0,
            lineHeight: 1.7,
            maxWidth: "28ch",
          }}
        >
          نبدأ معًا رحلة هادئة نحو المواظبة على العبادة، بدون ضغط وبدون تعقيد.
        </p>
      </div>

      <button
        onClick={onNext}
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
          transition: "opacity 0.2s",
        }}
        onMouseDown={(e) => ((e.currentTarget as HTMLElement).style.opacity = "0.85")}
        onMouseUp={(e) => ((e.currentTarget as HTMLElement).style.opacity = "1")}
      >
        نبدأ 🤍
      </button>
    </div>
  );
}

function StepPhilosophy({ onNext }: { onNext: () => void }) {
  const principles = [
    { icon: "🤲", text: "بدون ضغط أو شعور بالذنب" },
    { icon: "🔒", text: "بياناتك خاصة على جهازك فقط" },
    { icon: "📵", text: "يعمل بدون إنترنت" },
    { icon: "🕌", text: "الصلاة والأذكار والقرآن يوميًا" },
  ];

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        animation: "fadeInUp 0.5s ease-out",
      }}
    >
      <div style={{ flex: 1 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            backgroundColor: "#fdf3d7",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "1.5rem",
            fontSize: "1.5rem",
          }}
        >
          ✨
        </div>

        <h2
          style={{
            fontSize: "1.625rem",
            fontWeight: 700,
            color: "#1a1714",
            margin: "0 0 0.5rem",
            lineHeight: 1.25,
          }}
        >
          فلسفتنا
        </h2>

        <p
          style={{
            color: "#5a5450",
            margin: "0 0 2rem",
            fontSize: "0.9375rem",
            lineHeight: 1.7,
          }}
        >
          العبادة علاقة خاصة بينك وبين الله. هذا التطبيق مساعد هادئ — ليس محكمًا ولا قاضيًا.
        </p>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
        >
          {principles.map((p, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.875rem",
                backgroundColor: "#fff",
                borderRadius: 12,
                padding: "0.875rem 1rem",
                border: "1px solid #e8e3da",
                animation: `fadeInUp 0.4s ease-out ${i * 0.08}s both`,
              }}
            >
              <span style={{ fontSize: "1.25rem" }}>{p.icon}</span>
              <span
                style={{
                  fontSize: "0.9375rem",
                  color: "#1a1714",
                  fontWeight: 500,
                }}
              >
                {p.text}
              </span>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={onNext}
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
          marginTop: "2rem",
        }}
      >
        متابعة
      </button>
    </div>
  );
}

interface StepLocationProps {
  locationStatus: "idle" | "loading" | "success" | "error";
  locationMode: "gps" | "manual";
  setLocationMode: (m: "gps" | "manual") => void;
  cityName: string;
  setCityName: (v: string) => void;
  manualLat: string;
  setManualLat: (v: string) => void;
  manualLng: string;
  setManualLng: (v: string) => void;
  onGPS: () => void;
  onManual: () => void;
  onNext: () => void;
}

function StepLocation({
  locationStatus,
  locationMode,
  setLocationMode,
  cityName,
  setCityName,
  manualLat,
  setManualLat,
  manualLng,
  setManualLng,
  onGPS,
  onManual,
  onNext,
}: StepLocationProps) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        animation: "fadeInUp 0.5s ease-out",
      }}
    >
      <div style={{ flex: 1 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            backgroundColor: "#d8f3dc",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "1.5rem",
          }}
        >
          <MapPin size={24} color="#2d6a4f" />
        </div>

        <h2
          style={{
            fontSize: "1.625rem",
            fontWeight: 700,
            color: "#1a1714",
            margin: "0 0 0.5rem",
          }}
        >
          موقعك
        </h2>
        <p
          style={{
            color: "#5a5450",
            margin: "0 0 1.5rem",
            fontSize: "0.9375rem",
            lineHeight: 1.6,
          }}
        >
          لحساب أوقات الصلاة بدقة. لا يُرسل موقعك إلى أي خادم.
        </p>

        {/* Mode tabs */}
        <div
          style={{
            display: "flex",
            backgroundColor: "#f4f2ee",
            borderRadius: 10,
            padding: 4,
            marginBottom: "1.5rem",
          }}
        >
          {[
            { value: "gps", label: "تحديد تلقائي" },
            { value: "manual", label: "إدخال يدوي" },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setLocationMode(tab.value as "gps" | "manual")}
              style={{
                flex: 1,
                padding: "0.5rem",
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                fontSize: "0.875rem",
                fontWeight: 500,
                fontFamily: "inherit",
                backgroundColor:
                  locationMode === tab.value ? "#fff" : "transparent",
                color:
                  locationMode === tab.value ? "#1a1714" : "#5a5450",
                boxShadow:
                  locationMode === tab.value
                    ? "0 1px 4px rgba(0,0,0,0.1)"
                    : "none",
                transition: "all 0.2s",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {locationMode === "gps" ? (
          <div>
            <button
              onClick={onGPS}
              disabled={locationStatus === "loading"}
              style={{
                width: "100%",
                padding: "1rem",
                backgroundColor:
                  locationStatus === "success" ? "#2d6a4f" : "#f4f2ee",
                color: locationStatus === "success" ? "#fff" : "#1a1714",
                border: "1px solid #e8e3da",
                borderRadius: 12,
                fontSize: "0.9375rem",
                fontWeight: 500,
                cursor: locationStatus === "loading" ? "default" : "pointer",
                fontFamily: "inherit",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
              }}
            >
              <MapPin size={18} />
              {locationStatus === "idle" && "تحديد موقعي"}
              {locationStatus === "loading" && "جارٍ التحديد..."}
              {locationStatus === "success" && "✓ تم تحديد الموقع"}
              {locationStatus === "error" && "خطأ — حاول مجددًا"}
            </button>

            {locationStatus === "error" && (
              <p
                style={{
                  color: "#c0392b",
                  fontSize: "0.8125rem",
                  margin: "0.75rem 0 0",
                  textAlign: "center",
                }}
              >
                تعذّر تحديد موقعك. تأكد من السماح للمتصفح بالوصول إلى الموقع.
              </p>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <input
              type="text"
              placeholder="اسم المدينة (اختياري)"
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              style={inputStyle}
            />
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <input
                type="number"
                placeholder="خط العرض"
                value={manualLat}
                onChange={(e) => setManualLat(e.target.value)}
                style={{ ...inputStyle, flex: 1 }}
              />
              <input
                type="number"
                placeholder="خط الطول"
                value={manualLng}
                onChange={(e) => setManualLng(e.target.value)}
                style={{ ...inputStyle, flex: 1 }}
              />
            </div>
            <button
              onClick={onManual}
              style={{
                width: "100%",
                padding: "0.875rem",
                backgroundColor:
                  locationStatus === "success" ? "#2d6a4f" : "#f4f2ee",
                color: locationStatus === "success" ? "#fff" : "#1a1714",
                border: "1px solid #e8e3da",
                borderRadius: 12,
                fontSize: "0.9375rem",
                fontWeight: 500,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              {locationStatus === "success" ? "✓ تم الحفظ" : "حفظ الموقع"}
            </button>
          </div>
        )}
      </div>

      <button
        onClick={onNext}
        style={{
          width: "100%",
          padding: "1rem",
          backgroundColor:
            locationStatus === "success" ? "#2d6a4f" : "#e8e3da",
          color: locationStatus === "success" ? "#fff" : "#9a928a",
          border: "none",
          borderRadius: 14,
          fontSize: "1.0625rem",
          fontWeight: 600,
          cursor: locationStatus === "success" ? "pointer" : "default",
          fontFamily: "inherit",
          marginTop: "1.5rem",
          transition: "all 0.3s",
        }}
        disabled={locationStatus !== "success"}
      >
        متابعة
      </button>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.875rem 1rem",
  backgroundColor: "#fff",
  border: "1px solid #e8e3da",
  borderRadius: 12,
  fontSize: "0.9375rem",
  color: "#1a1714",
  fontFamily: "inherit",
  outline: "none",
  direction: "rtl",
};

function StepPrayerSettings({
  settings,
  onUpdate,
  onNext,
}: {
  settings: { calculationMethod: string; madhab: string };
  onUpdate: (s: { calculationMethod?: string; madhab?: string }) => Promise<void>;
  onNext: () => void;
}) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        animation: "fadeInUp 0.5s ease-out",
      }}
    >
      <div style={{ flex: 1 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            backgroundColor: "#fdf3d7",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "1.5rem",
            fontSize: "1.5rem",
          }}
        >
          🕌
        </div>

        <h2
          style={{
            fontSize: "1.625rem",
            fontWeight: 700,
            color: "#1a1714",
            margin: "0 0 0.5rem",
          }}
        >
          إعدادات الصلاة
        </h2>
        <p
          style={{
            color: "#5a5450",
            margin: "0 0 1.5rem",
            fontSize: "0.9375rem",
            lineHeight: 1.6,
          }}
        >
          اختر طريقة الحساب والمذهب المناسب.
        </p>

        {/* Calculation method */}
        <label
          style={{
            display: "block",
            fontSize: "0.875rem",
            fontWeight: 600,
            color: "#1a1714",
            marginBottom: "0.5rem",
          }}
        >
          طريقة الحساب
        </label>
        <select
          value={settings.calculationMethod}
          onChange={(e) => onUpdate({ calculationMethod: e.target.value })}
          style={{
            ...inputStyle,
            marginBottom: "1rem",
            appearance: "none",
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%235a5450' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "left 12px center",
          }}
        >
          {Object.entries(CALCULATION_METHODS).map(([key, val]) => (
            <option key={key} value={key}>
              {val.labelAr}
            </option>
          ))}
        </select>

        {/* Madhab */}
        <label
          style={{
            display: "block",
            fontSize: "0.875rem",
            fontWeight: 600,
            color: "#1a1714",
            marginBottom: "0.5rem",
          }}
        >
          المذهب (لوقت العصر)
        </label>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          {Object.entries(MADHABS).map(([key, val]) => (
            <button
              key={key}
              onClick={() => onUpdate({ madhab: key })}
              style={{
                flex: 1,
                padding: "0.875rem",
                borderRadius: 12,
                border: `1.5px solid ${settings.madhab === key ? "#2d6a4f" : "#e8e3da"}`,
                backgroundColor:
                  settings.madhab === key ? "#d8f3dc" : "#fff",
                color: settings.madhab === key ? "#2d6a4f" : "#5a5450",
                fontSize: "0.875rem",
                fontWeight: 500,
                cursor: "pointer",
                fontFamily: "inherit",
                transition: "all 0.2s",
              }}
            >
              {val.labelAr}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={onNext}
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
          marginTop: "2rem",
        }}
      >
        متابعة
      </button>
    </div>
  );
}

function StepNotifications({
  onComplete,
}: {
  onComplete: (enabled: boolean) => void;
}) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        animation: "fadeInUp 0.5s ease-out",
      }}
    >
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            backgroundColor: "#d8f3dc",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "1.5rem",
          }}
        >
          <Bell size={24} color="#2d6a4f" />
        </div>

        <h2
          style={{
            fontSize: "1.625rem",
            fontWeight: 700,
            color: "#1a1714",
            margin: "0 0 0.5rem",
          }}
        >
          التذكيرات
        </h2>
        <p
          style={{
            color: "#5a5450",
            margin: "0 0 2rem",
            fontSize: "0.9375rem",
            lineHeight: 1.7,
          }}
        >
          هل تود تلقّي تذكيرات بأوقات الصلاة؟ يمكنك تغيير هذا لاحقًا من الإعدادات.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <button
            onClick={() => onComplete(true)}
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
            }}
          >
            نعم، أريد تذكيرات
          </button>
          <button
            onClick={() => onComplete(false)}
            style={{
              width: "100%",
              padding: "1rem",
              backgroundColor: "#f4f2ee",
              color: "#5a5450",
              border: "1px solid #e8e3da",
              borderRadius: 14,
              fontSize: "1.0625rem",
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            لا، شكرًا
          </button>
        </div>
      </div>
    </div>
  );
}

function StepComplete({ onFinish }: { onFinish: () => void }) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        animation: "fadeInUp 0.5s ease-out",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: "50%",
            backgroundColor: "#d8f3dc",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "2rem",
            fontSize: "2.5rem",
          }}
        >
          🤍
        </div>

        <h2
          style={{
            fontSize: "1.875rem",
            fontWeight: 700,
            color: "#1a1714",
            margin: "0 0 1rem",
            lineHeight: 1.2,
          }}
        >
          أهلًا بك معنا
        </h2>

        <p
          style={{
            color: "#5a5450",
            fontSize: "1rem",
            lineHeight: 1.7,
            margin: 0,
            maxWidth: "28ch",
          }}
        >
          التطبيق جاهز. ابدأ يومك بهدوء وبسكينة. كل يوم هو فرصة جديدة.
        </p>
      </div>

      <button
        onClick={onFinish}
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
        }}
      >
        ابدأ الآن ✨
      </button>
    </div>
  );
}
