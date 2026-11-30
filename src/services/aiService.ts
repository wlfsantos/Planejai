import type { SimulationFormData } from '@/data/simulation';

export interface InsightData {
  feasibility: {
    status: 'viable' | 'needs_adjustment' | 'unfeasible';
    content: string;
  };
  diagnosis: {
    content: string;
  };
  suggestions: {
    items: string[];
  };
  extraIncome: {
    items: string[];
  };
  investment: {
    items: string[];
  };
  motivation: {
    content: string;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

const MAX_HISTORY_MESSAGES = 10;

/** Extrai apenas os campos que o backend aceita (sem histórico, id, etc.). */
export function toSimulationPayload(simulation: SimulationFormData): SimulationFormData {
  const { income, expenses, debts, goalName, goalAmount, goalDeadline } = simulation;
  return { income, expenses, debts, goalName, goalAmount, goalDeadline };
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique sua conexão.');
  }

  const data = (await response.json().catch(() => null)) as (T & { error?: string }) | null;

  if (!response.ok || !data) {
    throw new Error(data?.error ?? `Erro no servidor (${response.status}). Tente novamente.`);
  }

  return data;
}

export async function getInsight(simulation: SimulationFormData): Promise<InsightData> {
  const { insight } = await postJson<{ insight: InsightData }>('/api/insight', {
    simulation: toSimulationPayload(simulation),
  });
  return insight;
}

export async function askQuestion(
  simulation: SimulationFormData,
  question: string,
  history: Pick<ChatMessage, 'role' | 'content'>[] = []
): Promise<string> {
  const { answer } = await postJson<{ answer: string }>('/api/chat', {
    simulation: toSimulationPayload(simulation),
    question,
    history: history.slice(-MAX_HISTORY_MESSAGES).map(({ role, content }) => ({ role, content })),
  });
  return answer;
}
