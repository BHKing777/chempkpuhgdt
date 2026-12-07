"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  Zap,
  Sun,
  BatteryCharging,
  Lightbulb,
  CheckCircle2,
  Sliders,
} from "lucide-react";
import {
  AnimatedNumber,
  GlassCard,
  StatusBadge,
  ChartTooltip,
} from "@/components/ui/Primitives";
import {
  ENERGY_GENERATION_SERIES,
  ENERGY_SECTORS,
  SMART_GRIDS_UZ,
} from "@/data/uzbekistanData";

export default function EnergyView({ city }) {
  const [grids, setGrids] = useState(SMART_GRIDS_UZ);

  const toggleGridBalance = (id) => {
    setGrids((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const nextBalanced = !g.autoBalanced;
        return {
          ...g,
          autoBalanced: nextBalanced,
          load: nextBalanced ? Math.max(42, g.load - 9) : Math.min(95, g.load + 9),
        };
      })
    );
  };

  const scale =
    city.id === "tashkent"
      ? 1
      : city.id === "navoi"
      ? 0.43
      : city.id === "samarkand"
      ? 0.34
      : 0.26;

  const series = ENERGY_GENERATION_SERIES.map((pt) => ({
    ...pt,
    solar: Math.round(pt.solar * scale * (city.renewableShare / 29.4)),
    hydro: Math.round(pt.hydro * scale),
    thermal: Math.round(pt.thermal * scale),
  }));

  const renewableMw = Math.round((city.energyLoadMw * city.renewableShare) / 100);

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <GlassCard delay={0.05} className="p-5">
          <div className="flex items-center justify-between mb-2">
            <Zap className="w-5 h-5 text-cyan-400" />
            <StatusBadge label="Стабильно" tone="cyan" pulse />
          </div>
          <div className="text-xs text-slate-400">Текущая нагрузка сети</div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-1">
            <AnimatedNumber value={city.energyLoadMw} suffix=" МВт" />
          </div>
        </GlassCard>

        <GlassCard delay={0.1} className="p-5">
          <div className="flex items-center justify-between mb-2">
            <Sun className="w-5 h-5 text-amber-400" />
            <StatusBadge label={`${city.renewableShare}% ВИЭ`} tone="amber" />
          </div>
          <div className="text-xs text-slate-400">Генерация СЭС и ГЭС</div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-1">
            <AnimatedNumber value={renewableMw} suffix=" МВт" />
          </div>
        </GlassCard>

        <GlassCard delay={0.15} className="p-5">
          <div className="flex items-center justify-between mb-2">
            <BatteryCharging className="w-5 h-5 text-emerald-400" />
            <StatusBadge label="КПД сетей" tone="emerald" />
          </div>
          <div className="text-xs text-slate-400">Энергоэффективность</div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-1">
            <AnimatedNumber value={city.efficiency} decimals={1} suffix="%" />
          </div>
        </GlassCard>

        <GlassCard delay={0.2} className="p-5">
          <div className="flex items-center justify-between mb-2">
            <Lightbulb className="w-5 h-5 text-violet-400" />
            <StatusBadge label="-28% расход" tone="violet" />
          </div>
          <div className="text-xs text-slate-400">Умное уличное освещение</div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-1">
            <AnimatedNumber value={94.6} decimals={1} suffix="%" />
          </div>
        </GlassCard>
      </div>

      {/* Stacked Generation + Sector Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard delay={0.24} className="xl:col-span-2 p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="font-display font-semibold text-base sm:text-lg text-white">
              Баланс генерации: СЭС, ГЭС и ТЭС
            </h3>
            <p className="text-xs text-slate-400">
              Выработка электроэнергии по источникам (МВт) • узел «{city.name}»
            </p>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="solarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FBBF24" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#FBBF24" stopOpacity={0.05} />
                  </linearGradient>
                  <linearGradient id="hydroGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.05} />
                  </linearGradient>
                  <linearGradient id="thermalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="hour" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  content={
                    <ChartTooltip
                      unitMap={{ solar: "МВт", hydro: "МВт", thermal: "МВт" }}
                    />
                  }
                />
                <Area type="monotone" dataKey="thermal" stackId="1" name="ТЭС / Когенерация" stroke="#3B82F6" fill="url(#thermalGrad)" />
                <Area type="monotone" dataKey="hydro" stackId="1" name="ГЭС" stroke="#22D3EE" fill="url(#hydroGrad)" />
                <Area type="monotone" dataKey="solar" stackId="1" name="Солнечные СЭС" stroke="#FBBF24" fill="url(#solarGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Sector Breakdown Pie */}
        <GlassCard delay={0.28} className="p-5 sm:p-6 flex flex-col">
          <h3 className="font-display font-semibold text-base text-white mb-1">
            Структура потребления
          </h3>
          <p className="text-xs text-slate-400 mb-3">
            Распределение по городским секторам (%)
          </p>

          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ENERGY_SECTORS}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                >
                  {ENERGY_SECTORS.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="rgba(3,6,14,0.9)" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip unitMap={{ value: "%" }} />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 mt-2">
            {ENERGY_SECTORS.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-300">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                  {s.name}
                </span>
                <span className="font-mono-num font-semibold text-white">
                  {s.value}%
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Interactive Smart Grids */}
      <GlassCard delay={0.32} className="p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <div>
              <h3 className="font-display font-semibold text-base text-white">
                Управление умными энергоузлами (Smart Grid)
              </h3>
              <p className="text-xs text-slate-400">
                Интерактивная балансировка нагрузки и накопителей энергии
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {grids.map((g) => (
            <div
              key={g.id}
              className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.08] flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-white">{g.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Доля ВИЭ: <span className="text-amber-300 font-mono-num">{g.renewable}%</span> • Экономия:{" "}
                    <span className="text-emerald-300 font-mono-num">{g.savings}</span>
                  </div>
                </div>
                <StatusBadge
                  label={g.autoBalanced ? "AI-баланс" : "Пиковая"}
                  tone={g.autoBalanced ? "emerald" : "amber"}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-400">Загрузка трансформаторов</span>
                  <span className="font-mono-num font-semibold text-white">{g.load}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      g.load > 80
                        ? "bg-gradient-to-r from-amber-400 to-rose-500"
                        : "bg-gradient-to-r from-cyan-400 to-blue-500"
                    }`}
                    style={{ width: `${g.load}%` }}
                  />
                </div>
              </div>

              <button
                onClick={() => toggleGridBalance(g.id)}
                className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  g.autoBalanced
                    ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-200 hover:bg-emerald-500/25"
                    : "bg-cyan-500/15 border-cyan-400/35 text-cyan-200 hover:bg-cyan-500/25"
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {g.autoBalanced ? "Авто-балансировка активна (снять)" : "Запустить AI-балансировку"}
              </button>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
