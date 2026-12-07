"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Search,
  MapPin,
  Car,
  Wind,
  Zap,
  MessageSquareWarning,
  Navigation,
  ArrowRight,
  Globe2,
  Building2,
} from "lucide-react";
import { GlassCard, StatusBadge } from "@/components/ui/Primitives";
import {
  TASHKENT_DISTRICTS,
  MAP_MARKERS,
  UZBEKISTAN_NETWORK_NODES,
} from "@/data/uzbekistanData";

const LAYER_META = {
  all: { label: "Все слои", color: "#22D3EE" },
  traffic: { label: "Трафик", color: "#3B82F6", icon: Car },
  env: { label: "Экология", color: "#10B981", icon: Wind },
  energy: { label: "Энергия", color: "#F59E0B", icon: Zap },
  report: { label: "Обращения", color: "#F43F5E", icon: MessageSquareWarning },
};

export default function CityMapView({ onNavigate, onCreateReportForDistrict }) {
  const [mapMode, setMapMode] = useState("tashkent"); // "tashkent" | "uzbekistan"
  const [layer, setLayer] = useState("all");
  const [zoom, setZoom] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState(TASHKENT_DISTRICTS[1]); // Юнусабад по умолчанию
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [selectedUzNode, setSelectedUzNode] = useState(UZBEKISTAN_NETWORK_NODES[8]); // Ташкент

  const filteredMarkers = MAP_MARKERS.filter((m) => {
    const matchesLayer = layer === "all" || m.type === layer;
    const matchesSearch =
      !search.trim() ||
      m.label.toLowerCase().includes(search.toLowerCase()) ||
      m.district.toLowerCase().includes(search.toLowerCase());
    return matchesLayer && matchesSearch;
  });

  const getDistrictFill = (d, isSelected) => {
    if (isSelected) return "rgba(34, 211, 238, 0.24)";
    if (d.status === "warning") return "rgba(245, 158, 11, 0.14)";
    if (d.status === "busy") return "rgba(59, 130, 246, 0.15)";
    return "rgba(15, 23, 42, 0.72)";
  };

  const getDistrictStroke = (d, isSelected) => {
    if (isSelected) return "#22D3EE";
    if (d.status === "warning") return "rgba(251, 191, 36, 0.55)";
    if (d.status === "busy") return "rgba(96, 165, 250, 0.5)";
    return "rgba(56, 189, 248, 0.28)";
  };

  return (
    <div className="space-y-5">
      {/* Map Toolbar */}
      <GlassCard className="p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Map Mode Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex p-1 rounded-xl bg-slate-950/80 border border-white/[0.08]">
              <button
                onClick={() => {
                  setMapMode("tashkent");
                  setSelectedMarker(null);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mapMode === "tashkent"
                    ? "bg-gradient-to-r from-cyan-500/25 to-blue-500/25 text-cyan-200 border border-cyan-400/35"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                Районы Ташкента
              </button>
              <button
                onClick={() => {
                  setMapMode("uzbekistan");
                  setSelectedMarker(null);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mapMode === "uzbekistan"
                    ? "bg-gradient-to-r from-cyan-500/25 to-blue-500/25 text-cyan-200 border border-cyan-400/35"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" />
                Сеть Узбекистана
              </button>
            </div>

            {mapMode === "tashkent" && (
              <div className="flex flex-wrap items-center gap-1.5">
                {Object.entries(LAYER_META).map(([key, meta]) => (
                  <button
                    key={key}
                    onClick={() => setLayer(key)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                      layer === key
                        ? "bg-cyan-500/18 border-cyan-400/40 text-white"
                        : "bg-white/[0.03] border-white/[0.07] text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: meta.color }}
                    />
                    {meta.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search & Zoom */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  mapMode === "tashkent"
                    ? "Поиск района или маркера..."
                    : "Поиск города..."
                }
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/50"
              />
            </div>

            <div className="flex items-center gap-1 bg-slate-950/80 border border-white/10 rounded-xl p-1">
              <button
                onClick={() => setZoom((z) => Math.min(1.45, +(z + 0.15).toFixed(2)))}
                aria-label="Увеличить"
                className="p-1.5 rounded-lg text-slate-300 hover:text-cyan-300 hover:bg-white/5 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono-num text-[11px] text-slate-400 px-1">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))}
                aria-label="Уменьшить"
                className="p-1.5 rounded-lg text-slate-300 hover:text-cyan-300 hover:bg-white/5 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setZoom(1)}
                aria-label="Сбросить масштаб"
                className="p-1.5 rounded-lg text-slate-300 hover:text-cyan-300 hover:bg-white/5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Main Map Canvas + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* SVG Interactive Map Canvas */}
        <GlassCard className="xl:col-span-2 p-4 sm:p-5 min-h-[500px] flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>
                {mapMode === "tashkent"
                  ? "Векторная ГИС-схема Ташкента (13 кластеров)"
                  : "Магистральная Smart-сеть Республики Узбекистан"}
              </span>
            </div>
            <StatusBadge
              label={
                mapMode === "tashkent"
                  ? `${filteredMarkers.length} активных маркеров`
                  : "12 региональных узлов"
              }
              tone="cyan"
              pulse
            />
          </div>

          <div className="relative flex-1 rounded-2xl bg-[#040916] border border-cyan-500/15 overflow-hidden flex items-center justify-center">
            {/* Radar Sweep Subtle Background */}
            <div
              className="absolute inset-0 pointer-events-none opacity-30"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 50% 50%, rgba(34,211,238,0.14), transparent 65%)",
              }}
            />

            <motion.div
              animate={{ scale: zoom }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              className="w-full h-full flex items-center justify-center p-2"
            >
              {mapMode === "tashkent" ? (
                <svg
                  viewBox="0 0 840 550"
                  className="w-full h-auto max-h-[470px] select-none"
                >
                  <defs>
                    <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    <linearGradient id="riverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#0284C7" stopOpacity="0.65" />
                      <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.25" />
                    </linearGradient>
                  </defs>

                  {/* Coordinate Grid Lines */}
                  {[100, 200, 300, 400, 500, 600, 700].map((x) => (
                    <line
                      key={`vx-${x}`}
                      x1={x}
                      y1={15}
                      x2={x}
                      y2={535}
                      stroke="rgba(56,189,248,0.06)"
                      strokeDasharray="4 4"
                    />
                  ))}
                  {[100, 200, 300, 400].map((y) => (
                    <line
                      key={`hy-${y}`}
                      x1={25}
                      y1={y}
                      x2={815}
                      y2={y}
                      stroke="rgba(56,189,248,0.06)"
                      strokeDasharray="4 4"
                    />
                  ))}

                  {/* District Polygons */}
                  {TASHKENT_DISTRICTS.map((d) => {
                    const isSelected = selectedDistrict?.id === d.id && !selectedMarker;
                    const matchesSearch =
                      !search.trim() ||
                      d.name.toLowerCase().includes(search.toLowerCase());

                    return (
                      <g
                        key={d.id}
                        onClick={() => {
                          setSelectedDistrict(d);
                          setSelectedMarker(null);
                        }}
                        className="cursor-pointer transition-opacity"
                        style={{ opacity: matchesSearch ? 1 : 0.25 }}
                      >
                        <path
                          d={d.path}
                          fill={getDistrictFill(d, isSelected)}
                          stroke={getDistrictStroke(d, isSelected)}
                          strokeWidth={isSelected ? 2.4 : 1.2}
                          filter={isSelected ? "url(#neonGlow)" : undefined}
                        />
                        <text
                          x={d.labelPos.x}
                          y={d.labelPos.y}
                          textAnchor="middle"
                          className="pointer-events-none fill-slate-200 text-[10px] font-medium"
                        >
                          {d.name.replace("ский", "")}
                        </text>
                        <text
                          x={d.labelPos.x}
                          y={d.labelPos.y + 12}
                          textAnchor="middle"
                          className="pointer-events-none fill-cyan-400/80 text-[8.5px] font-mono"
                        >
                          AQI {d.aqi} • {d.traffic}%
                        </text>
                      </g>
                    );
                  })}

                  {/* Анхор и Чирчик (Водные артерии) */}
                  <path
                    d="M 395,28 Q 360,155 310,235 T 230,390"
                    fill="none"
                    stroke="url(#riverGrad)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 730,110 Q 655,260 580,360 T 410,505"
                    fill="none"
                    stroke="url(#riverGrad)"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />

                  {/* Главные магистрали (МКАД и пр. Амира Темура / Бунёдкор) */}
                  <ellipse
                    cx="345"
                    cy="255"
                    rx="145"
                    ry="118"
                    fill="none"
                    stroke="rgba(59,130,246,0.4)"
                    strokeWidth="1.8"
                    strokeDasharray="6 4"
                  />
                  <line
                    x1="378"
                    y1="40"
                    x2="352"
                    y2="450"
                    stroke="rgba(34,211,238,0.35)"
                    strokeWidth="1.6"
                  />
                  <line
                    x1="125"
                    y1="320"
                    x2="650"
                    y2="180"
                    stroke="rgba(34,211,238,0.3)"
                    strokeWidth="1.5"
                  />

                  {/* Interactive Beacons / Markers */}
                  {filteredMarkers.map((m) => {
                    const color = LAYER_META[m.type]?.color || "#22D3EE";
                    const isMarkerSelected = selectedMarker?.id === m.id;
                    return (
                      <g
                        key={m.id}
                        transform={`translate(${m.x}, ${m.y})`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedMarker(m);
                        }}
                        className="cursor-pointer"
                      >
                        <circle
                          r={isMarkerSelected ? 18 : 13}
                          fill={color}
                          opacity="0.18"
                          className="animate-pulse"
                        />
                        <circle
                          r={isMarkerSelected ? 8 : 6}
                          fill={color}
                          stroke="#03060E"
                          strokeWidth="2"
                          filter="url(#neonGlow)"
                        />
                        <title>{`${m.label} (${m.metric})`}</title>
                      </g>
                    );
                  })}
                </svg>
              ) : (
                /* Карта сети умных городов Узбекистана */
                <svg
                  viewBox="0 0 860 520"
                  className="w-full h-auto max-h-[470px] select-none"
                >
                  <defs>
                    <filter id="uzGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="3.5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Стилизованный контур Республики Узбекистан */}
                  <path
                    d="M 85,75 L 220,55 L 275,130 L 365,175 L 495,180 L 605,120 L 685,140 L 755,175 L 820,210 L 785,275 L 700,260 L 645,235 L 595,295 L 555,390 L 545,465 L 485,455 L 435,380 L 340,340 L 250,245 L 155,210 L 95,165 Z"
                    fill="rgba(15, 23, 42, 0.72)"
                    stroke="rgba(34, 211, 238, 0.4)"
                    strokeWidth="2"
                  />

                  {/* Магистральные оптоволоконные и энергокоридоры */}
                  {[
                    ["nukus", "urgench"],
                    ["urgench", "bukhara"],
                    ["bukhara", "navoi"],
                    ["navoi", "samarkand"],
                    ["samarkand", "jizzakh"],
                    ["jizzakh", "tashkent"],
                    ["tashkent", "namangan"],
                    ["namangan", "andijan"],
                    ["andijan", "fergana"],
                    ["fergana", "tashkent"],
                    ["samarkand", "karshi"],
                    ["karshi", "termez"],
                    ["bukhara", "karshi"],
                  ].map(([aId, bId]) => {
                    const a = UZBEKISTAN_NETWORK_NODES.find((n) => n.id === aId);
                    const b = UZBEKISTAN_NETWORK_NODES.find((n) => n.id === bId);
                    if (!a || !b) return null;
                    return (
                      <line
                        key={`${aId}-${bId}`}
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke="rgba(59, 130, 246, 0.45)"
                        strokeWidth="1.6"
                        strokeDasharray="5 4"
                      />
                    );
                  })}

                  {/* Узлы городов */}
                  {UZBEKISTAN_NETWORK_NODES.filter(
                    (n) =>
                      !search.trim() ||
                      n.name.toLowerCase().includes(search.toLowerCase())
                  ).map((node) => {
                    const isActive = selectedUzNode?.id === node.id;
                    const color = node.status === "warning" ? "#F59E0B" : "#22D3EE";
                    return (
                      <g
                        key={node.id}
                        transform={`translate(${node.x}, ${node.y})`}
                        onClick={() => setSelectedUzNode(node)}
                        className="cursor-pointer"
                      >
                        <circle
                          r={isActive ? 20 : 12}
                          fill={color}
                          opacity="0.18"
                          className="animate-pulse"
                        />
                        <circle
                          r={isActive ? 8 : 5.5}
                          fill={color}
                          stroke="#03060E"
                          strokeWidth="2"
                          filter="url(#uzGlow)"
                        />
                        <text
                          y={-12}
                          textAnchor="middle"
                          className={`text-[10.5px] font-semibold ${
                            isActive ? "fill-cyan-200" : "fill-slate-200"
                          }`}
                        >
                          {node.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
            </motion.div>

            {/* Map Legend Overlay */}
            <div className="absolute bottom-3 left-3 right-3 sm:right-auto flex flex-wrap items-center gap-3 px-3 py-2 rounded-xl bg-[#03060E]/85 backdrop-blur-md border border-white/10 text-[11px] text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                Оптимально
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                Повышенный поток
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                Требует внимания
              </span>
            </div>
          </div>
        </GlassCard>

        {/* Right Side Inspector */}
        <GlassCard className="p-5 flex flex-col justify-between">
          <AnimatePresence mode="wait">
            {mapMode === "uzbekistan" && selectedUzNode ? (
              <motion.div
                key={selectedUzNode.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-cyan-400 font-semibold">
                      Региональный хаб
                    </span>
                    <h3 className="font-display font-bold text-xl text-white mt-0.5">
                      г. {selectedUzNode.name}
                    </h3>
                  </div>
                  <StatusBadge
                    label={selectedUzNode.status === "warning" ? "Пылевая нагрузка" : "Штатно"}
                    tone={selectedUzNode.status === "warning" ? "amber" : "emerald"}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
                    <div className="text-[11px] text-slate-400">Smart Index</div>
                    <div className="font-mono-num text-lg font-bold text-cyan-300 mt-0.5">
                      {selectedUzNode.smartIndex}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
                    <div className="text-[11px] text-slate-400">Воздух AQI</div>
                    <div className="font-mono-num text-lg font-bold text-emerald-300 mt-0.5">
                      {selectedUzNode.aqi}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-400/20">
                  <div className="text-xs font-semibold text-blue-200 mb-1">
                    Ключевой энергообъект
                  </div>
                  <div className="text-sm text-white">{selectedUzNode.energy}</div>
                </div>

                <div className="pt-2 space-y-2">
                  <button
                    onClick={() => onNavigate("energy")}
                    className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-cyan-500/15 border border-white/10 text-xs font-medium text-white transition-colors cursor-pointer"
                  >
                    <span>Открыть аналитику ВИЭ и сетей</span>
                    <ArrowRight className="w-4 h-4 text-cyan-300" />
                  </button>
                  <button
                    onClick={() => onCreateReportForDistrict(selectedUzNode.name)}
                    className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-xs font-semibold text-cyan-200 transition-colors cursor-pointer"
                  >
                    <span>Создать заявку для узла</span>
                    <MapPin className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ) : selectedMarker ? (
              <motion.div
                key={selectedMarker.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-cyan-400 font-semibold">
                      Датчик / Маркер карты
                    </span>
                    <h3 className="font-display font-bold text-lg text-white mt-0.5">
                      {selectedMarker.label}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Район: {selectedMarker.district}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedMarker(null)}
                    className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    К району
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-400/25">
                  <div className="text-[11px] text-cyan-300">Текущая метрика</div>
                  <div className="font-mono-num text-lg font-bold text-white mt-0.5">
                    {selectedMarker.metric}
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed bg-white/[0.03] p-3.5 rounded-xl border border-white/[0.06]">
                  {selectedMarker.detail}
                </p>

                <button
                  onClick={() => onCreateReportForDistrict(selectedMarker.district)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-semibold text-xs cursor-pointer"
                >
                  <MessageSquareWarning className="w-4 h-4" />
                  Оформить инцидент по объекту
                </button>
              </motion.div>
            ) : (
              <motion.div
                key={selectedDistrict.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-cyan-400 font-semibold">
                      Инспектор района
                    </span>
                    <h3 className="font-display font-bold text-xl text-white mt-0.5">
                      {selectedDistrict.name}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Население: {selectedDistrict.population}
                    </p>
                  </div>
                  <StatusBadge
                    label={
                      selectedDistrict.status === "warning"
                        ? "Внимание"
                        : selectedDistrict.status === "busy"
                        ? "Плотно"
                        : "Норма"
                    }
                    tone={
                      selectedDistrict.status === "warning"
                        ? "amber"
                        : selectedDistrict.status === "busy"
                        ? "blue"
                        : "emerald"
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
                    <div className="text-[11px] text-slate-400">Трафик</div>
                    <div className="font-mono-num text-lg font-bold text-blue-300 mt-0.5">
                      {selectedDistrict.traffic}%
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
                    <div className="text-[11px] text-slate-400">Воздух AQI</div>
                    <div className="font-mono-num text-lg font-bold text-emerald-300 mt-0.5">
                      {selectedDistrict.aqi}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
                    <div className="text-[11px] text-slate-400">Энергия</div>
                    <div className="font-mono-num text-lg font-bold text-cyan-300 mt-0.5">
                      {selectedDistrict.energyMw} МВт
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
                    <div className="text-[11px] text-slate-400">IoT-датчики</div>
                    <div className="font-mono-num text-lg font-bold text-white mt-0.5">
                      {selectedDistrict.sensors.toLocaleString("ru-RU")}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300 mb-1">
                    <Navigation className="w-3.5 h-3.5" />
                    Ключевая зона
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {selectedDistrict.highlight}
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  <button
                    onClick={() => onNavigate("traffic")}
                    className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 text-xs font-medium text-slate-100 transition-colors cursor-pointer"
                  >
                    <span>Детализация трафика района</span>
                    <ArrowRight className="w-4 h-4 text-cyan-300" />
                  </button>
                  <button
                    onClick={() => onCreateReportForDistrict(selectedDistrict.name)}
                    className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-xs font-semibold text-cyan-200 transition-colors cursor-pointer"
                  >
                    <span>Создать обращение в районе</span>
                    <MessageSquareWarning className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-5 pt-4 border-t border-white/[0.07] text-[11px] text-slate-500 flex items-center justify-between">
            <span>Кликните по району или маяку на карте</span>
            <span className="font-mono-num text-cyan-400/80">GIS v4.2</span>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
