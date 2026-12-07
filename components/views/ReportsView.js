"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  RotateCcw,
  MapPin,
  Clock,
  User,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { GlassCard, StatusBadge, AnimatedNumber } from "@/components/ui/Primitives";
import {
  TASHKENT_DISTRICTS,
  UZBEKISTAN_NETWORK_NODES,
} from "@/data/uzbekistanData";

const CATEGORIES = ["Дороги", "Освещение", "Экология", "Энергетика", "ЖКХ", "Транспорт"];
const PRIORITIES = ["Низкий", "Средний", "Высокий", "Критический"];
const STATUSES = ["Новое", "В работе", "Решено"];

const DISTRICT_CHOICES = Array.from(
  new Set([
    ...TASHKENT_DISTRICTS.map((d) => d.name),
    ...UZBEKISTAN_NETWORK_NODES.map((n) => n.name),
  ])
);

export default function ReportsView({
  reports,
  onCreateReport,
  onUpdateReport,
  onDeleteReport,
  onResetReports,
  prefillDistrict,
  openModalSignal,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Все");
  const [categoryFilter, setCategoryFilter] = useState("Все");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReport, setEditingReport] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    category: "Дороги",
    district: "Чиланзарский",
    priority: "Средний",
    status: "Новое",
    author: "Оператор NEXUS",
    description: "",
  });
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (openModalSignal > 0) {
      setEditingReport(null);
      setForm({
        title: "",
        category: "Дороги",
        district: prefillDistrict || "Юнусабадский",
        priority: "Средний",
        status: "Новое",
        author: "Оператор NEXUS",
        description: "",
      });
      setFormError("");
      setModalOpen(true);
    }
  }, [openModalSignal, prefillDistrict]);

  const openCreateModal = () => {
    setEditingReport(null);
    setForm({
      title: "",
      category: "Дороги",
      district: "Юнусабадский",
      priority: "Средний",
      status: "Новое",
      author: "Оператор NEXUS",
      description: "",
    });
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (report) => {
    setEditingReport(report);
    setForm({
      title: report.title,
      category: report.category,
      district: report.district,
      priority: report.priority,
      status: report.status,
      author: report.author,
      description: report.description,
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || form.title.trim().length < 4) {
      setFormError("Укажите заголовок обращения (минимум 4 символа).");
      return;
    }
    if (!form.description.trim()) {
      setFormError("Добавьте краткое описание ситуации.");
      return;
    }

    if (editingReport) {
      onUpdateReport(editingReport.id, form);
    } else {
      onCreateReport(form);
    }
    setModalOpen(false);
  };

  const filteredReports = reports.filter((r) => {
    const matchStatus = statusFilter === "Все" || r.status === statusFilter;
    const matchCat = categoryFilter === "Все" || r.category === categoryFilter;
    const matchQuery =
      !search.trim() ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.district.toLowerCase().includes(search.toLowerCase()) ||
      r.id.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchCat && matchQuery;
  });

  const stats = {
    total: reports.length,
    newCount: reports.filter((r) => r.status === "Новое").length,
    inProgress: reports.filter((r) => r.status === "В работе").length,
    resolved: reports.filter((r) => r.status === "Решено").length,
  };

  const priorityTone = (p) => {
    if (p === "Критический") return "rose";
    if (p === "Высокий") return "amber";
    if (p === "Средний") return "blue";
    return "slate";
  };

  const statusTone = (s) => {
    if (s === "Решено") return "emerald";
    if (s === "В работе") return "cyan";
    return "violet";
  };

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="text-xs text-slate-400">Всего обращений</div>
          <div className="text-2xl font-bold text-white mt-1">
            <AnimatedNumber value={stats.total} />
          </div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="text-xs text-slate-400">Новые заявки</div>
          <div className="text-2xl font-bold text-violet-300 mt-1">
            <AnimatedNumber value={stats.newCount} />
          </div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="text-xs text-slate-400">В работе</div>
          <div className="text-2xl font-bold text-cyan-300 mt-1">
            <AnimatedNumber value={stats.inProgress} />
          </div>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="text-xs text-slate-400">Выполнено</div>
          <div className="text-2xl font-bold text-emerald-300 mt-1">
            <AnimatedNumber value={stats.resolved} />
          </div>
        </GlassCard>
      </div>

      {/* Filters & Actions Bar */}
      <GlassCard className="p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по ID, району или тексту..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/50"
              />
            </div>

            <select
              aria-label="Фильтр по статусу"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-cyan-400/50"
            >
              <option value="Все">Все статусы</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              aria-label="Фильтр по категории"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-cyan-400/50"
            >
              <option value="Все">Все категории</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onResetReports}
              title="Восстановить демонстрационные обращения"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-xs text-slate-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Сброс демо
            </button>
            <button
              onClick={openCreateModal}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-semibold text-xs shadow-[0_0_20px_-4px_rgba(34,211,238,0.55)] hover:brightness-110 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Новое обращение
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Reports List */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredReports.map((report) => (
            <motion.div
              key={report.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className="glass-panel rounded-2xl p-4 sm:p-5 border border-white/[0.09] hover:border-cyan-400/25 transition-colors"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded-md bg-white/[0.06] text-cyan-300 border border-white/10">
                      #{report.id}
                    </span>
                    <StatusBadge label={report.status} tone={statusTone(report.status)} />
                    <StatusBadge label={report.priority} tone={priorityTone(report.priority)} />
                    <span className="text-xs px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-300 border border-blue-400/20">
                      {report.category}
                    </span>
                  </div>

                  <h3 className="font-display font-semibold text-base text-white">
                    {report.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {report.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                      {report.district}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {report.author}
                    </span>
                    <span className="flex items-center gap-1 font-mono-num">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {report.createdAt}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex sm:flex-row lg:flex-col items-center lg:items-end gap-2 shrink-0">
                  {report.status !== "Решено" && (
                    <button
                      onClick={() =>
                        onUpdateReport(report.id, { ...report, status: "Решено" })
                      }
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Решить
                    </button>
                  )}

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEditModal(report)}
                      aria-label="Редактировать"
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-200 text-xs transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5 text-cyan-300" />
                      Изм.
                    </button>

                    {deleteConfirmId === report.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            onDeleteReport(report.id);
                            setDeleteConfirmId(null);
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          Удалить?
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-2 py-1.5 rounded-xl bg-white/10 text-slate-300 text-xs cursor-pointer"
                        >
                          Нет
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirmId(report.id)}
                        aria-label="Удалить"
                        className="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/25 text-rose-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredReports.length === 0 && (
          <GlassCard className="p-10 text-center">
            <p className="text-sm text-slate-300">
              Обращения не найдены. Измените фильтры или создайте новую заявку.
            </p>
          </GlassCard>
        )}
      </div>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="relative z-10 w-full max-w-lg glass-panel rounded-2xl p-5 sm:p-6 border border-cyan-400/30 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
                <h3 className="font-display font-bold text-lg text-white">
                  {editingReport
                    ? `Редактирование заявки #${editingReport.id}`
                    : "Новое обращение в систему NEXUS"}
                </h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {formError && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-xs text-rose-200">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">
                    Заголовок обращения *
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Например: Сбой датчика освещения на ул. Навои"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">
                      Категория
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950/90 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">
                      Район / Город
                    </label>
                    <select
                      value={form.district}
                      onChange={(e) => setForm({ ...form, district: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950/90 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      {DISTRICT_CHOICES.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">
                      Приоритет
                    </label>
                    <select
                      value={form.priority}
                      onChange={(e) => setForm({ ...form, priority: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950/90 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">
                      Статус
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950/90 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1.5">
                    Описание проблемы *
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Опишите детали, адрес или показания датчика..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-medium text-slate-200 cursor-pointer"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-semibold text-xs hover:brightness-110 cursor-pointer"
                  >
                    {editingReport ? "Сохранить изменения" : "Отправить заявку"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
