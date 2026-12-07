"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from "recharts";
import {
  Car,
  Gauge,
  Bus,
  Video,
  Sparkles,
  Search,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";
import {
  AnimatedNumber,
  GlassCard,
  StatusBadge,
  ChartTooltip,
} from "@/components/ui/Primitives";
import { TRAFFIC_CORRIDORS, TRAFFIC_HOURLY_DATA } from "@/data/uzbekistanData";

export default function TrafficView({ city }) {
  const [statusFilter, setStatusFilter] = useState("Все");
  const [query, setQuery] = useState("");
  const [aiOptimized, setAiOptimized] = useState(true);

  const optimizationDelta = aiOptimized ? -8 : 0;
  const speedBonus = aiOptimized ? 6 : 0;

  const adjustedCorridors = TRAFFIC_CORRIDORS.map((c) => {
    const load = Math.max(18, Math.min(96, Math.round(c.load * (city.trafficLoad / 64) + optimizationDelta)));
    const speed = Math.max(16, c.speed + speedBonus);
    const status = load >= 78 ? "Затор" : load >= 55 ? "Плотно" : "Свободно";
    return { ...c, load, speed, status };
  });

  const filteredCorridors = adjustedCorridors.filter((c) => {
    const matchesStatus = statusFilter === "Все" || c.status === statusFilter;
    const matchesQuery =
      !query.trim() ||
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.district.toLowerCase().includes(query.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  const avgLoad = Math.round(
    adjustedCorridors.reduce((acc, c) => acc + c.load, 0) / adjustedCorridors.length
  );
  const avgSpeed = Math.round(
    adjustedCorridors.reduce((acc, c) => acc + c.speed, 0) / adjustedCorridors.length
  );

  const hourlyData = TRAFFIC_HOURLY_DATA.map((pt) => ({
    ...pt,
    auto: Math.max(15, Math.min(98, pt.auto + optimizationDelta)),
    avgSpeed: pt.avgSpeed + speedBonus,
  }));

  return (
    <div className="space-y-6">
      {/* Top Action & AI Control */}
      <GlassCard className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display font-bold text-xl text-white">
              Интеллектуальная транспортная система (ИТС)
            </h2>
            <StatusBadge
              label={aiOptimized ? "AI-светофоры активны" : "Ручной режим"}
              tone={aiOptimized ? "emerald" : "amber"}
              pulse={aiOptimized}
            />
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Мониторинг магистралей, метрополитена и электробусов в узле «{city.name}»
          </p>
        </div>

        <button
          onClick={() => setAiOptimized((v) => !v)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer shrink-0 ${
            aiOptimized
              ? "bg-cyan-500/20 border-cyan-400/40 text-cyan-200 shadow-[0_0_20px_-4px_rgba(34,211,238,0.4)]"
              : "bg-white/[0.05] border-white/15 text-slate-300 hover:text-white"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          {aiOptimized ? "Отключить AI-фазы" : "Включить AI-оптимизацию"}
        </button>
      </GlassCard>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <GlassCard delay={0.05} className="p-5">
          <div className="flex items-center justify-between mb-2">
            <Car className="w-5 h-5 text-blue-400" />
            <StatusBadge
              label={avgLoad >= 75 ? "Высокая" : avgLoad >= 55 ? "Средняя" : "Низкая"}
              tone={avgLoad >= 75 ? "rose" : avgLoad >= 55 ? "amber" : "emerald"}
            />
          </div>
          <div className="text-xs text-slate-400">Средняя загруженность</div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-1">
            <AnimatedNumber value={avgLoad} suffix="%" />
          </div>
        </GlassCard>

        <GlassCard delay={0.1} className="p-5">
          <div className="flex items-center justify-between mb-2">
            <Gauge className="w-5 h-5 text-cyan-400" />
            <StatusBadge label={aiOptimized ? "+6 км/ч AI" : "Базовая"} tone="cyan" />
          </div>
          <div className="text-xs text-slate-400">Средняя скорость потока</div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-1">
            <AnimatedNumber value={avgSpeed} suffix=" км/ч" />
          </div>
        </GlassCard>

        <GlassCard delay={0.15} className="p-5">
          <div className="flex items-center justify-between mb-2">
            <Bus className="w-5 h-5 text-emerald-400" />
            <StatusBadge label="Ташметро + Yutong" tone="emerald" />
          </div>
          <div className="text-xs text-slate-400">Доля общественного транспорта</div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-1">
            <AnimatedNumber value={46.8} decimals={1} suffix="%" />
          </div>
        </GlassCard>

        <GlassCard delay={0.2} className="p-5">
          <div className="flex items-center justify-between mb-2">
            <Video className="w-5 h-5 text-violet-400" />
            <StatusBadge label="99.2% онлайн" tone="violet" />
          </div>
          <div className="text-xs text-slate-400">Камеры видеоаналитики</div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-1">
            <AnimatedNumber value={city.id === "tashkent" ? 1420 : 410} />
          </div>
        </GlassCard>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard delay={0.22} className="p-5 sm:p-6">
          <h3 className="font-display font-semibold text-base text-white mb-1">
            Поток автотранспорта и общественного транспорта
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Интенсивность движения по часам суток (%)
          </p>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyData} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="autoGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="transitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="hour" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip unitMap={{ auto: "%", transit: "%" }} />} />
                <Area type="monotone" dataKey="transit" name="Электробусы и метро" stroke="#22D3EE" strokeWidth={2} fill="url(#transitGrad)" />
                <Area type="monotone" dataKey="auto" name="Личный автотранспорт" stroke="#3B82F6" strokeWidth={2} fill="url(#autoGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard delay={0.26} className="p-5 sm:p-6">
          <h3 className="font-display font-semibold text-base text-white mb-1">
            Динамика средней скорости
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Средняя скорость на ключевых проспектах (км/ч)
          </p>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hourlyData} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="hour" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip unitMap={{ avgSpeed: "км/ч" }} />} />
                <Line
                  type="monotone"
                  dataKey="avgSpeed"
                  name="Скорость потока"
                  stroke="#34D399"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#34D399", strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Corridors Table */}
      <GlassCard delay={0.3} className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            <h3 className="font-display font-semibold text-base text-white">
              Магистрали и транспортные коридоры
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск улицы..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/50"
              />
            </div>

            <div className="flex p-1 rounded-xl bg-slate-950/80 border border-white/[0.08]">
              {["Все", "Свободно", "Плотно", "Затор"].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    statusFilter === st
                      ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/30"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {filteredCorridors.map((c) => {
            const tone =
              c.status === "Затор"
                ? "rose"
                : c.status === "Плотно"
                ? "amber"
                : "emerald";
            const barColor =
              c.status === "Затор"
                ? "from-rose-500 to-orange-400"
                : c.status === "Плотно"
                ? "from-amber-400 to-yellow-300"
                : "from-emerald-400 to-cyan-400";

            return (
              <div
                key={c.id}
                className="p-3.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.05] border border-white/[0.07] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="min-w-0 md:w-1/3">
                  <div className="text-sm font-semibold text-white truncate">
                    {c.name}
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                    <span>{c.district}</span>
                    <span>•</span>
                    <span className="font-mono-num">{c.cameras} камер ИТС</span>
                  </div>
                </div>

                <div className="flex-1 max-w-md">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-400">Загрузка</span>
                    <span className="font-mono-num font-semibold text-white">
                      {c.load}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-500`}
                      style={{ width: `${c.load}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
                  <div className="text-right">
                    <div className="font-mono-num text-sm font-semibold text-cyan-300">
                      {c.speed} км/ч
                    </div>
                    <div className="text-[10px] text-slate-500 flex items-center gap-1 justify-end">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      {c.trend} за час
                    </div>
                  </div>
                  <StatusBadge label={c.status} tone={tone} />
                </div>
              </div>
            );
          })}
          {filteredCorridors.length === 0 && (
            <div className="text-center py-8 text-xs text-slate-400">
              Магистрали по заданному фильтру не найдены.
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
