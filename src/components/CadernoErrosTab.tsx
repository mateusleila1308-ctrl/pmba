"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Plus, Trash2 } from "lucide-react";
import { ErrorEntry, SUBJECTS } from "@/types";
import { formatBRDate } from "@/lib/schedule";

interface CadernoErrosTabProps {
  errors: ErrorEntry[];
  referenceDate: string;
  onAddError: (entry: {
    subject: string;
    topic: string;
    description: string;
    date: string;
  }) => void;
  onMarkReview: (id: string, type: "d1" | "d7", done: boolean) => void;
  onDeleteError: (id: string) => void;
}

export function CadernoErrosTab({
  errors,
  referenceDate,
  onAddError,
  onMarkReview,
  onDeleteError,
}: CadernoErrosTabProps) {
  const [subject, setSubject] = useState<string>(SUBJECTS[0]);
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(referenceDate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !description.trim()) return;
    onAddError({ subject, topic, description, date });
    setTopic("");
    setDescription("");
  };

  const pendingReviewsCount = errors.reduce((acc, err) => {
    let c = 0;
    if (!err.reviewD1Done && err.reviewD1Date <= referenceDate) c++;
    if (!err.reviewD7Done && err.reviewD7Date <= referenceDate) c++;
    return acc + c;
  }, 0);

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-blue-500/35 bg-gradient-to-br from-[#071430]/95 via-[#091b42]/90 to-[#061128]/95 p-5 shadow-[0_0_30px_rgba(37,99,235,0.16)] backdrop-blur-xl">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white">Caderno de Erros</h2>
            <p className="text-xs text-slate-400">
              Revisão espaçada automática: D+1 e D+7
            </p>
          </div>
          {pendingReviewsCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-yellow-500/40 bg-yellow-500/20 px-3 py-1 text-xs font-bold text-yellow-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              {pendingReviewsCount} pendente(s)
            </span>
          )}
        </div>
      </div>

      {/* Add Error Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-3xl border border-blue-500/30 bg-[#071430]/90 p-5 shadow-[0_0_28px_rgba(37,99,235,0.14)] backdrop-blur-xl"
      >
        <h3 className="text-sm font-bold text-white">Adicionar novo erro</h3>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Matéria
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-bg-border bg-bg px-3 py-2 text-sm text-white outline-none focus:border-accent-blue"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Data
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full rounded-xl border border-bg-border bg-bg px-3 py-2 text-sm text-white outline-none focus:border-accent-blue"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-300">
            Assunto / Tópico
          </label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Ex.: Crase antes de pronome demonstrativo"
            required
            className="w-full rounded-xl border border-bg-border bg-bg px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-accent-blue"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-300">
            Descrição do erro ou gabarito correto
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="O que eu errei e qual é a regra/gabarito correto..."
            required
            className="w-full rounded-xl border border-bg-border bg-bg px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-accent-blue"
          />
        </div>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent-blue px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" />
          Salvar erro e agendar D+1 / D+7
        </button>
      </form>

      {/* Errors List */}
      <div className="space-y-3">
        {errors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-bg-border bg-bg-card/50 p-8 text-center">
            <p className="text-sm text-slate-400">
              Nenhum erro registrado ainda. Quando errar uma questão, anote aqui para
              revisar em D+1 e D+7.
            </p>
          </div>
        ) : (
          errors.map((err) => {
            const d1Overdue = !err.reviewD1Done && err.reviewD1Date < referenceDate;
            const d1DueToday = !err.reviewD1Done && err.reviewD1Date === referenceDate;
            const d7Overdue = !err.reviewD7Done && err.reviewD7Date < referenceDate;
            const d7DueToday = !err.reviewD7Done && err.reviewD7Date === referenceDate;

            return (
              <div
                key={err.id}
                className="rounded-2xl border border-bg-border bg-bg-card p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-blue-500/20 px-2 py-0.5 text-xs font-bold text-blue-300">
                        {err.subject}
                      </span>
                      <span className="text-xs text-slate-400">
                        Registrado em {formatBRDate(err.date)}
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-sm font-bold text-white">{err.topic}</h4>
                  </div>
                  <button
                    onClick={() => onDeleteError(err.id)}
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                    aria-label="Excluir erro"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-2 rounded-xl bg-bg p-3 text-xs leading-relaxed text-slate-300">
                  {err.description}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onMarkReview(err.id, "d1", !err.reviewD1Done)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                      err.reviewD1Done
                        ? "border-accent-green/40 bg-accent-green/10 text-green-300"
                        : d1Overdue
                        ? "border-red-500/40 bg-red-500/10 text-red-300"
                        : d1DueToday
                        ? "border-yellow-500/40 bg-yellow-500/10 text-yellow-300"
                        : "border-bg-border bg-bg-elevated text-slate-300"
                    }`}
                  >
                    <div>
                      <div className="font-bold">D+1 ({formatBRDate(err.reviewD1Date)})</div>
                      <div className="text-[10px] opacity-80">
                        {err.reviewD1Done
                          ? "Revisado"
                          : d1Overdue
                          ? "Atrasado"
                          : d1DueToday
                          ? "Hoje!"
                          : "Agendado"}
                      </div>
                    </div>
                    <CheckCircle2
                      className={`h-4 w-4 ${
                        err.reviewD1Done ? "text-accent-green" : "opacity-40"
                      }`}
                    />
                  </button>

                  <button
                    onClick={() => onMarkReview(err.id, "d7", !err.reviewD7Done)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                      err.reviewD7Done
                        ? "border-accent-green/40 bg-accent-green/10 text-green-300"
                        : d7Overdue
                        ? "border-red-500/40 bg-red-500/10 text-red-300"
                        : d7DueToday
                        ? "border-yellow-500/40 bg-yellow-500/10 text-yellow-300"
                        : "border-bg-border bg-bg-elevated text-slate-300"
                    }`}
                  >
                    <div>
                      <div className="font-bold">D+7 ({formatBRDate(err.reviewD7Date)})</div>
                      <div className="text-[10px] opacity-80">
                        {err.reviewD7Done
                          ? "Revisado"
                          : d7Overdue
                          ? "Atrasado"
                          : d7DueToday
                          ? "Hoje!"
                          : "Agendado"}
                      </div>
                    </div>
                    <CheckCircle2
                      className={`h-4 w-4 ${
                        err.reviewD7Done ? "text-accent-green" : "opacity-40"
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
