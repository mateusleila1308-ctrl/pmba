"use client";

import {
  AlertTriangle,
  BatteryLow,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Dumbbell,
  FileWarning,
  Flame,
  Moon,
  Sparkles,
  Trophy,
} from "lucide-react";
import { DayRecord, ErrorEntry } from "@/types";
import {
  addDays,
  formatBRDate,
  getDayNamePT,
  getTasksForDay,
  getWeekForDate,
  parseISODate,
  WEEKS,
} from "@/lib/schedule";
import { TimerCard } from "./TimerCard";

interface HojeTabProps {
  selectedDate: string;
  onChangeDate: (isoDate: string) => void;
  dayRecord: DayRecord;
  onToggleTask: (taskId: string) => void;
  onToggleTiredMode: () => void;
  onToggleTiredTask: () => void;
  errors: ErrorEntry[];
  onMarkReview: (id: string, type: "d1" | "d7", done: boolean) => void;
  streak: number;
}

export function HojeTab({
  selectedDate,
  onChangeDate,
  dayRecord,
  onToggleTask,
  onToggleTiredMode,
  onToggleTiredTask,
  errors,
  onMarkReview,
  streak,
}: HojeTabProps) {
  const dateObj = parseISODate(selectedDate);
  const dayOfWeek = dateObj.getDay();
  const weekInfo = getWeekForDate(selectedDate);
  const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;
  const tasks = getTasksForDay(dayOfWeek, weekInfo);

  // Pending reviews due today or overdue
  const dueReviews = errors.flatMap((err) => {
    const items: Array<{ err: ErrorEntry; type: "d1" | "d7"; dueDate: string; overdue: boolean }> =
      [];
    if (!err.reviewD1Done && err.reviewD1Date <= selectedDate) {
      items.push({
        err,
        type: "d1",
        dueDate: err.reviewD1Date,
        overdue: err.reviewD1Date < selectedDate,
      });
    }
    if (!err.reviewD7Done && err.reviewD7Date <= selectedDate) {
      items.push({
        err,
        type: "d7",
        dueDate: err.reviewD7Date,
        overdue: err.reviewD7Date < selectedDate,
      });
    }
    return items;
  });

  const visibleTasks =
    dayRecord.tiredMode && isWeekday ? tasks.filter((t) => !t.isNightBlock) : tasks;

  const totalCount =
    dayRecord.tiredMode && isWeekday ? visibleTasks.length + 1 : visibleTasks.length;
  const doneCount =
    visibleTasks.filter((t) => dayRecord.completedTaskIds.includes(t.id)).length +
    (dayRecord.tiredMode && isWeekday && dayRecord.tiredTaskDone ? 1 : 0);

  const phaseBadgeClass =
    weekInfo.phase === "Base"
      ? "bg-blue-500/20 text-blue-300 border-blue-500/40"
      : weekInfo.phase === "Avanço"
      ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/40"
      : "bg-green-500/20 text-green-300 border-green-500/40";

  return (
    <div className="space-y-4">
      {/* Header / Date & Week Selector */}
      <div className="relative overflow-hidden rounded-3xl border border-blue-500/35 bg-gradient-to-br from-[#071430]/95 via-[#091b42]/90 to-[#061128]/95 p-5 shadow-[0_0_35px_rgba(37,99,235,0.16)] backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${phaseBadgeClass}`}>
              Semana {weekInfo.week} • {weekInfo.phase}
            </span>
            {weekInfo.isSimulado && (
              <span className="inline-flex items-center gap-1 rounded-full border border-red-500/40 bg-red-500/20 px-2.5 py-0.5 text-xs font-bold text-red-300">
                <Trophy className="h-3 w-3" />
                Simulado
              </span>
            )}
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-bg-elevated px-3 py-1 text-xs font-semibold text-amber-300">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            {streak} {streak === 1 ? "dia seguido" : "dias seguidos"}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            onClick={() => onChangeDate(addDays(selectedDate, -1))}
            className="rounded-xl border border-bg-border bg-bg-elevated p-2 text-slate-300 transition hover:bg-slate-700"
            aria-label="Dia anterior"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="text-center">
            <h2 className="text-lg font-bold text-white sm:text-xl">
              {getDayNamePT(dayOfWeek)}
            </h2>
            <p className="text-xs text-slate-400">
              {formatBRDate(selectedDate)} • {weekInfo.labelRange}
            </p>
          </div>

          <button
            onClick={() => onChangeDate(addDays(selectedDate, 1))}
            className="rounded-xl border border-bg-border bg-bg-elevated p-2 text-slate-300 transition hover:bg-slate-700"
            aria-label="Próximo dia"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Manual Week Jump */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
          {WEEKS.map((w) => (
            <button
              key={w.week}
              onClick={() => onChangeDate(w.startDate)}
              className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                w.week === weekInfo.week
                  ? "border-accent-blue bg-accent-blue/20 text-blue-300"
                  : w.isSimulado
                  ? "border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                  : "border-bg-border bg-bg-elevated/60 text-slate-400 hover:text-white"
              }`}
            >
              S{w.week}
            </button>
          ))}
        </div>
      </div>

      {/* Due Reviews Alert */}
      {dueReviews.length > 0 && (
        <div className="rounded-2xl border border-yellow-500/40 bg-yellow-500/10 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-yellow-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              {dueReviews.length}{" "}
              {dueReviews.length === 1 ? "revisão pendente" : "revisões pendentes"} para hoje
            </span>
          </div>
          <div className="space-y-2">
            {dueReviews.map(({ err, type, dueDate, overdue }) => (
              <div
                key={`${err.id}-${type}`}
                className="flex items-start justify-between gap-3 rounded-xl border border-yellow-500/20 bg-bg-card/80 p-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                        overdue
                          ? "bg-red-500/20 text-red-300"
                          : "bg-yellow-500/20 text-yellow-300"
                      }`}
                    >
                      {type.toUpperCase()} {overdue ? "• Atrasada" : "• Hoje"}
                    </span>
                    <span className="text-xs font-semibold text-white">{err.subject}</span>
                    <span className="text-xs text-slate-400">({formatBRDate(dueDate)})</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-200">{err.topic}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-400">{err.description}</p>
                </div>
                <button
                  onClick={() => onMarkReview(err.id, type, true)}
                  className="shrink-0 rounded-lg bg-accent-green/20 px-3 py-1.5 text-xs font-bold text-accent-green transition hover:bg-accent-green/30"
                >
                  Revisado
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timer */}
      <TimerCard />

      {/* Tired Mode Toggle (Weekdays) */}
      {isWeekday && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-blue-500/30 bg-[#071430]/90 p-4 shadow-[0_0_24px_rgba(37,99,235,0.12)]">
          <div className="flex items-center gap-3">
            <div
              className={`rounded-xl p-2 ${
                dayRecord.tiredMode
                  ? "bg-yellow-500/20 text-yellow-300"
                  : "bg-bg-elevated text-slate-400"
              }`}
            >
              <BatteryLow className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Modo Dia Cansativo</h3>
              <p className="text-xs text-slate-400">
                Substitui a noite por apenas 30 min de questões para manter o streak.
              </p>
            </div>
          </div>
          <button
            onClick={onToggleTiredMode}
            className={`shrink-0 rounded-full px-5 py-2 text-xs font-bold transition ${
              dayRecord.tiredMode
                ? "bg-yellow-500 text-slate-950 shadow-lg shadow-yellow-500/25 hover:bg-yellow-400"
                : "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-600/30 hover:from-blue-500 hover:to-blue-400"
            }`}
          >
            {dayRecord.tiredMode ? "Ativado" : "⚡ Ativar"}
          </button>
        </div>
      )}

      {/* Daily Checklist */}
      <div className="rounded-3xl border border-blue-500/30 bg-[#071430]/90 p-5 shadow-[0_0_30px_rgba(37,99,235,0.14)] backdrop-blur-xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Checklist do Dia</h3>
          <span className="text-xs font-semibold text-slate-400">
            {doneCount}/{totalCount} concluídos
          </span>
        </div>

        <div className="space-y-2.5">
          {visibleTasks.map((task) => {
            const done = dayRecord.completedTaskIds.includes(task.id);
            const Icon =
              task.category === "treino"
                ? Dumbbell
                : task.category === "simulado"
                ? Trophy
                : task.category === "pausa"
                ? Moon
                : task.category === "estudo"
                ? Sparkles
                : FileWarning;

            return (
              <button
                key={task.id}
                onClick={() => onToggleTask(task.id)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                  done
                    ? "border-accent-green/40 bg-accent-green/10"
                    : task.category === "simulado"
                    ? "border-red-500/40 bg-red-500/10 hover:border-red-400/60"
                    : "border-bg-border bg-bg-elevated/50 hover:border-slate-500"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-accent-green" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-500" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-sm font-bold ${
                        done ? "text-green-200 line-through" : "text-white"
                      }`}
                    >
                      {task.title}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-bg px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-300">
                      <Icon className="h-3 w-3 text-slate-400" />
                      {task.time}
                    </span>
                  </div>

                  {task.subtitle && (
                    <p className="mt-0.5 text-xs text-slate-400">{task.subtitle}</p>
                  )}

                  {task.topic && (
                    <div className="mt-2 rounded-lg border border-bg-border bg-bg/70 px-2.5 py-1.5 text-xs text-blue-200">
                      <span className="font-semibold text-blue-400">
                        Assunto ({weekInfo.phase}):
                      </span>{" "}
                      {task.topic}
                    </div>
                  )}
                </div>
              </button>
            );
          })}

          {/* Tired Mode Single Night Task */}
          {dayRecord.tiredMode && isWeekday && (
            <button
              onClick={onToggleTiredTask}
              className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                dayRecord.tiredTaskDone
                  ? "border-accent-green/40 bg-accent-green/10"
                  : "border-yellow-500/40 bg-yellow-500/10 hover:border-yellow-400"
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {dayRecord.tiredTaskDone ? (
                  <CheckCircle2 className="h-5 w-5 text-accent-green" />
                ) : (
                  <Circle className="h-5 w-5 text-yellow-400" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm font-bold ${
                      dayRecord.tiredTaskDone ? "text-green-200 line-through" : "text-yellow-200"
                    }`}
                  >
                    30 minutos de questões (Modo Dia Cansativo)
                  </span>
                  <span className="rounded-md bg-bg px-2 py-0.5 font-mono text-[11px] font-semibold text-yellow-300">
                    Noite
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-300">
                  Faça pelo menos 30 minutos de questões para manter seu streak ativo hoje.
                </p>
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
