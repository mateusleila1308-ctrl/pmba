export type Phase = "Base" | "Avanço" | "Revisão";

export type TabId = "hoje" | "cronograma" | "erros" | "progresso";

export interface DailyTask {
  id: string;
  time: string;
  title: string;
  subtitle?: string;
  subject?: string;
  topic?: string;
  durationMin?: number;
  category: "rotina" | "estudo" | "pausa" | "treino" | "simulado" | "descanso";
  isNightBlock?: boolean;
}

export interface WeekInfo {
  week: number;
  phase: Phase;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  labelRange: string;
  isSimulado: boolean;
}

export interface ErrorEntry {
  id: string;
  subject: string;
  topic: string;
  description: string;
  date: string; // YYYY-MM-DD
  reviewD1Date: string; // YYYY-MM-DD
  reviewD7Date: string; // YYYY-MM-DD
  reviewD1Done: boolean;
  reviewD7Done: boolean;
  createdAt: string;
}

export interface DayRecord {
  completedTaskIds: string[];
  tiredMode: boolean;
  tiredTaskDone: boolean;
}

export interface WeekRecord {
  completed: boolean;
  accuracy: number | null; // 0 to 100
}

export interface AppData {
  days: Record<string, DayRecord>; // key: YYYY-MM-DD
  weeks: Record<number, WeekRecord>; // key: 1..12
  errors: ErrorEntry[];
}

export const SUBJECTS = [
  "Português",
  "Matemática",
  "Direito Constitucional",
  "Direitos Humanos",
  "Direito Administrativo",
  "Direito Penal",
  "Direito Penal Militar",
  "Igualdade Racial e de Gênero",
  "Informática",
  "História e Geografia",
  "Atualidades",
  "Redação",
] as const;

export const PLAN_START = "2027-01-04"; // Segunda-feira
export const PLAN_END = "2027-03-28";   // Domingo

export const DEFAULT_APP_DATA: AppData = {
  days: {},
  weeks: {},
  errors: [],
};
