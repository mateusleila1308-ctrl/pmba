"use client";

import { CheckCircle2, Circle, Trophy } from "lucide-react";
import { WeekRecord } from "@/types";
import { WEEKS } from "@/lib/schedule";

interface CronogramaTabProps {
  weeksData: Record<number, WeekRecord>;
  currentWeek: number;
  onToggleWeek: (week: number) => void;
  onChangeAccuracy: (week: number, value: number | null) => void;
  onSelectWeekDate: (isoDate: string) => void;
}

export function CronogramaTab({
  weeksData,
  currentWeek,
  onToggleWeek,
  onChangeAccuracy,
  onSelectWeekDate,
}: CronogramaTabProps) {
  const phases = [
    { name: "Base", range: "Semanas 1 a 4", color: "text-blue-300", bar: "bg-blue-500" },
    { name: "Avanço", range: "Semanas 5 a 8", color: "text-yellow-300", bar: "bg-yellow-500" },
    { name: "Revisão", range: "Semanas 9 a 12", color: "text-green-300", bar: "bg-green-500" },
  ] as const;

  const completedCount = Object.values(weeksData).filter((w) => w.completed).length;

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-blue-500/35 bg-gradient-to-br from-[#071430]/95 via-[#091b42]/90 to-[#061128]/95 p-5 shadow-[0_0_30px_rgba(37,99,235,0.16)] backdrop-blur-xl">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white">Cronograma de 12 Semanas</h2>
            <p className="text-xs text-slate-400">04/01/2027 a 28/03/2027 • PM BA</p>
          </div>
          <div className="rounded-xl bg-bg-elevated px-3 py-1.5 text-center">
            <div className="text-sm font-bold text-accent-green">{completedCount}/12</div>
            <div className="text-[10px] text-slate-400">concluídas</div>
          </div>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-bg-elevated">
          <div
            className="h-full bg-accent-green transition-all"
            style={{ width: `${(completedCount / 12) * 100}%` }}
          />
        </div>
      </div>

      {phases.map((phase) => {
        const phaseWeeks = WEEKS.filter((w) => w.phase === phase.name);
        return (
          <div key={phase.name} className="space-y-2.5">
            <div className="flex items-center gap-2 px-1">
              <span className={`h-2.5 w-2.5 rounded-full ${phase.bar}`} />
              <h3 className={`text-sm font-bold uppercase tracking-wide ${phase.color}`}>
                Fase: {phase.name}
              </h3>
              <span className="text-xs text-slate-500">({phase.range})</span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {phaseWeeks.map((w) => {
                const record = weeksData[w.week] ?? { completed: false, accuracy: null };
                const isCurrent = w.week === currentWeek;

                return (
                  <div
                    key={w.week}
                    className={`rounded-2xl border p-3.5 transition ${
                      w.isSimulado
                        ? "border-red-500/40 bg-red-500/10"
                        : record.completed
                        ? "border-accent-green/40 bg-accent-green/10"
                        : isCurrent
                        ? "border-accent-blue/50 bg-accent-blue/10"
                        : "border-bg-border bg-bg-card"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        onClick={() => onToggleWeek(w.week)}
                        className="flex items-start gap-2.5 text-left"
                      >
                        {record.completed ? (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-green" />
                        ) : (
                          <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-bold text-white">
                              Semana {w.week}
                            </span>
                            {w.isSimulado && (
                              <span className="inline-flex items-center gap-1 rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold text-red-300">
                                <Trophy className="h-3 w-3" />
                                Simulado
                              </span>
                            )}
                            {isCurrent && (
                              <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-bold text-blue-300">
                                Atual
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400">{w.labelRange}</p>
                        </div>
                      </button>

                      <button
                        onClick={() => onSelectWeekDate(w.startDate)}
                        className="rounded-lg border border-bg-border bg-bg-elevated px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
                      >
                        Ver dia
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/5 pt-2.5">
                      <label
                        htmlFor={`acc-${w.week}`}
                        className="text-xs font-medium text-slate-300"
                      >
                        % de acertos:
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          id={`acc-${w.week}`}
                          type="number"
                          min={0}
                          max={100}
                          placeholder="--"
                          value={record.accuracy ?? ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === "") {
                              onChangeAccuracy(w.week, null);
                            } else {
                              const num = Math.max(0, Math.min(100, Number(val)));
                              onChangeAccuracy(w.week, num);
                            }
                          }}
                          className="w-16 rounded-lg border border-bg-border bg-bg px-2 py-1 text-right text-xs font-bold text-white outline-none focus:border-accent-blue"
                        />
                        <span className="text-xs text-slate-400">%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
