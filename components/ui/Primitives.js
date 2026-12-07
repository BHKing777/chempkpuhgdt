"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

/**
 * Плавный анимированный счётчик чисел (поддерживает целые и дробные значения)
 */
export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 750,
  className = "",
}) {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(value);

  useEffect(() => {
    const startVal = prevValueRef.current;
    const endVal = Number(value) || 0;
    if (startVal === endVal) {
      setDisplayValue(endVal);
      return;
    }

    let rafId;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = startVal + (endVal - startVal) * eased;
      setDisplayValue(current);

      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        prevValueRef.current = endVal;
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration]);

  const formatted =
    decimals > 0
      ? Number(displayValue).toFixed(decimals)
      : Math.round(Number(displayValue)).toLocaleString("ru-RU");

  return (
    <span className={`font-mono-num ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Премиальная стеклянная карточка с плавным появлением
 */
export function GlassCard({
  children,
  className = "",
  delay = 0,
  interactive = false,
  onClick,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClick}
      className={`glass-panel rounded-2xl relative overflow-hidden ${
        interactive ? "glass-panel-interactive cursor-pointer" : ""
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Статусный бейдж с неоновым свечением
 */
export function StatusBadge({ label, tone = "cyan", pulse = false }) {
  const tones = {
    cyan: "bg-cyan-500/15 text-cyan-300 border-cyan-400/30",
    blue: "bg-blue-500/15 text-blue-300 border-blue-400/30",
    emerald: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
    amber: "bg-amber-500/15 text-amber-300 border-amber-400/30",
    rose: "bg-rose-500/15 text-rose-300 border-rose-400/30",
    violet: "bg-violet-500/15 text-violet-300 border-violet-400/30",
    slate: "bg-slate-500/15 text-slate-300 border-slate-400/30",
  };

  const dotColors = {
    cyan: "bg-cyan-400",
    blue: "bg-blue-400",
    emerald: "bg-emerald-400",
    amber: "bg-amber-400",
    rose: "bg-rose-400",
    violet: "bg-violet-400",
    slate: "bg-slate-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        tones[tone] || tones.cyan
      }`}
    >
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              dotColors[tone] || dotColors.cyan
            }`}
          />
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${
              dotColors[tone] || dotColors.cyan
            }`}
          />
        </span>
      )}
      {label}
    </span>
  );
}

/**
 * Кастомный стеклянный тултип для графиков Recharts
 */
export function ChartTooltip({ active, payload, label, unitMap = {} }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="glass-panel rounded-xl px-3.5 py-2.5 border border-cyan-400/25 shadow-2xl text-xs min-w-[150px]">
      {label && (
        <div className="font-display font-semibold text-slate-200 mb-1.5 pb-1 border-b border-white/10">
          {label}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color || "#22D3EE" }}
              />
              {entry.name}
            </span>
            <span className="font-mono-num font-semibold text-white">
              {typeof entry.value === "number"
                ? entry.value.toLocaleString("ru-RU")
                : entry.value}
              {unitMap[entry.dataKey] ? ` ${unitMap[entry.dataKey]}` : ""}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Форматирование температуры по настройкам
 */
export function formatTemp(celsius, unit = "C") {
  if (unit === "F") {
    return `${Math.round((celsius * 9) / 5 + 32)}°F`;
  }
  return `${Math.round(celsius)}°C`;
}
