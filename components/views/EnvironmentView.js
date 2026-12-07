"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  Wind,
  Thermometer,
  Droplets,
  Trees,
  CloudCog,
  Sparkles,
} from "lucide-react";
import {
  AnimatedNumber,
  GlassCard,
  StatusBadge,
  ChartTooltip,
  formatTemp,
} from "@/components/ui/Primitives";
import { ECO_STATIONS, ENVIRONMENT_HOURLY } from "@/data/uzbekistanData";

export default function EnvironmentView({ city, tempUnit }) {
  const [ecoIrrigation, setEcoIrrigation] = useState(true);
  const [cityFilter, setCityFilter] = useState("Все");

  const aqiAdjust = ecoIrrigation ? -5 : 4;
  const currentAqi = Math.max(18, city.aqi + aqiAdjust);
  const currentCo2 = Math.max(365, city.co2 + (ecoIrrigation ? -10 : 8));

  const hourly = ENVIRONMENT_HOURLY.map((pt) => ({
    ...pt,
    aqi: Math.max(18, Math.round(pt.aqi * (currentAqi / 46))),
    co2: Math.max(360, pt.co2 + (ecoIrrigation ? -8 : 6)),
    tempDisplay:
      tempUnit === "F" ? Math.round((pt.temp * 9) / 5 + 32) : pt.temp,
  }));

  const stations = ECO_STATIONS.filter(
    (s) => cityFilter === "Все" || s.city === cityFilter
  ).map((s) => ({
    ...s,
    aqi: Math.max(18, s.aqi + aqiAdjust),
  }));

  const aqiStatus =
    currentAqi <= 50
      ? { label: "Хорошо (Норма ВОЗ)", tone: "emerald" }
      : currentAqi <= 100
      ? { label: "Умеренно", tone: "amber" }
      : { label: "Повышено", tone: "rose" };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <GlassCard className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display font-bold text-xl text-white">
              Экологический мониторинг и «Яшил Макон»
            </h2>
            <StatusBadge label={aqiStatus.label} tone={aqiStatus.tone} pulse />
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Контроль AQI, PM2.5, CO₂ и микроклимата • узел «{city.name}»
          </p>
        </div>

        <button
          onClick={() => setEcoIrrigation((v) => !v)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer shrink-0 ${
            ecoIrrigation
              ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-200 shadow-[0_0_20px_-4px_rgba(16,185,129,0.4)]"
              : "bg-white/[0.05] border-white/15 text-slate-300 hover:text-white"
          }`}
        >
          <Trees className="w-4 h-4" />
          {ecoIrrigation ? "Умный полив и пылеподавление: ВКЛ" : "Включить режим «Яшил Макон»"}
        </button>
      </GlassCard>

      {/* Eco KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <GlassCard delay={0.05} className="p-5">
          <div className="flex items-center justify-between mb-2">
            <Wind className="w-5 h-5 text-emerald-400" />
            <StatusBadge label="PM2.5 • 12.4 мкг/м³" tone="emerald" />
          </div>
          <div className="text-xs text-slate-400">Индекс качества воздуха (AQI)</div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-1">
            <AnimatedNumber value={currentAqi} suffix=" AQI" />
          </div>
        </GlassCard>

        <GlassCard delay={0.1} className="p-5">
          <div className="flex items-center justify-between mb-2">
            <CloudCog className="w-5 h-5 text-cyan-400" />
            <StatusBadge label="В пределах нормы" tone="cyan" />
          </div>
          <div className="text-xs text-slate-400">Концентрация CO₂</div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-1">
            <AnimatedNumber value={currentCo2} suffix=" ppm" />
          </div>
        </GlassCard>

        <GlassCard delay={0.15} className="p-5">
          <div className="flex items-center justify-between mb-2">
            <Thermometer className="w-5 h-5 text-amber-400" />
            <StatusBadge label={`Ветер ${city.wind} м/с`} tone="amber" />
          </div>
          <div className="text-xs text-slate-400">Температура воздуха</div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-1 font-mono-num">
            {formatTemp(city.temp, tempUnit)}
          </div>
        </GlassCard>

        <GlassCard delay={0.2} className="p-5">
          <div className="flex items-center justify-between mb-2">
            <Droplets className="w-5 h-5 text-blue-400" />
            <StatusBadge label="Автополив активен" tone="blue" />
          </div>
          <div className="text-xs text-slate-400">Относительная влажность</div>
          <div className="text-2xl sm:text-3xl font-bold text-white mt-1">
            <AnimatedNumber value={city.humidity} suffix="%" />
          </div>
        </GlassCard>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard delay={0.24} className="p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-semibold text-base text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Суточный профиль AQI и температуры
              </h3>
              <p className="text-xs text-slate-400">
                Почасовые замеры автоматических постов Узгидромета
              </p>
            </div>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourly} margin={{ top: 8, right: 10, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34D399" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#34D399" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  content={
                    <ChartTooltip
                      unitMap={{
                        aqi: "AQI",
                        tempDisplay: tempUnit === "F" ? "°F" : "°C",
                      }}
                    />
                  }
                />
                <Area type="monotone" dataKey="aqi" name="Индекс AQI" stroke="#34D399" strokeWidth={2.5} fill="url(#aqiGrad)" />
                <Area type="monotone" dataKey="tempDisplay" name="Температура" stroke="#FBBF24" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard delay={0.28} className="p-5 sm:p-6">
          <h3 className="font-display font-semibold text-base text-white mb-1">
            Уровень CO₂ по времени суток
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Концентрация углекислого газа (ppm)
          </p>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourly} margin={{ top: 8, right: 10, left: -14, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis domain={[340, 440]} stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip unitMap={{ co2: "ppm" }} />} />
                <Bar dataKey="co2" name="CO₂ (ppm)" fill="#22D3EE" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Eco Stations Network */}
      <GlassCard delay={0.32} className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-display font-semibold text-base text-white">
              Сеть стационарных экопостов Узбекистана
            </h3>
            <p className="text-xs text-slate-400">
              Реалтайм-сенсоры воздуха и микроклимата
            </p>
          </div>

          <div className="flex flex-wrap p-1 rounded-xl bg-slate-950/80 border border-white/[0.08]">
            {["Все", "Ташкент", "Самарканд", "Навои", "Бухара"].map((c) => (
              <button
                key={c}
                onClick={() => setCityFilter(c)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  cityFilter === c
                    ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {stations.map((st) => (
            <div
              key={st.id}
              className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.07] hover:border-emerald-400/30 transition-colors"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <div className="text-sm font-semibold text-white">{st.name}</div>
                  <div className="text-[11px] text-slate-400">{st.city}</div>
                </div>
                <StatusBadge
                  label={st.aqi <= 40 ? "Отлично" : st.aqi <= 50 ? "Хорошо" : "Умеренно"}
                  tone={st.aqi <= 50 ? "emerald" : "amber"}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-lg bg-slate-950/60">
                  <div className="text-[10px] text-slate-500">AQI</div>
                  <div className="font-mono-num text-sm font-bold text-emerald-300">
                    {st.aqi}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/60">
                  <div className="text-[10px] text-slate-500">PM2.5</div>
                  <div className="font-mono-num text-sm font-bold text-cyan-300">
                    {st.pm25}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/60">
                  <div className="text-[10px] text-slate-500">Темп.</div>
                  <div className="font-mono-num text-sm font-bold text-amber-300">
                    {formatTemp(st.temp, tempUnit)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
