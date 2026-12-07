"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  Bell,
  Radio,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { NAV_ITEMS } from "./Sidebar";

export default function TopBar({
  activeTab,
  cities,
  selectedCityId,
  onSelectCity,
  onOpenMobileMenu,
  liveTelemetry,
  onToggleLiveTelemetry,
  events,
  operatorName,
}) {
  const [nowText, setNowText] = useState("19:30:00");
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("ru-RU", {
          timeZone: "Asia/Tashkent",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }).format(new Date());
        setNowText(formatted);
      } catch {
        setNowText(new Date().toLocaleTimeString("ru-RU"));
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  return (
    <header className="sticky top-0 z-20 px-4 sm:px-6 lg:px-8 py-3.5 bg-[#03060E]/75 backdrop-blur-xl border-b border-white/[0.07]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Mobile Trigger + Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileMenu}
            aria-label="Открыть навигацию"
            className="lg:hidden p-2 rounded-xl glass-panel text-slate-200 hover:text-cyan-300 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-lg sm:text-xl tracking-tight text-white">
                {currentNav.label}
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-blue-500/15 text-blue-300 border border-blue-400/25">
                <Sparkles className="w-3 h-3" />
                Узбекистан
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              {currentNav.desc} • Единый ситуационный центр
            </p>
          </div>
        </div>

        {/* Right: City Switcher, Live Clock, Telemetry, Notifications */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* City Switcher Pills */}
          <div className="hidden md:flex items-center p-1 rounded-xl bg-slate-900/80 border border-white/[0.08]">
            {cities.map((city) => {
              const active = city.id === selectedCityId;
              return (
                <button
                  key={city.id}
                  onClick={() => onSelectCity(city.id)}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    active ? "text-white" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="city-switcher-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-cyan-500/25 to-blue-500/25 border border-cyan-400/35"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-cyan-400" />
                    {city.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile City Dropdown */}
          <div className="md:hidden">
            <select
              aria-label="Выбор города"
              value={selectedCityId}
              onChange={(e) => onSelectCity(e.target.value)}
              className="bg-slate-900/90 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            >
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Live Telemetry Toggle */}
          <button
            onClick={onToggleLiveTelemetry}
            title="Переключить поток телеметрии в реальном времени"
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
              liveTelemetry
                ? "bg-emerald-500/12 border-emerald-400/30 text-emerald-300 shadow-[0_0_16px_-4px_rgba(16,185,129,0.35)]"
                : "bg-slate-900/80 border-white/10 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Radio className={`w-3.5 h-3.5 ${liveTelemetry ? "animate-pulse" : ""}`} />
            <span className="hidden sm:inline">
              {liveTelemetry ? "Live" : "Пауза"}
            </span>
          </button>

          {/* Tashkent Time */}
          <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/70 border border-white/[0.07] text-xs text-slate-300">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-mono-num">{nowText}</span>
            <span className="text-[10px] text-slate-500">UZT</span>
          </div>

          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setAlertsOpen((prev) => !prev);
                setUnreadCount(0);
              }}
              aria-label="Уведомления"
              className="relative p-2 rounded-xl glass-panel text-slate-300 hover:text-cyan-300 transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan-400 text-[#03060E] font-mono-num text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {alertsOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setAlertsOpen(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    className="absolute right-0 mt-2 w-80 sm:w-96 glass-panel rounded-2xl p-4 border border-cyan-400/25 shadow-2xl z-40"
                  >
                    <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/10">
                      <span className="font-display font-semibold text-sm text-white">
                        Оперативные оповещения
                      </span>
                      <span className="text-[11px] text-cyan-300">
                        {operatorName}
                      </span>
                    </div>
                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                      {events.slice(0, 4).map((ev) => (
                        <div
                          key={ev.id}
                          className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-start gap-2.5"
                        >
                          {ev.severity === "warning" ? (
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-slate-100 leading-snug">
                              {ev.title}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {ev.location} • {ev.time}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
