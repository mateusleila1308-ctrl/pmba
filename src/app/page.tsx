"use client";

import { useState } from "react";
import {
  BarChart3,
  BookOpenCheck,
  CalendarDays,
  CheckSquare,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { TabId } from "@/types";
import { getDefaultDateInPlan, getWeekForDate } from "@/lib/schedule";
import { useAppData } from "@/lib/useAppData";
import { isSupabaseConfigured } from "@/lib/supabase";
import { HojeTab } from "@/components/HojeTab";
import { CronogramaTab } from "@/components/CronogramaTab";
import { CadernoErrosTab } from "@/components/CadernoErrosTab";
import { ProgressoTab } from "@/components/ProgressoTab";
import { SupabaseAuthCard } from "@/components/SupabaseAuthCard";

const NAV_ITEMS: Array<{
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "hoje", label: "Hoje", icon: CheckSquare },
  { id: "cronograma", label: "Cronograma", icon: CalendarDays },
  { id: "erros", label: "Erros", icon: BookOpenCheck },
  { id: "progresso", label: "Progresso", icon: BarChart3 },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("hoje");
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getDefaultDateInPlan()
  );

  const {
    data,
    loaded,
    user,
    authLoading,
    syncStatus,
    getDayRecord,
    toggleTask,
    toggleTiredMode,
    toggleTiredTask,
    toggleWeekCompleted,
    setWeekAccuracy,
    addError,
    markErrorReview,
    deleteError,
    importData,
    calculateStreak,
  } = useAppData();

  const currentWeekInfo = getWeekForDate(selectedDate);
  const streak = calculateStreak(selectedDate);
  const dayRecord = getDayRecord(selectedDate);

  const dueCount = data.errors.reduce((acc, err) => {
    let c = 0;
    if (!err.reviewD1Done && err.reviewD1Date <= selectedDate) c++;
    if (!err.reviewD7Done && err.reviewD7Date <= selectedDate) c++;
    return acc + c;
  }, 0);

  if (!loaded || authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-slate-400">
        Carregando plano de estudos...
      </div>
    );
  }

  if (isSupabaseConfigured && !user) {
    return (
      <div
        className="relative flex min-h-screen flex-col items-center justify-end overflow-hidden bg-[#020817] bg-cover bg-top bg-no-repeat px-4 pb-8 pt-[42vh] sm:justify-center sm:pt-48"
        style={{ backgroundImage: "url('/login-bg.jpg')" }}
      >
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#020817]/35 to-[#020817]/95" />

        <div className="relative z-10 w-full max-w-md space-y-4">
          <SupabaseAuthCard user={null} syncStatus={syncStatus} variant="hero" />

          <div className="flex items-center justify-center gap-2 text-xs text-slate-200/90">
            <ShieldCheck className="h-4 w-4 text-blue-400" />
            <span>Seus dados protegidos com segurança</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg pb-20 md:flex md:pb-0">
      {/* Desktop Sidebar */}
      <aside className="relative hidden overflow-hidden md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-r md:border-blue-500/30 md:bg-gradient-to-b md:from-[#01071d] md:via-[#020a22] md:to-[#030a1c] md:p-4">
        <div className="relative z-10 mb-6 flex items-center gap-3 px-1 pt-1">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600/30 to-blue-900/40 ring-1 ring-blue-400/50 shadow-[0_0_22px_rgba(37,99,235,0.45)]">
            <svg viewBox="0 0 64 64" className="h-9 w-9" aria-hidden="true">
              <defs>
                <linearGradient id="pmbaShield" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#1d4ed8" />
                </linearGradient>
              </defs>
              <path
                d="M32 6L52 14V30C52 44 43 53 32 58C21 53 12 44 12 30V14L32 6Z"
                fill="#0b1f4d"
                stroke="url(#pmbaShield)"
                strokeWidth="3.5"
              />
              <circle cx="32" cy="30" r="11" fill="#dc2626" stroke="#f8fafc" strokeWidth="2" />
              <path
                d="M32 22.5l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7 2.2-4.6z"
                fill="#facc15"
              />
            </svg>
          </div>
          <div className="leading-none">
            <h1 className="text-2xl font-black italic tracking-tight text-white drop-shadow-[0_2px_10px_rgba(59,130,246,0.35)]">
              PM BA
            </h1>
            <p className="mt-1 text-xs font-extrabold italic tracking-[0.22em] text-blue-400">
              ESTUDOS
            </p>
          </div>
        </div>

        <nav className="relative z-10 space-y-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-[0_0_22px_rgba(37,99,235,0.5)]"
                    : "text-slate-200 hover:bg-blue-950/70 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.id === "erros" ? "Caderno de Erros" : item.label}
                </span>
                {item.id === "erros" && dueCount > 0 && (
                  <span className="rounded-full bg-yellow-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                    {dueCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="relative z-10 -mx-4 mt-1 min-h-[220px] flex-1 overflow-hidden">
          <img
            src="/sidebar-pmba.jpg"
            alt="PM BA — Foco, Disciplina, Aprovação"
            className="h-full w-full object-cover object-bottom brightness-95 contrast-105 saturate-110"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 28%, black 88%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 28%, black 88%, transparent 100%)",
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#030a1c] via-transparent to-[#030a1c]" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#030a1c]/35 via-transparent to-[#030a1c]/70" />
        </div>

        <div className="relative z-10 mt-auto rounded-2xl border border-blue-400/30 bg-[#050e24]/90 p-3 text-xs text-slate-300 backdrop-blur-sm">
          <div className="flex items-center gap-2 font-semibold text-white">
            <span className="h-2.5 w-2.5 rounded-full bg-accent-green shadow-[0_0_8px_#22c55e]" />
            Semana {currentWeekInfo.week} • {currentWeekInfo.phase}
          </div>
          <div className="mt-1 pl-4 text-slate-400">{currentWeekInfo.labelRange}</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-5xl flex-1 p-4 md:p-6">
        {/* Mobile Header */}
        <header className="mb-4 flex items-center justify-between md:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-blue/20 text-accent-blue">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold leading-tight text-white">
                PM BA — Estudos
              </h1>
              <p className="text-[11px] text-slate-400">
                Soldado • 04/01 a 28/03/2027
              </p>
            </div>
          </div>
        </header>

        {activeTab === "hoje" && (
          <HojeTab
            selectedDate={selectedDate}
            onChangeDate={setSelectedDate}
            dayRecord={dayRecord}
            onToggleTask={(taskId) => toggleTask(selectedDate, taskId)}
            onToggleTiredMode={() => toggleTiredMode(selectedDate)}
            onToggleTiredTask={() => toggleTiredTask(selectedDate)}
            errors={data.errors}
            onMarkReview={markErrorReview}
            streak={streak}
          />
        )}

        {activeTab === "cronograma" && (
          <CronogramaTab
            weeksData={data.weeks}
            currentWeek={currentWeekInfo.week}
            onToggleWeek={toggleWeekCompleted}
            onChangeAccuracy={setWeekAccuracy}
            onSelectWeekDate={(iso) => {
              setSelectedDate(iso);
              setActiveTab("hoje");
            }}
          />
        )}

        {activeTab === "erros" && (
          <CadernoErrosTab
            errors={data.errors}
            referenceDate={selectedDate}
            onAddError={addError}
            onMarkReview={markErrorReview}
            onDeleteError={deleteError}
          />
        )}

        {activeTab === "progresso" && (
          <ProgressoTab
            data={data}
            streak={streak}
            user={user}
            syncStatus={syncStatus}
            onImport={importData}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-bg-border bg-bg-card/95 backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition ${
                  active ? "text-accent-blue" : "text-slate-400"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
                {item.id === "erros" && dueCount > 0 && (
                  <span className="absolute right-4 top-1.5 rounded-full bg-yellow-500 px-1.5 text-[9px] font-bold text-slate-950">
                    {dueCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
