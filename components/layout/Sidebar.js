"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Map,
  Car,
  Wind,
  Zap,
  MessageSquareWarning,
  Settings,
  Cpu,
  ChevronLeft,
  ChevronRight,
  X,
  ShieldCheck,
} from "lucide-react";

export const NAV_ITEMS = [
  { id: "overview", label: "Обзор", desc: "Сводка и события", icon: LayoutDashboard },
  { id: "map", label: "Карта города", desc: "Ташкент и Узбекистан", icon: Map },
  { id: "traffic", label: "Трафик", desc: "ИТС и магистрали", icon: Car },
  { id: "environment", label: "Экология", desc: "AQI, CO₂ и климат", icon: Wind },
  { id: "energy", label: "Энергетика", desc: "Сети и ВИЭ", icon: Zap },
  { id: "reports", label: "Обращения", desc: "Реестр заявок", icon: MessageSquareWarning },
  { id: "settings", label: "Настройки", desc: "Система и тема", icon: Settings },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  openReportsCount,
  activeCityName,
}) {
  const renderNavContent = (isMobile = false) => {
    const isCompact = collapsed && !isMobile;

    return (
      <div className="flex flex-col h-full">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-4 py-5 border-b border-white/[0.07]">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="relative shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 p-[1px] shadow-[0_0_24px_rgba(34,211,238,0.35)]">
              <div className="w-full h-full rounded-[11px] bg-[#060C1C] flex items-center justify-center">
                <Cpu className="w-5 h-5 text-cyan-300" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#060C1C]" />
            </div>

            {!isCompact && (
              <motion.div
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className="min-w-0"
              >
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-lg tracking-wider bg-gradient-to-r from-white via-cyan-200 to-blue-400 bg-clip-text text-transparent">
                    NEXUS
                  </span>
                  <span className="text-[10px] font-mono-num uppercase px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-400/25">
                    UZ
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">
                  Smart City • {activeCityName}
                </p>
              </motion.div>
            )}
          </div>

          {isMobile ? (
            <button
              onClick={onCloseMobile}
              aria-label="Закрыть меню"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={onToggleCollapse}
              aria-label="Свернуть панель"
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-white/5 transition-colors"
            >
              {isCompact ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {!isCompact && (
            <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Модули управления
            </div>
          )}

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const showBadge = item.id === "reports" && openReportsCount > 0;

            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  if (isMobile) onCloseMobile();
                }}
                title={isCompact ? item.label : undefined}
                className={`group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                  isActive
                    ? "text-white"
                    : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]"
                } ${isCompact ? "justify-center" : ""}`}
              >
                {isActive && (
                  <motion.div
                    layoutId={isMobile ? "mobile-nav-pill" : "desktop-nav-pill"}
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-500/20 via-blue-500/15 to-transparent border border-cyan-400/30 shadow-[0_0_24px_-6px_var(--accent-glow)]"
                  />
                )}

                <div className="relative z-10 flex items-center justify-center shrink-0">
                  <Icon
                    className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                      isActive ? "text-cyan-300" : "text-slate-400 group-hover:text-cyan-200"
                    }`}
                  />
                </div>

                {!isCompact && (
                  <div className="relative z-10 flex-1 min-w-0">
                    <div className="text-sm font-medium leading-tight truncate">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                )}

                {showBadge && (
                  <span
                    className={`relative z-10 font-mono-num text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 ${
                      isCompact ? "absolute -top-1 -right-1 scale-75" : ""
                    }`}
                  >
                    {openReportsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* System Health Footer */}
        <div className="p-3 border-t border-white/[0.07]">
          {isCompact ? (
            <div className="flex justify-center py-2" title="Узлы Узбекистана онлайн">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
            </div>
          ) : (
            <div className="rounded-xl bg-gradient-to-br from-slate-900/90 to-slate-950/90 border border-white/[0.07] p-3">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Кластер UzGov Cloud</span>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Задержка телеметрии <span className="font-mono-num text-cyan-300">14 мс</span> • Аптайм{" "}
                <span className="font-mono-num text-slate-200">99.96%</span>
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen glass-panel border-y-0 border-l-0 border-r border-white/[0.08] transition-all duration-300 z-30 ${
          collapsed ? "w-[82px]" : "w-[272px]"
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -290 }}
              animate={{ x: 0 }}
              exit={{ x: -290 }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
              className="fixed inset-y-0 left-0 w-[280px] bg-[#060B18]/95 backdrop-blur-2xl border-r border-white/10 z-50 lg:hidden"
            >
              {renderNavContent(true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
