"use client";

import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  BookOpen,
  CheckSquare,
  Coffee,
  Pause,
  Play,
  RotateCcw,
  Target,
  Timer,
  Trophy,
} from "lucide-react";

const PRESETS = [
  { label: "40m", sub: "Teoria", seconds: 40 * 60, icon: BookOpen },
  { label: "10m", sub: "Pausa", seconds: 10 * 60, icon: Coffee },
  { label: "30m", sub: "Questões", seconds: 30 * 60, icon: CheckSquare },
  { label: "45m", sub: "Fim de sem.", seconds: 45 * 60, icon: Trophy },
  { label: "4h30", sub: "Simulado", seconds: 270 * 60, icon: BarChart3 },
];

function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function TimerCard() {
  const [selectedSeconds, setSelectedSeconds] = useState(40 * 60);
  const [remaining, setRemaining] = useState(40 * 60);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const selectPreset = (seconds: number) => {
    setRunning(false);
    setSelectedSeconds(seconds);
    setRemaining(seconds);
  };

  const progress =
    selectedSeconds > 0 ? ((selectedSeconds - remaining) / selectedSeconds) * 100 : 0;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-blue-500/35 bg-gradient-to-br from-[#071430]/95 via-[#091b42]/90 to-[#061128]/95 p-5 shadow-[0_0_40px_rgba(37,99,235,0.18)] backdrop-blur-xl">
      {/* Top glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-24 w-72 -translate-x-1/2 rounded-full bg-blue-500/20 blur-3xl" />

      <div className="relative mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Timer className="h-4 w-4 text-blue-400" />
          <span>Timer Integrado</span>
        </div>
        {remaining === 0 ? (
          <span className="rounded-full bg-accent-green/20 px-3 py-1 text-xs font-bold text-accent-green">
            Tempo encerrado!
          </span>
        ) : (
          <span className="rounded-full border border-blue-400/30 bg-[#050e24]/80 px-3 py-1 text-[11px] font-semibold text-blue-200">
            Modo Foco
          </span>
        )}
      </div>

      {/* Main Display with Quote & Goal on larger screens */}
      <div className="relative mb-5 grid items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <div className="hidden lg:block">
          <p className="max-w-[190px] text-xs italic leading-relaxed text-blue-100/80">
            “Grandes conquistas começam com foco.”
          </p>
          <div className="mt-1.5 h-0.5 w-12 rounded-full bg-blue-500/70" />
        </div>

        <div className="text-center">
          <div className="font-mono text-5xl font-extrabold tracking-wider text-white drop-shadow-[0_0_18px_rgba(59,130,246,0.45)] sm:text-6xl">
            {formatTime(remaining)}
          </div>
          <div className="mx-auto mt-3 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-blue-950/90">
            <div
              className={`h-full transition-all duration-300 ${
                remaining === 0
                  ? "bg-accent-green shadow-[0_0_10px_#22c55e]"
                  : "bg-gradient-to-r from-blue-500 to-cyan-400 shadow-[0_0_10px_#3b82f6]"
              }`}
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        </div>

        <div className="hidden justify-end lg:flex">
          <div className="flex items-center gap-2.5 rounded-2xl border border-blue-400/25 bg-[#050e24]/75 px-3.5 py-2.5">
            <Target className="h-6 w-6 text-blue-400" />
            <div className="text-left text-xs leading-tight">
              <div className="text-slate-300">Seu objetivo</div>
              <div className="font-bold text-white">é ser aprovado!</div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mb-5 flex items-center justify-center gap-3">
        <button
          onClick={() => setRunning((r) => !r)}
          disabled={remaining === 0}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-7 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/35 transition hover:from-blue-500 hover:to-blue-400 disabled:opacity-40"
        >
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {running ? "Pausar" : "Iniciar"}
        </button>
        <button
          onClick={() => {
            setRunning(false);
            setRemaining(selectedSeconds);
          }}
          className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-[#050e24]/80 px-6 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-blue-400/60 hover:bg-blue-950/60"
        >
          <RotateCcw className="h-4 w-4" />
          Zerar
        </button>
      </div>

      {/* Presets */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
        {PRESETS.map((p) => {
          const Icon = p.icon;
          const active = selectedSeconds === p.seconds;
          return (
            <button
              key={p.label}
              onClick={() => selectPreset(p.seconds)}
              className={`flex flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-center transition sm:flex-row sm:gap-2.5 sm:px-3 ${
                active
                  ? "border-blue-400 bg-gradient-to-b from-blue-600/40 to-blue-700/25 text-white shadow-[0_0_18px_rgba(59,130,246,0.35)]"
                  : "border-blue-400/20 bg-[#050e24]/70 text-slate-300 hover:border-blue-400/50 hover:text-white"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active ? "text-blue-200" : "text-blue-400/80"
                }`}
              />
              <div className="sm:text-left">
                <div className="text-xs font-bold leading-tight sm:text-sm">
                  {p.label}
                </div>
                <div className="truncate text-[10px] text-slate-300/80">{p.sub}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
