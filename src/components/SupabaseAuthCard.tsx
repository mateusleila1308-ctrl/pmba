"use client";

import { useState } from "react";
import { User } from "@supabase/supabase-js";
import {
  Cloud,
  CloudOff,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogIn,
  LogOut,
  Mail,
  UserPlus,
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { SyncStatus } from "@/lib/useAppData";

interface SupabaseAuthCardProps {
  user: User | null;
  syncStatus: SyncStatus;
  variant?: "default" | "hero";
}

export function SupabaseAuthCard({
  user,
  syncStatus,
  variant = "default",
}: SupabaseAuthCardProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!isSupabaseConfigured || !supabase) {
    return (
      <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-yellow-300">
          <CloudOff className="h-4 w-4" />
          <span>Sincronização na nuvem (Supabase) não configurada</span>
        </div>
        <p className="mt-1.5 text-xs text-slate-300">
          Seus dados estão sendo salvos normalmente no <strong>localStorage</strong>. Para
          ativar o backup na nuvem, crie um arquivo <code>.env.local</code> com{" "}
          <code>NEXT_PUBLIC_SUPABASE_URL</code> e{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> e rode{" "}
          <code>supabase/schema.sql</code> no SQL Editor.
        </p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      if (mode === "login") {
        const { error } = await supabase!.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setMessage("Login realizado! Sincronizando dados...");
      } else {
        const { error } = await supabase!.auth.signUp({ email, password });
        if (error) throw error;
        setMessage("Conta criada! Verifique seu e-mail se necessário.");
      }
      setPassword("");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Erro ao autenticar.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const { error } = await supabase!.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
        },
      });
      if (error) throw error;
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Erro ao entrar com Google.");
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase!.auth.signOut();
    setMessage(null);
  };

  const statusLabel =
    syncStatus === "syncing"
      ? "Sincronizando..."
      : syncStatus === "saved"
      ? "Sincronizado na nuvem"
      : syncStatus === "error"
      ? "Erro ao sincronizar"
      : "Conectado";

  if (user) {
    return (
      <div className="rounded-2xl border border-accent-green/30 bg-bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Cloud className="h-5 w-5 text-accent-green" />
            <div>
              <div className="text-sm font-bold text-white">{user.email}</div>
              <div className="text-xs text-accent-green">{statusLabel}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-bg-border bg-bg-elevated px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        </div>
      </div>
    );
  }

  const isHero = variant === "hero";

  return (
    <form
      onSubmit={handleSubmit}
      className={
        isHero
          ? "space-y-4 rounded-3xl border border-blue-400/35 bg-[#06132f]/80 p-5 shadow-[0_0_45px_rgba(37,99,235,0.28)] backdrop-blur-xl sm:p-6"
          : "space-y-3 rounded-2xl border border-bg-border bg-bg-card p-4"
      }
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          {isHero ? (
            <GraduationCap className="h-5 w-5 text-blue-400" />
          ) : (
            <Cloud className="h-4 w-4 text-accent-blue" />
          )}
          <span>Sincronizar com Supabase</span>
        </div>
        <div className="flex gap-1 rounded-xl border border-white/10 bg-[#040d21]/90 p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-lg px-3 py-1 font-semibold transition ${
              mode === "login"
                ? "bg-blue-600 text-white shadow shadow-blue-500/40"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`rounded-lg px-3 py-1 font-semibold transition ${
              mode === "signup"
                ? "bg-blue-600 text-white shadow shadow-blue-500/40"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Criar conta
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-900 shadow-md transition hover:bg-slate-100 disabled:opacity-50"
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
          />
        </svg>
        Continuar com Google
      </button>

      <div className="flex items-center gap-3 text-xs text-slate-300/80">
        <div className="h-px flex-1 bg-blue-300/20" />
        <span>ou com e-mail e senha</span>
        <div className="h-px flex-1 bg-blue-300/20" />
      </div>

      <div className="space-y-2.5">
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Seu e-mail"
            className="w-full rounded-xl border border-blue-300/20 bg-[#050f26]/85 py-3 pl-10 pr-3.5 text-sm text-white placeholder-slate-400 outline-none transition focus:border-blue-400"
          />
        </div>

        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type={showPassword ? "text" : "password"}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Senha (mín. 6 caracteres)"
            className="w-full rounded-xl border border-blue-300/20 bg-[#050f26]/85 py-3 pl-10 pr-10 text-sm text-white placeholder-slate-400 outline-none transition focus:border-blue-400"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-white"
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
          >
            {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/30 transition hover:from-blue-500 hover:to-blue-400 disabled:opacity-50"
      >
        {mode === "login" ? (
          <LogIn className="h-4 w-4" />
        ) : (
          <UserPlus className="h-4 w-4" />
        )}
        {loading
          ? "Aguarde..."
          : mode === "login"
          ? "Entrar e sincronizar"
          : "Criar conta e salvar na nuvem"}
      </button>

      {message && (
        <p className="text-center text-xs font-medium text-blue-200">{message}</p>
      )}
    </form>
  );
}
