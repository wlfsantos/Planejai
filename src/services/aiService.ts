interface GeminiResponse {
  candidates?: {
    content?: {
      parts?: { text?: string }[];
    };
  }[];
}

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

const API_KEY = (import.meta.env.VITE_GEMINI_API_KEY ?? '').trim();
const MODEL_NAME = 'gemini-flash-latest';
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;

const callGeminiAPI = async (prompt: string) => {
  const response = await fetch(GEMINI_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Erro na requisição Gemini: ${response.status} - ${errorText}`);
  }

  return (await response.json()) as GeminiResponse;
};

export const askQuestion = async (prompt: string): Promise<string> => {
  if (!API_KEY) {
    throw new Error(
      'Chave da API Gemini não configurada. Adicione VITE_GEMINI_API_KEY no ambiente para usar o chat financeiro.'
    );
  }

  const response = await callGeminiAPI(prompt);
  return (
    response.candidates?.[0]?.content?.parts?.[0]?.text ??
    'Não foi possível gerar uma resposta agora.'
  );
};

export const getInsight = async (prompt: string): Promise<InsightData> => {
  if (!API_KEY) {
    return {
      feasibility: {
        status: 'needs_adjustment',
        content:
          'Sem chave de API configurada. Exibindo diagnóstico básico com base nos dados informados.',
      },
      diagnosis: {
        content:
          'A simulação foi registrada com sucesso. Ajuste suas metas e gastos para manter um equilíbrio saudável.',
      },
      suggestions: {
        items: [
          'Reduza 5% dos gastos fixos mensais.',
          'Defina um valor automático de poupança toda vez que receber.',
        ],
      },
      extraIncome: {
        items: [
          'Venda um item que não usa com frequência.',
          'Ofereça serviços locais ou freelance em horários livres.',
        ],
      },
      investment: {
        items: [
          'Priorize uma reserva de emergência.',
          'Considere aplicações de baixo risco após criar a reserva.',
        ],
      },
      motivation: {
        content: 'Continue avançando: cada passo da sua simulação aproxima você da meta.',
      },
    };
  }

  const response = await callGeminiAPI(prompt);
  const json = response.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';

  return JSON.parse(json) as InsightData;
};
