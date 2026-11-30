import * as z from 'zod/v4';

/** Dados da simulação enviados pelo frontend. Limites evitam payloads abusivos. */
export const SimulationSchema = z.object({
  income: z.string().max(20),
  expenses: z.string().max(20),
  debts: z.string().max(20),
  goalName: z.string().min(1).max(100),
  goalAmount: z.string().max(20),
  goalDeadline: z.string().regex(/^\d{1,3}$/, 'Prazo deve ser um número de meses'),
});

export const InsightRequestSchema = z.object({
  simulation: SimulationSchema,
});

export const ChatRequestSchema = z.object({
  simulation: SimulationSchema,
  question: z.string().trim().min(1).max(1000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(4000),
      })
    )
    .max(20)
    .default([]),
});

/** Formato do diagnóstico que o Claude deve devolver (saída estruturada). */
export const InsightSchema = z.object({
  feasibility: z.object({
    status: z.enum(['viable', 'needs_adjustment', 'unfeasible']),
    content: z.string(),
  }),
  diagnosis: z.object({ content: z.string() }),
  suggestions: z.object({ items: z.array(z.string()) }),
  extraIncome: z.object({ items: z.array(z.string()) }),
  investment: z.object({ items: z.array(z.string()) }),
  motivation: z.object({ content: z.string() }),
});

export type Simulation = z.infer<typeof SimulationSchema>;
export type ChatRequest = z.infer<typeof ChatRequestSchema>;
export type Insight = z.infer<typeof InsightSchema>;
