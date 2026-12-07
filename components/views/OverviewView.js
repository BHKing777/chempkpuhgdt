"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import {
  Activity,
  Cpu,
  Wind,
  Zap,
  Car,
  ArrowUpRight,
  Compass,
  PlusCircle,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  MapPin,
} from "lucide-react";
import {
  AnimatedNumber,
  GlassCard,
  StatusBadge,
  ChartTooltip,
  formatTemp,
} from "@/components/ui/Primitives";
import { OVERVIEW_TIMELINE_BY_PERIOD, UZBEKISTAN_CITIES } from "@/data/uzbekistanData";

export default function OverviewView({
  city,
  events,
  reports,
  tempUnit,
  onNavigate,
  onOpenNewReport,
}) {
  const [period, setPeriod] = useState("24h");
  const [metric, setMetric] = useState("energy");
  const [eventFilter, setEventFilter] = useState("all");

  // Масштабируем временной ряд под выбранный город
  const scaleFactor =
    city.id === "tashkent"
      ? 1
      : city.id === "navoi"
      ? 0.43
      : city.id === "samarkand"
      ? 0.34
      : 0.26;

  const chartData = OVERVIEW_TIMELINE_BY_PERIOD[period].map((pt) => ({
    ...pt,
    energy: Math.round(pt.energy * scaleFactor),
    traffic: Math.max(12, Math.min(98, Math.round(pt.traffic * (city.trafficLoad / 64)))),
    aqi: Math.max(18, Math.round(pt.aqi * (city.aqi / 46))),
  }));

  const metricConfig = {
    energy: {
      label: "Нагрузка сети (МВт)",
      color: "#22D3EE",
      fillId: "gradEnergy",
      unit: "МВт",
    },
    traffic: {
      label: "Трафик (%)",
      color: "#3B82F6",
      fillId: "gradTraffic",
      unit: "%",
    },
    digital: {
      label: "Активность IoT (%)",
      color: "#A78BFA",
      fillId: "gradDigital",
      unit: "%",
    },
  };

  const activeMetric = metricConfig[metric];

  const filteredEvents =
    eventFilter === "all"
      ? events
      : events.filter((e) => e.type === eventFilter);

  const openReportsCount = reports.filter((r) => r.status !== "Решено").length;

  const kpiCards = [
    {
      title: "Индекс Smart City",
      value: city.smartIndex,
      decimals: 1,
      suffix: " / 100",
      delta: "+2.4% за месяц",
      icon: Activity,
      tone: "cyan",
      sub: `Регион: ${city.region}`,
    },
    {
      title: "Активные датчики IoT",
      value: city.activeSensors,
      decimals: 0,
      suffix: "",
      delta: "99.4% в сети",
      icon: Cpu,
      tone: "blue",
      sub: "Камеры ИТС, экопосты, счётчики",
    },
    {
      title: "Качество воздуха (AQI)",
      value: city.aqi,
      decimals: 0,
      suffix: " AQI",
      delta: city.aqi <= 50 ? "Чистый воздух" : "Умеренно",
      icon: Wind,
      tone: city.aqi <= 50 ? "emerald" : "amber",
      sub: `CO₂: ${city.co2} ppm • ${formatTemp(city.temp, tempUnit)}`,
    },
    {
      title: "Энергосеть и ВИЭ",
      value: city.energyLoadMw,
      decimals: 0,
      suffix: " МВт",
      delta: `${city.renewableShare}% СЭС/ГЭС`,
      icon: Zap,
      tone: "violet",
      sub: `КПД сети: ${city.efficiency}%`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <GlassCard className="p-5 sm:p-6 bg-gradient-to-r from-[#0B1633]/90 via-[#081026]/85 to-[#06182E]/85">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-20 w-72 h-40 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label="СИТУАЦИОННЫЙ ЦЕНТР ОНЛАЙН" tone="emerald" pulse />
              <span className="text-xs font-mono-num text-slate-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                {city.coordinates}
              </span>
            </div>

            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
              Умный город{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400 bg-clip-text text-transparent">
                {city.name}
              </span>
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Единая телеметрия городской инфраструктуры Республики Узбекистан. Население узла:{" "}
              <span className="text-white font-medium">{city.population}</span>, открытых обращений:{" "}
              <span className="text-cyan-300 font-mono-num font-semibold">{openReportsCount}</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => onNavigate("map")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-semibold text-sm shadow-[0_0_25px_-4px_rgba(34,211,238,0.6)] hover:brightness-110 transition-all cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              Открыть карту
            </button>
            <button
              onClick={onOpenNewReport}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 text-slate-100 text-sm font-medium transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-cyan-300" />
              Создать обращение
            </button>
          </div>
        </div>
      </GlassCard>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <GlassCard key={card.title} delay={idx * 0.06} interactive className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/[0.08]">
                  <Icon className="w-5 h-5 text-cyan-300" />
                </div>
                <StatusBadge label={card.delta} tone={card.tone} />
              </div>

              <div className="text-xs text-slate-400 font-medium mb-1">
                {card.title}
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                <AnimatedNumber
                  value={card.value}
                  decimals={card.decimals}
                  suffix={card.suffix}
                />
              </div>
              <div className="mt-2.5 pt-2.5 border-t border-white/[0.06] text-[11px] text-slate-400 flex items-center justify-between">
                <span>{card.sub}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Main Chart + Live Events */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Telemetry Area Chart */}
        <GlassCard delay={0.18} className="xl:col-span-2 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="font-display font-semibold text-base sm:text-lg text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Динамика городских систем
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {activeMetric.label} • узел «{city.name}»
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Metric Switch */}
              <div className="flex p-1 rounded-xl bg-slate-950/80 border border-white/[0.07]">
                {[
                  { id: "energy", label: "Энергия" },
                  { id: "traffic", label: "Трафик" },
                  { id: "digital", label: "IoT" },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMetric(m.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      metric === m.id
                        ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/30"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Period Switch */}
              <div className="flex p-1 rounded-xl bg-slate-950/80 border border-white/[0.07]">
                {[
                  { id: "24h", label: "24ч" },
                  { id: "7d", label: "7д" },
                  { id: "30d", label: "30д" },
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPeriod(p.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono-num transition-colors ${
                      period === p.id
                        ? "bg-blue-500/25 text-blue-200 border border-blue-400/30"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradMain" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={activeMetric.color} stopOpacity={0.45} />
                    <stop offset="95%" stopColor={activeMetric.color} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis
                  dataKey="time"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  content={
                    <ChartTooltip
                      unitMap={{ [metric]: activeMetric.unit }}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey={metric}
                  name={activeMetric.label}
                  stroke={activeMetric.color}
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#gradMain)"
                  animationDuration={850}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Live Events Stream */}
        <GlassCard delay={0.24} className="p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="font-display font-semibold text-base text-white">
              События города
            </h3>
            <StatusBadge label="Live" tone="cyan" pulse />
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {[
              { id: "all", label: "Все" },
              { id: "traffic", label: "Трафик" },
              { id: "energy", label: "Энергия" },
              { id: "env", label: "Эко" },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setEventFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                  eventFilter === f.id
                    ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/30"
                    : "bg-white/[0.04] text-slate-400 hover:text-slate-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[260px] pr-1">
            {filteredEvents.map((ev, i) => (
              <motion.div
                key={ev.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] transition-colors"
              >
                <div className="flex items-start gap-2.5">
                  {ev.severity === "warning" ? (
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-100 leading-snug">
                      {ev.title}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      {ev.detail}
                    </p>
                    <div className="flex items-center justify-between mt-2 text-[10px] text-slate-500">
                      <span className="text-cyan-300/80">{ev.location}</span>
                      <span className="font-mono-num">{ev.time}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Bottom: Uzbekistan Hubs Comparison & Quick Module Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard delay={0.28} className="p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-semibold text-base text-white">
                Сравнение хабов Узбекистана
              </h3>
              <p className="text-xs text-slate-400">
                Индекс цифровизации и доля зелёной энергии (%)
              </p>
            </div>
          </div>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={UZBEKISTAN_CITIES} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip unitMap={{ smartIndex: "баллов", renewableShare: "%" }} />} />
                <Bar dataKey="smartIndex" name="Smart Index" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                <Bar dataKey="renewableShare" name="Доля ВИЭ %" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard delay={0.32} className="p-5 sm:p-6">
          <h3 className="font-display font-semibold text-base text-white mb-4">
            Быстрый доступ к подсистемам
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                tab: "traffic",
                title: "Дорожная сеть ИТС",
                value: `${city.trafficLoad}% загрузка`,
                desc: "Адаптивные светофоры и камеры",
                icon: Car,
                color: "text-blue-300",
              },
              {
                tab: "environment",
                title: "Экомониторинг",
                value: `AQI ${city.aqi} • ${formatTemp(city.temp, tempUnit)}`,
                desc: "Станции PM2.5 и «Яшил Макон»",
                icon: Wind,
                color: "text-emerald-300",
              },
              {
                tab: "energy",
                title: "Энергосистема и СЭС",
                value: `${city.renewableShare}% ВИЭ`,
                desc: "Умные подстанции и освещение",
                icon: Zap,
                color: "text-amber-300",
              },
              {
                tab: "reports",
                title: "Портал обращений",
                value: `${openReportsCount} активных`,
                desc: "Заявки граждан и служб",
                icon: PlusCircle,
                color: "text-cyan-300",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  onClick={() => onNavigate(item.tab)}
                  className="text-left p-3.5 rounded-xl bg-white/[0.03] hover:bg-cyan-500/[0.08] border border-white/[0.08] hover:border-cyan-400/35 transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <Icon className={`w-4 h-4 ${item.color}`} />
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-300 transition-colors" />
                  </div>
                  <div className="text-xs font-semibold text-white">{item.title}</div>
                  <div className="font-mono-num text-sm font-bold text-cyan-300 mt-0.5">
                    {item.value}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{item.desc}</div>
                </button>
              );
            })}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
