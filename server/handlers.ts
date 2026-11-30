import type Anthropic from '@anthropic-ai/sdk';

import { answerQuestion, generateInsight, getClient, toAIServiceError } from './claude.js';
import { ChatRequestSchema, InsightRequestSchema } from './schemas.js';

/**
 * Handlers no padrão Web (Request -> Response): funcionam na Vercel
 * (pasta api/) e no servidor de desenvolvimento do Vite.
 */

type ClientFactory = () => Anthropic;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

function handleError(error: unknown) {
  const aiError = toAIServiceError(error);
  if (aiError.status >= 500) console.error('[api] erro na IA:', error);
  return json({ error: aiError.message }, aiError.status);
}

export async function handleInsight(request: Request, clientFactory: ClientFactory = getClient) {
  if (request.method !== 'POST') return json({ error: 'Método não permitido.' }, 405);

  const parsed = InsightRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) return json({ error: 'Dados da simulação inválidos.' }, 400);

  try {
    const insight = await generateInsight(parsed.data.simulation, clientFactory());
    return json({ insight });
  } catch (error) {
    return handleError(error);
  }
}

export async function handleChat(request: Request, clientFactory: ClientFactory = getClient) {
  if (request.method !== 'POST') return json({ error: 'Método não permitido.' }, 405);

  const parsed = ChatRequestSchema.safeParse(await readJson(request));
  if (!parsed.success) return json({ error: 'Pergunta ou dados da simulação inválidos.' }, 400);

  try {
    const answer = await answerQuestion(parsed.data, clientFactory());
    return json({ answer });
  } catch (error) {
    return handleError(error);
  }
}
