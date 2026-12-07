"use client";

import React, { useState } from "react";
import {
  Palette,
  BellRing,
  UserCheck,
  Sliders,
  Download,
  RotateCcw,
  Check,
} from "lucide-react";
import { GlassCard, StatusBadge } from "@/components/ui/Primitives";
import { THEME_OPTIONS, UZBEKISTAN_CITIES } from "@/data/uzbekistanData";

export default function SettingsView({
  settings,
  onUpdateSettings,
  onResetAllData,
  reportsCount,
}) {
  const [savedBanner, setSavedBanner] = useState(false);

  const flashSaved = () => {
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2000);
  };

  const updateField = (patch) => {
    onUpdateSettings({ ...settings, ...patch });
    flashSaved();
  };

  const updateAlert = (patch) => {
    onUpdateSettings({
      ...settings,
      alerts: { ...settings.alerts, ...patch },
    });
    flashSaved();
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      platform: "NEXUS Smart City Uzbekistan",
      settings,
      reportsCount,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nexus-uz-config.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <GlassCard className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-white">
            Настройки платформы NEXUS
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Все изменения автоматически сохраняются в локальном хранилище браузера (LocalStorage)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedBanner && (
            <StatusBadge label="Сохранено" tone="emerald" />
          )}
          <button
            onClick={handleExportJson}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-slate-200 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-cyan-300" />
            Экспорт JSON
          </button>
          <button
            onClick={onResetAllData}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/25 text-xs font-medium text-rose-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Сбросить всё
          </button>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Theme Selector */}
        <GlassCard delay={0.05} className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-cyan-400" />
            <h3 className="font-display font-semibold text-base text-white">
              Цветовая схема интерфейса
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {THEME_OPTIONS.map((t) => {
              const active = settings.theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => updateField({ theme: t.id })}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? "bg-white/[0.08] border-cyan-400/50 shadow-[0_0_20px_-6px_var(--accent-glow)]"
                      : "bg-white/[0.03] border-white/[0.08] hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: t.primary }}
                      />
                      <span
                        className="w-4 h-4 rounded-full -ml-2 border border-[#03060E]"
                        style={{ backgroundColor: t.secondary }}
                      />
                    </div>
                    {active && <Check className="w-4 h-4 text-cyan-300" />}
                  </div>
                  <div className="text-sm font-semibold text-white">{t.name}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{t.subtitle}</div>
                </button>
              );
            })}
          </div>
        </GlassCard>

        {/* System & Telemetry Preferences */}
        <GlassCard delay={0.1} className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-blue-400" />
            <h3 className="font-display font-semibold text-base text-white">
              Телеметрия и отображение
            </h3>
          </div>

          <div className="space-y-3">
            {[
              {
                key: "liveTelemetry",
                title: "Живая телеметрия в реальном времени",
                desc: "Автоматическое обновление счётчиков и датчиков каждые 5 сек",
              },
              {
                key: "reducedMotion",
                title: "Снижение интенсивности анимаций",
                desc: "Упрощённые переходы интерфейса",
              },
            ].map((toggle) => {
              const checked = Boolean(settings[toggle.key]);
              return (
                <div
                  key={toggle.key}
                  className="flex items-center justify-between gap-4 p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]"
                >
                  <div>
                    <div className="text-xs font-semibold text-white">
                      {toggle.title}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {toggle.desc}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() => updateField({ [toggle.key]: !checked })}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                      checked ? "bg-cyan-500" : "bg-slate-700"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        checked ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              );
            })}

            <div className="flex items-center justify-between gap-4 p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
              <div>
                <div className="text-xs font-semibold text-white">
                  Единица температуры
                </div>
                <div className="text-[11px] text-slate-400">
                  Отображается в Экологии и Обзоре
                </div>
              </div>
              <div className="flex p-1 rounded-xl bg-slate-950 border border-white/10">
                {["C", "F"].map((u) => (
                  <button
                    key={u}
                    onClick={() => updateField({ tempUnit: u })}
                    className={`px-3 py-1 rounded-lg text-xs font-mono-num cursor-pointer ${
                      settings.tempUnit === u
                        ? "bg-cyan-500/25 text-cyan-200"
                        : "text-slate-400"
                    }`}
                  >
                    °{u}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Notifications & Thresholds */}
        <GlassCard delay={0.15} className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BellRing className="w-5 h-5 text-amber-400" />
            <h3 className="font-display font-semibold text-base text-white">
              Пороги оповещений и уведомления
            </h3>
          </div>

          <div className="space-y-3">
            {[
              { key: "notifyAqi", label: "Тревога при превышении AQI" },
              { key: "notifyTraffic", label: "Оповещения о заторах ИТС" },
              { key: "notifyEnergy", label: "Пиковая нагрузка энергосети" },
              { key: "notifyReports", label: "Новые обращения граждан (MyGov.uz)" },
            ].map((item) => {
              const checked = Boolean(settings.alerts[item.key]);
              return (
                <label
                  key={item.key}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.07] cursor-pointer"
                >
                  <span className="text-xs font-medium text-slate-200">
                    {item.label}
                  </span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      updateAlert({ [item.key]: e.target.checked })
                    }
                    className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                  />
                </label>
              );
            })}

            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-slate-300">Порог тревоги AQI</span>
                <span className="font-mono-num text-cyan-300 font-semibold">
                  {settings.alerts.aqiThreshold} AQI
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={200}
                step={5}
                value={settings.alerts.aqiThreshold}
                onChange={(e) =>
                  updateAlert({ aqiThreshold: Number(e.target.value) })
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>
        </GlassCard>

        {/* Operator Profile */}
        <GlassCard delay={0.2} className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="font-display font-semibold text-base text-white">
              Профиль оператора ситуационного центра
            </h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                ФИО оператора
              </label>
              <input
                type="text"
                value={settings.operatorName}
                onChange={(e) => updateField({ operatorName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Должность
              </label>
              <input
                type="text"
                value={settings.operatorRole}
                onChange={(e) => updateField({ operatorRole: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Город по умолчанию
              </label>
              <select
                value={settings.defaultCity}
                onChange={(e) => updateField({ defaultCity: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-400"
              >
                {UZBEKISTAN_CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.region}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
