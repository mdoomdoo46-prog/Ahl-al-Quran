"use client";

import { useState } from "react";
import { useAppStore } from "@/store/appStore";
import { CALCULATION_METHODS, MADHABS } from "@/lib/prayerCalculation";
import { MapPin, Bell, Moon, Info, ChevronLeft, ChevronRight } from "lucide-react";

export function SettingsScreen() {
  const { settings, updateSettings } = useAppStore();
  const [locationStatus, setLocationStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [cityName, setCityName] = useState(settings.cityName ?? "");
  const [manualLat, setManualLat] = useState(
    settings.latitude?.toString() ?? ""
  );
  const [manualLng, setManualLng] = useState(
    settings.longitude?.toString() ?? ""
  );

  const handleGPS = async () => {
    setLocationStatus("loading");
    try {
      const pos = await new Promise<GeolocationPosition>((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, { timeout: 10000 })
      );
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

  const handleManualSave = async () => {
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

  return (
    <div style={{ paddingBottom: "2rem" }}>
      {/* Header */}
      <div style={{ padding: "1.5rem 1.25rem 1rem", borderBottom: "1px solid #e8e3da" }}>
        <h1
          style={{
            margin: 0,
            fontSize: "1.5rem",
            fontWeight: 700,
            color: "#1a1714",
          }}
        >
          الإعدادات
        </h1>
      </div>

      <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        {/* Prayer Settings */}
        <SettingSection
          icon={<span style={{ fontSize: "1.25rem" }}>🕌</span>}
          title="الصلاة"
        >
          {/* Calculation method */}
          <SettingRow label="طريقة الحساب">
            <select
              value={settings.calculationMethod}
              onChange={(e) =>
                updateSettings({ calculationMethod: e.target.value })
              }
              style={selectStyle}
            >
              {Object.entries(CALCULATION_METHODS).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.labelAr}
                </option>
              ))}
            </select>
          </SettingRow>

          {/* Madhab */}
          <SettingRow label="المذهب (وقت العصر)">
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {Object.entries(MADHABS).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => updateSettings({ madhab: key })}
                  style={{
                    flex: 1,
                    padding: "0.5rem 0.25rem",
                    borderRadius: 10,
                    border: `1.5px solid ${settings.madhab === key ? "#2d6a4f" : "#e8e3da"}`,
                    backgroundColor:
                      settings.madhab === key ? "#d8f3dc" : "#fff",
                    color: settings.madhab === key ? "#2d6a4f" : "#5a5450",
                    fontSize: "0.8125rem",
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
          </SettingRow>
        </SettingSection>

        {/* Location */}
        <SettingSection
          icon={<MapPin size={20} color="#2d6a4f" />}
          title="الموقع"
        >
          {/* Current location display */}
          {settings.latitude && (
            <div
              style={{
                padding: "0.75rem",
                backgroundColor: "#f4f2ee",
                borderRadius: 10,
                marginBottom: "0.75rem",
              }}
            >
              <p style={{ margin: 0, fontSize: "0.8125rem", color: "#5a5450" }}>
                الموقع الحالي
              </p>
              <p
                style={{
                  margin: "0.125rem 0 0",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  color: "#1a1714",
                  direction: "ltr",
                  textAlign: "right",
                }}
              >
                {settings.cityName || `${settings.latitude?.toFixed(3)}, ${settings.longitude?.toFixed(3)}`}
              </p>
            </div>
          )}

          {/* GPS button */}
          <button
            onClick={handleGPS}
            disabled={locationStatus === "loading"}
            style={{
              width: "100%",
              padding: "0.875rem",
              backgroundColor:
                locationStatus === "success" ? "#d8f3dc" : "#f4f2ee",
              color:
                locationStatus === "success" ? "#2d6a4f" : "#1a1714",
              border: "1px solid #e8e3da",
              borderRadius: 12,
              fontSize: "0.9375rem",
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: "inherit",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              marginBottom: "0.75rem",
            }}
          >
            <MapPin size={16} />
            {locationStatus === "idle" && "تحديد موقعي تلقائيًا"}
            {locationStatus === "loading" && "جارٍ التحديد..."}
            {locationStatus === "success" && "✓ تم التحديث"}
            {locationStatus === "error" && "خطأ — حاول مجددًا"}
          </button>

          {/* Manual */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <input
              type="text"
              placeholder="اسم المدينة (اختياري)"
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              style={inputStyle}
            />
            <div style={{ display: "flex", gap: "0.5rem" }}>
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
              onClick={handleManualSave}
              style={{
                padding: "0.75rem",
                backgroundColor: "#f4f2ee",
                color: "#1a1714",
                border: "1px solid #e8e3da",
                borderRadius: 12,
                fontSize: "0.875rem",
                fontWeight: 500,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              حفظ يدويًا
            </button>
          </div>
        </SettingSection>

        {/* Notifications */}
        <SettingSection
          icon={<Bell size={20} color="#2d6a4f" />}
          title="الإشعارات"
        >
          <SettingRow label="إشعارات أوقات الصلاة">
            <Toggle
              value={settings.notificationsEnabled}
              onChange={async (v) => {
                if (v && "Notification" in window) {
                  const permission = await Notification.requestPermission();
                  await updateSettings({
                    notificationsEnabled: permission === "granted",
                  });
                } else {
                  await updateSettings({ notificationsEnabled: false });
                }
              }}
            />
          </SettingRow>

          {settings.notificationsEnabled && (
            <SettingRow label={`التذكير قبل الصلاة بـ ${settings.notifyBeforeMinutes} دقيقة`}>
              <input
                type="range"
                min={0}
                max={30}
                value={settings.notifyBeforeMinutes}
                onChange={(e) =>
                  updateSettings({ notifyBeforeMinutes: parseInt(e.target.value) })
                }
                style={{ width: "100%", accentColor: "#2d6a4f" }}
              />
            </SettingRow>
          )}
        </SettingSection>

        {/* About */}
        <SettingSection
          icon={<Info size={20} color="#2d6a4f" />}
          title="حول التطبيق"
        >
          <div
            style={{
              padding: "0.875rem 1rem",
              backgroundColor: "#f4f2ee",
              borderRadius: 12,
            }}
          >
            <p
              style={{
                margin: "0 0 0.5rem",
                fontSize: "1rem",
                fontWeight: 600,
                color: "#1a1714",
              }}
            >
              أهل القرآن
            </p>
            <p
              style={{
                margin: "0 0 0.75rem",
                fontSize: "0.875rem",
                color: "#5a5450",
                lineHeight: 1.6,
              }}
            >
              تطبيق يومي هادئ للمحافظة على العبادة بدون ضغط. بياناتك محلية تمامًا على جهازك.
            </p>
            <p style={{ margin: 0, fontSize: "0.75rem", color: "#9a928a" }}>
              الإصدار 1.0.0
            </p>
          </div>
        </SettingSection>
      </div>
    </div>
  );
}

function SettingSection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          marginBottom: "0.75rem",
        }}
      >
        {icon}
        <h2
          style={{
            margin: 0,
            fontSize: "1rem",
            fontWeight: 600,
            color: "#1a1714",
          }}
        >
          {title}
        </h2>
      </div>
      <div
        style={{
          backgroundColor: "#fff",
          borderRadius: 14,
          border: "1px solid #e8e3da",
          padding: "0.875rem 1rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.875rem",
        }}
      >
        {children}
      </div>
    </div>
  );
}

function SettingRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        style={{
          display: "block",
          fontSize: "0.8125rem",
          color: "#5a5450",
          marginBottom: "0.375rem",
          fontWeight: 500,
        }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function Toggle({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!value)}
      style={{
        width: 48,
        height: 28,
        borderRadius: 14,
        backgroundColor: value ? "#2d6a4f" : "#e8e3da",
        border: "none",
        cursor: "pointer",
        position: "relative",
        transition: "background-color 0.2s",
        padding: 0,
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 2,
          right: value ? 22 : 2,
          width: 24,
          height: 24,
          borderRadius: "50%",
          backgroundColor: "#fff",
          boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
          transition: "right 0.2s",
        }}
      />
    </button>
  );
}

const selectStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.75rem 1rem",
  backgroundColor: "#f4f2ee",
  border: "1px solid #e8e3da",
  borderRadius: 10,
  fontSize: "0.875rem",
  color: "#1a1714",
  fontFamily: "inherit",
  outline: "none",
  direction: "rtl",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.75rem",
  backgroundColor: "#f4f2ee",
  border: "1px solid #e8e3da",
  borderRadius: 10,
  fontSize: "0.875rem",
  color: "#1a1714",
  fontFamily: "inherit",
  outline: "none",
  direction: "rtl",
  boxSizing: "border-box",
};
