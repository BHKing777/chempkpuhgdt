"use client";

import React, { useEffect, useState } from "react";
import { MotionConfig, AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";
import OverviewView from "@/components/views/OverviewView";
import CityMapView from "@/components/views/CityMapView";
import TrafficView from "@/components/views/TrafficView";
import EnvironmentView from "@/components/views/EnvironmentView";
import EnergyView from "@/components/views/EnergyView";
import ReportsView from "@/components/views/ReportsView";
import SettingsView from "@/components/views/SettingsView";
import {
  UZBEKISTAN_CITIES,
  INITIAL_EVENTS,
  INITIAL_REPORTS,
  DEFAULT_SETTINGS,
} from "@/data/uzbekistanData";

const STORAGE_KEYS = {
  REPORTS: "nexus_uz_reports_v1",
  SETTINGS: "nexus_uz_settings_v1",
  TAB: "nexus_uz_tab_v1",
};

export default function NexusDashboard() {
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [cities, setCities] = useState(UZBEKISTAN_CITIES);
  const [selectedCityId, setSelectedCityId] = useState("tashkent");
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [events, setEvents] = useState(INITIAL_EVENTS);

  const [prefillDistrict, setPrefillDistrict] = useState("");
  const [openModalSignal, setOpenModalSignal] = useState(0);
  const [toast, setToast] = useState(null);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 2800);
  };

  // Загрузка данных из LocalStorage после монтирования
  useEffect(() => {
    try {
      const savedReports = localStorage.getItem(STORAGE_KEYS.REPORTS);
      if (savedReports) {
        const parsed = JSON.parse(savedReports);
        if (Array.isArray(parsed)) setReports(parsed);
      }

      const savedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        const merged = {
          ...DEFAULT_SETTINGS,
          ...parsed,
          alerts: { ...DEFAULT_SETTINGS.alerts, ...(parsed.alerts || {}) },
        };
        setSettings(merged);
        if (merged.defaultCity) setSelectedCityId(merged.defaultCity);
      }

      const savedTab = localStorage.getItem(STORAGE_KEYS.TAB);
      if (savedTab) setActiveTab(savedTab);
    } catch {
      // ignore malformed storage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Сохранение в LocalStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
    } catch {}
  }, [reports, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {}
  }, [settings, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.TAB, activeTab);
    } catch {}
  }, [activeTab, hydrated]);

  // Применение темы к <html>
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", settings.theme || "cyan");
  }, [settings.theme]);

  // Живая симуляция телеметрии
  useEffect(() => {
    if (!settings.liveTelemetry) return;

    const interval = setInterval(() => {
      setCities((prev) =>
        prev.map((c) => {
          const base = UZBEKISTAN_CITIES.find((b) => b.id === c.id) || c;
          const jitter = (range) => Math.round((Math.random() - 0.5) * range);
          return {
            ...c,
            trafficLoad: Math.max(15, Math.min(96, base.trafficLoad + jitter(6))),
            aqi: Math.max(20, Math.min(120, base.aqi + jitter(4))),
            energyLoadMw: Math.max(200, base.energyLoadMw + jitter(24)),
            activeSensors: base.activeSensors + jitter(14),
          };
        })
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [settings.liveTelemetry]);

  const activeCity =
    cities.find((c) => c.id === selectedCityId) || cities[0];

  const openReportsCount = reports.filter((r) => r.status !== "Решено").length;

  // CRUD обработчики для обращений
  const handleCreateReport = (form) => {
    const newId = `UZ-${Math.floor(420 + Math.random() * 570)}`;
    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(now.getDate()).padStart(2, "0")} ${String(
      now.getHours()
    ).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    const created = {
      id: newId,
      ...form,
      createdAt: stamp,
    };

    setReports((prev) => [created, ...prev]);
    setEvents((prev) => [
      {
        id: `ev-${Date.now()}`,
        title: `Новое обращение #${newId}: ${form.title}`,
        detail: `Район: ${form.district} • Категория: ${form.category}`,
        time: "Только что",
        type: form.category === "Экология" ? "env" : form.category === "Энергетика" ? "energy" : "traffic",
        severity: form.priority === "Критический" ? "warning" : "info",
        location: form.district,
      },
      ...prev,
    ]);
    showToast(`Заявка #${newId} успешно создана`);
  };

  const handleUpdateReport = (id, updated) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...updated } : r))
    );
    showToast(`Заявка #${id} обновлена`);
  };

  const handleDeleteReport = (id) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
    showToast(`Заявка #${id} удалена`);
  };

  const handleResetReports = () => {
    setReports(INITIAL_REPORTS);
    showToast("Демо-обращения восстановлены");
  };

  const handleResetAllData = () => {
    setReports(INITIAL_REPORTS);
    setSettings(DEFAULT_SETTINGS);
    setSelectedCityId("tashkent");
    localStorage.removeItem(STORAGE_KEYS.REPORTS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    showToast("Все настройки и данные сброшены");
  };

  const handleOpenNewReport = (districtName = "") => {
    setPrefillDistrict(districtName);
    setActiveTab("reports");
    setOpenModalSignal((s) => s + 1);
  };

  return (
    <MotionConfig reducedMotion={settings.reducedMotion ? "always" : "user"}>
      <div className="min-h-screen flex bg-[#03060E] text-slate-100 cyber-grid-bg relative overflow-x-clip">
        {/* Ambient Futuristic Glow Orbs */}
        <div
          className="fixed -top-40 -left-40 w-[520px] h-[520px] rounded-full blur-[140px] pointer-events-none opacity-40"
          style={{ background: "radial-gradient(circle, var(--accent-glow), transparent 70%)" }}
        />
        <div
          className="fixed bottom-0 right-0 w-[560px] h-[560px] rounded-full blur-[150px] pointer-events-none opacity-35"
          style={{ background: "radial-gradient(circle, var(--accent-blue-glow), transparent 70%)" }}
        />

        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          openReportsCount={openReportsCount}
          activeCityName={activeCity.name}
        />

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0 relative z-10">
          <TopBar
            activeTab={activeTab}
            cities={cities}
            selectedCityId={selectedCityId}
            onSelectCity={setSelectedCityId}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            liveTelemetry={settings.liveTelemetry}
            onToggleLiveTelemetry={() =>
              setSettings((s) => ({ ...s, liveTelemetry: !s.liveTelemetry }))
            }
            events={events}
            operatorName={settings.operatorName}
          />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeTab === "overview" && (
                  <OverviewView
                    city={activeCity}
                    events={events}
                    reports={reports}
                    tempUnit={settings.tempUnit}
                    onNavigate={setActiveTab}
                    onOpenNewReport={() => handleOpenNewReport("")}
                  />
                )}

                {activeTab === "map" && (
                  <CityMapView
                    onNavigate={setActiveTab}
                    onCreateReportForDistrict={(dist) => handleOpenNewReport(dist)}
                  />
                )}

                {activeTab === "traffic" && <TrafficView city={activeCity} />}

                {activeTab === "environment" && (
                  <EnvironmentView city={activeCity} tempUnit={settings.tempUnit} />
                )}

                {activeTab === "energy" && <EnergyView city={activeCity} />}

                {activeTab === "reports" && (
                  <ReportsView
                    reports={reports}
                    onCreateReport={handleCreateReport}
                    onUpdateReport={handleUpdateReport}
                    onDeleteReport={handleDeleteReport}
                    onResetReports={handleResetReports}
                    prefillDistrict={prefillDistrict}
                    openModalSignal={openModalSignal}
                  />
                )}

                {activeTab === "settings" && (
                  <SettingsView
                    settings={settings}
                    onUpdateSettings={setSettings}
                    onResetAllData={handleResetAllData}
                    reportsCount={reports.length}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.95 }}
              className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl glass-panel border border-cyan-400/40 shadow-2xl text-xs font-medium text-white"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
