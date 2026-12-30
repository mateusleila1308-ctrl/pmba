import { DailyTask, Phase, WeekInfo } from "@/types";

const TOPICS_BY_PHASE: Record<string, Record<Phase, string>> = {
  "Português": {
    Base: "Interpretação, ortografia, classes de palavras",
    Avanço: "Sintaxe, concordância, regência, crase, pontuação",
    Revisão: "Provas anteriores",
  },
  "Matemática": {
    Base: "Operações, frações, razão e proporção",
    Avanço: "Porcentagem, equações, funções, geometria",
    Revisão: "Problemas cronometrados",
  },
  "Direito Constitucional": {
    Base: "Princípios e direitos fundamentais (art. 5º)",
    Avanço: "Segurança pública e militares dos estados",
    Revisão: "Lei seca e questões",
  },
  "Direitos Humanos": {
    Base: "Conceitos e Declaração Universal",
    Avanço: "Pacto de San José",
    Revisão: "Questões",
  },
  "Direito Administrativo": {
    Base: "Princípios e organização",
    Avanço: "Atos, poderes e agentes públicos",
    Revisão: "Questões",
  },
  "Direito Penal": {
    Base: "Aplicação da lei e crime",
    Avanço: "Crimes em espécie e crimes militares",
    Revisão: "Lei seca e questões",
  },
  "Direito Penal Militar": {
    Base: "Aplicação da lei e crime",
    Avanço: "Crimes em espécie e crimes militares",
    Revisão: "Lei seca e questões",
  },
  "Igualdade Racial e de Gênero": {
    Base: "Constituição e Estatuto da Igualdade Racial",
    Avanço: "Legislação estadual e Lei Maria da Penha",
    Revisão: "Questões",
  },
  "Informática": {
    Base: "Hardware e sistemas operacionais",
    Avanço: "Editores, planilhas, internet e segurança",
    Revisão: "Questões",
  },
  "História e Geografia": {
    Base: "Colônia e Império; território e clima",
    Avanço: "República; população e economia",
    Revisão: "Mapas mentais e questões",
  },
  "Atualidades": {
    Base: "Brasil e Bahia",
    Avanço: "Mundo, meio ambiente, tecnologia",
    Revisão: "Retrospectiva",
  },
};

export const WEEKS: WeekInfo[] = Array.from({ length: 12 }, (_, idx) => {
  const week = idx + 1;
  const start = new Date(2027, 0, 4 + idx * 7);
  const end = new Date(2027, 0, 4 + idx * 7 + 6);
  const phase: Phase = week <= 4 ? "Base" : week <= 8 ? "Avanço" : "Revisão";
  return {
    week,
    phase,
    startDate: toISODate(start),
    endDate: toISODate(end),
    labelRange: `${formatBRShort(start)} - ${formatBRShort(end)}`,
    isSimulado: week === 4 || week === 8 || week === 12,
  };
});

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso: string, days: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function formatBRShort(date: Date): string {
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${d}/${m}`;
}

export function formatBRDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export function getDayNamePT(dayOfWeek: number): string {
  const names = [
    "Domingo",
    "Segunda-feira",
    "Terça-feira",
    "Quarta-feira",
    "Quinta-feira",
    "Sexta-feira",
    "Sábado",
  ];
  return names[dayOfWeek] || "";
}

export function getTopic(subject: string, phase: Phase): string {
  return TOPICS_BY_PHASE[subject]?.[phase] || "Revisão dirigida e questões";
}

export function getWeekForDate(isoDate: string): WeekInfo {
  const found = WEEKS.find((w) => isoDate >= w.startDate && isoDate <= w.endDate);
  if (found) return found;
  if (isoDate < WEEKS[0].startDate) return WEEKS[0];
  return WEEKS[WEEKS.length - 1];
}

export function getDefaultDateInPlan(): string {
  const today = toISODate(new Date());
  if (today >= WEEKS[0].startDate && today <= WEEKS[11].endDate) {
    return today;
  }
  return WEEKS[0].startDate;
}

export function getTasksForDay(dayOfWeek: number, weekInfo: WeekInfo): DailyTask[] {
  const { week, phase, isSimulado } = weekInfo;

  // Domingo = 0
  if (dayOfWeek === 0) {
    return [
      {
        id: "dom-redacao",
        time: "08:00 - 09:30",
        title: "Redação (20 a 30 linhas)",
        subtitle: "Produção textual e revisão cuidadosa do texto",
        subject: "Redação",
        topic: "Estrutura dissertativo-argumentativa, coesão e norma culta",
        durationMin: 90,
        category: "estudo",
      },
      {
        id: "dom-descanso",
        time: "Resto do dia",
        title: "Descanso",
        subtitle: "Recuperação mental e física para iniciar bem a semana",
        category: "descanso",
      },
    ];
  }

  // Sábado = 6
  if (dayOfWeek === 6) {
    const tasks: DailyTask[] = [
      {
        id: "sab-taf",
        time: "07:00 - 08:00",
        title: "Treino físico (corrida e barra)",
        subtitle: "Preparação para o TAF",
        durationMin: 60,
        category: "treino",
      },
    ];

    if (isSimulado) {
      tasks.push({
        id: "sab-simulado",
        time: "09:00 - 13:30",
        title: "Simulado de 80 questões + redação",
        subtitle: `Simulado oficial da Semana ${week} (Fase: ${phase})`,
        durationMin: 270,
        category: "simulado",
      });
    } else {
      tasks.push(
        {
          id: "sab-hist-geo",
          time: "09:00 - 10:30",
          title: "História do Brasil e Geografia do Brasil",
          subtitle: "45 min de cada matéria",
          subject: "História e Geografia",
          topic: getTopic("História e Geografia", phase),
          durationMin: 90,
          category: "estudo",
        },
        {
          id: "sab-atualidades",
          time: "14:00 - 15:30",
          title: "Atualidades e Pontos Fracos",
          subtitle: "45 min Atualidades + 45 min Pontos Fracos",
          subject: "Atualidades",
          topic: getTopic("Atualidades", phase),
          durationMin: 90,
          category: "estudo",
        }
      );
    }

    return tasks;
  }

  // Segunda a Sexta (1..5)
  const blockMap: Record<number, { b1: string; b2: string }> = {
    1: { b1: "Português", b2: "Direito Constitucional" },
    2: { b1: "Matemática", b2: "Direitos Humanos" },
    3: {
      b1: "Português",
      b2: week % 2 === 1 ? "Direito Penal" : "Direito Penal Militar",
    },
    4: { b1: "Matemática", b2: "Igualdade Racial e de Gênero" },
    5: { b1: "Direito Administrativo", b2: "Informática" },
  };

  const blocks = blockMap[dayOfWeek] || blockMap[1];

  return [
    {
      id: "seg-acordar",
      time: "05:30",
      title: "Acordar e beber água",
      subtitle: "Comece o dia hidratado e sem procrastinar",
      category: "rotina",
    },
    {
      id: "seg-revisao-manha",
      time: "05:40 - 06:10",
      title: "Revisar erros e 10 questões da noite anterior",
      subtitle: "30 min de revisão ativa matinal",
      durationMin: 30,
      category: "estudo",
    },
    {
      id: "seg-banho",
      time: "20:00 - 20:40",
      title: "Banho, jantar e descanso",
      subtitle: "Prepare-se para a sessão de estudos",
      category: "rotina",
    },
    {
      id: "seg-bloco1",
      time: "20:40 - 21:20",
      title: `Bloco 1 — ${blocks.b1}`,
      subtitle: "Teoria e anotações curtas (40 min)",
      subject: blocks.b1,
      topic: getTopic(blocks.b1, phase),
      durationMin: 40,
      category: "estudo",
      isNightBlock: true,
    },
    {
      id: "seg-pausa",
      time: "21:20 - 21:30",
      title: "Pausa sem celular",
      subtitle: "10 min para descansar os olhos e beber água",
      durationMin: 10,
      category: "pausa",
      isNightBlock: true,
    },
    {
      id: "seg-bloco2",
      time: "21:30 - 22:00",
      title: `Bloco 2 — ${blocks.b2}`,
      subtitle: "Questões e correção (30 min)",
      subject: blocks.b2,
      topic: getTopic(blocks.b2, phase),
      durationMin: 30,
      category: "estudo",
      isNightBlock: true,
    },
    {
      id: "seg-dormir",
      time: "22:30",
      title: "Dormir",
      subtitle: "Sono é parte essencial da memorização",
      category: "rotina",
    },
  ];
}
