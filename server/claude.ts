import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';

import {
  buildInsightPrompt,
  CHAT_SYSTEM_PROMPT,
  describeSimulation,
  INSIGHT_SYSTEM_PROMPT,
} from './prompts.js';
import { type ChatRequest, type Insight, InsightSchema, type Simulation } from './schemas.js';

export const CLAUDE_MODEL = 'claude-haiku-5-5';

/** Erro com mensagem amigável e status HTTP para devolver ao frontend. */
export class AIServiceError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'AIServiceError';
    this.status = status;
  }
}

let cachedClient: Anthropic | null = null;

export function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new AIServiceError(
      'Serviço de IA não configurado. Defina ANTHROPIC_API_KEY no servidor.',
      503
    );
  }
  // O SDK já repete automaticamente falhas temporárias (429, 5xx, rede).
  cachedClient ??= new Anthropic({ maxRetries: 3, timeout: 60_000 });
  return cachedClient;
}

function ensureNotRefused(stopReason: string | null) {
  if (stopReason === 'refusal') {
    throw new AIServiceError(
      'A IA não conseguiu responder a essa solicitação. Tente reformular.',
      422
    );
  }
}

export async function generateInsight(
  simulation: Simulation,
  client: Anthropic = getClient()
): Promise<Insight> {
  const response = await client.messages.parse({
    model: CLAUDE_MODEL,
    max_tokens: 8000,
    system: INSIGHT_SYSTEM_PROMPT,
    output_config: { effort: 'medium', format: zodOutputFormat(InsightSchema) },
    messages: [{ role: 'user', content: buildInsightPrompt(simulation) }],
  });

  ensureNotRefused(response.stop_reason);

  if (!response.parsed_output) {
    throw new AIServiceError('A IA retornou um diagnóstico incompleto. Tente novamente.', 502);
  }

  return response.parsed_output;
}

export async function answerQuestion(
  { simulation, question, history }: ChatRequest,
  client: Anthropic = getClient()
): Promise<string> {
  // A conversa precisa começar com uma mensagem do usuário.
  const firstUserIndex = history.findIndex((message) => message.role === 'user');
  const previousMessages = firstUserIndex === -1 ? [] : history.slice(firstUserIndex);

  const response = await client.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4000,
    system: `${CHAT_SYSTEM_PROMPT}\n\n${describeSimulation(simulation)}`,
    output_config: { effort: 'low' },
    messages: [...previousMessages, { role: 'user', content: question }],
  });

  ensureNotRefused(response.stop_reason);

  const answer = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('\n')
    .trim();

  return answer || 'Não foi possível gerar uma resposta agora. Tente novamente.';
}

/** Converte erros do SDK em mensagens amigáveis, sem expor detalhes internos. */
export function toAIServiceError(error: unknown): AIServiceError {
  if (error instanceof AIServiceError) return error;

  if (error instanceof Anthropic.AuthenticationError) {
    return new AIServiceError('Serviço de IA com credencial inválida.', 503);
  }
  if (error instanceof Anthropic.RateLimitError) {
    return new AIServiceError('Muitas solicitações no momento. Aguarde alguns segundos.', 429);
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return new AIServiceError('Não foi possível conectar ao serviço de IA.', 503);
  }
  if (error instanceof Anthropic.APIError && (error.status ?? 0) >= 500) {
    return new AIServiceError('O serviço de IA está sobrecarregado. Tente novamente.', 503);
  }

  return new AIServiceError('Erro inesperado ao consultar a IA.', 500);
}
