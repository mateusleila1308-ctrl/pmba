"use client";

import { useRef, useState } from "react";
import { User } from "@supabase/supabase-js";
import { AlertCircle, Download, Flame, Target, Upload } from "lucide-react";
import { AppData } from "@/types";
import { WEEKS } from "@/lib/schedule";
import { SyncStatus } from "@/lib/useAppData";
import { SupabaseAuthCard } from "./SupabaseAuthCard";

interface ProgressoTabProps {
  data: AppData;
  streak: number;
  user: User | null;
  syncStatus: SyncStatus;
  onImport: (incoming: AppData) => void;
}

export function ProgressoTab({
  data,
  streak,
  user,
  syncStatus,
  onImport,
}: ProgressoTabProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const recordedAccuracies = WEEKS.map((w) => data.weeks[w.week]?.accuracy).filter(
    (v): v is number => typeof v === "number" && !Number.isNaN(v)
  );
  const avgAccuracy =
    recordedAccuracies.length > 0
      ? Math.round(
          recordedAccuracies.reduce((a, b) => a + b, 0) / recordedAccuracies.length
        )
      : 0;

  const pendingReviews = data.errors.reduce((acc, err) => {
    return acc + (err.reviewD1Done ? 0 : 1) + (err.reviewD7Done ? 0 : 1);
  }, 0);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pm-ba-estudos-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg("Backup JSON exportado com sucesso!");
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppData;
        onImport(parsed);
        setStatusMsg("Dados importados com sucesso!");
      } catch {
        setStatusMsg("Erro: arquivo JSON inválido.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-blue-500/35 bg-gradient-to-br from-[#071430]/95 via-[#091b42]/90 to-[#061128]/95 p-5 shadow-[0_0_30px_rgba(37,99,235,0.16)] backdrop-blur-xl">
        <h2 className="text-lg font-bold text-white">Progresso Geral</h2>
        <p className="text-xs text-slate-400">
          Meta de acertos: 70% (acima do mínimo de 60 pontos)
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-bg-border bg-bg-card p-3.5 text-center">
          <Flame className="mx-auto mb-1 h-5 w-5 text-amber-400" />
          <div className="text-2xl font-bold text-white">{streak}</div>
          <div className="text-[11px] text-slate-400">Dias seguidos</div>
        </div>

        <div className="rounded-2xl border border-bg-border bg-bg-card p-3.5 text-center">
          <Target className="mx-auto mb-1 h-5 w-5 text-accent-green" />
          <div
            className={`text-2xl font-bold ${
              recordedAccuracies.length === 0
                ? "text-slate-400"
                : avgAccuracy >= 70
                ? "text-accent-green"
                : "text-yellow-300"
            }`}
          >
            {recordedAccuracies.length === 0 ? "--" : `${avgAccuracy}%`}
          </div>
          <div className="text-[11px] text-slate-400">Média acertos</div>
        </div>

        <div className="rounded-2xl border border-bg-border bg-bg-card p-3.5 text-center">
          <AlertCircle className="mx-auto mb-1 h-5 w-5 text-yellow-400" />
          <div className="text-2xl font-bold text-white">{pendingReviews}</div>
          <div className="text-[11px] text-slate-400">Rev. pendentes</div>
        </div>
      </div>

      {/* Weekly Accuracy Bar Chart with 70% goal line */}
      <div className="rounded-3xl border border-blue-500/35 bg-gradient-to-br from-[#071430]/95 via-[#091b42]/90 to-[#061128]/95 p-5 shadow-[0_0_30px_rgba(37,99,235,0.16)] backdrop-blur-xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Desempenho por Semana</h3>
          <span className="text-[11px] font-semibold text-accent-green">
            Linha de meta: 70%
          </span>
        </div>

        <div className="relative h-48 w-full pt-4">
          {/* 70% Goal Line */}
          <div
            className="pointer-events-none absolute left-0 right-0 z-10 border-t-2 border-dashed border-accent-green/80"
            style={{ bottom: "calc(1.5rem + (100% - 1.5rem) * 0.70)" }}
          >
            <span className="absolute -top-5 right-0 rounded bg-bg-card px-1 text-[10px] font-bold text-accent-green">
              70%
            </span>
          </div>

          <div className="flex h-full items-end justify-between gap-1.5 pb-6">
            {WEEKS.map((w) => {
              const acc = data.weeks[w.week]?.accuracy;
              const hasValue = typeof acc === "number";
              const barColor = !hasValue
                ? "bg-bg-elevated"
                : acc >= 70
                ? "bg-accent-green"
                : acc >= 60
                ? "bg-yellow-500"
                : "bg-accent-red";

              return (
                <div
                  key={w.week}
                  className="flex h-full flex-1 flex-col items-center justify-end"
                >
                  <div className="mb-1 text-[10px] font-semibold text-slate-400">
                    {hasValue ? `${acc}` : ""}
                  </div>
                  <div
                    className={`w-full rounded-t-md transition-all ${barColor}`}
                    style={{
                      height: hasValue ? `${Math.max(4, acc)}%` : "4px",
                    }}
                    title={`Semana ${w.week}: ${hasValue ? `${acc}%` : "Sem registro"}`}
                  />
                  <span
                    className={`mt-1.5 text-[10px] font-bold ${
                      w.isSimulado ? "text-red-300" : "text-slate-400"
                    }`}
                  >
                    S{w.week}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Supabase Cloud Sync / Login */}
      <SupabaseAuthCard user={user} syncStatus={syncStatus} />

      {/* Export / Import JSON */}
      <div className="rounded-3xl border border-blue-500/35 bg-gradient-to-br from-[#071430]/95 via-[#091b42]/90 to-[#061128]/95 p-5 shadow-[0_0_30px_rgba(37,99,235,0.16)] backdrop-blur-xl">
        <h3 className="mb-1 text-sm font-bold text-white">Backup dos Dados (JSON)</h3>
        <p className="mb-3 text-xs text-slate-400">
          Seus dados ficam salvos localmente no navegador. Exporte para fazer backup ou
          transferir para outro dispositivo.
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExport}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent-blue px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500"
          >
            <Download className="h-4 w-4" />
            Exportar JSON
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-bg-border bg-bg-elevated px-4 py-2.5 text-sm font-bold text-slate-200 transition hover:bg-slate-700"
          >
            <Upload className="h-4 w-4" />
            Importar JSON
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>

        {statusMsg && (
          <p className="mt-3 text-center text-xs font-semibold text-accent-green">
            {statusMsg}
          </p>
        )}
      </div>
    </div>
  );
}
