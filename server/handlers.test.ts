import Anthropic from '@anthropic-ai/sdk';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CLAUDE_MODEL } from './claude';
import { handleChat, handleInsight } from './handlers';
import { calcFigures } from './prompts';
import type { Insight, Simulation } from './schemas';

const simulation: Simulation = {
  income: '5.000,00',
  expenses: '2.000,00',
  debts: '500,00',
  goalName: 'Viagem para o Japão',
  goalAmount: '12.000,00',
  goalDeadline: '12',
};

const insight: Insight = {
  feasibility: { status: 'viable', content: 'Sua meta é viável.' },
  diagnosis: { content: 'Você compromete 50% da renda.' },
  suggestions: { items: ['Reduza gastos com delivery.'] },
  extraIncome: { items: ['Faça freelas.'] },
  investment: { items: ['Tesouro Selic.'] },
  motivation: { content: 'Rumo ao Japão!' },
};

const post = (url: string, body: unknown) =>
  new Request(`http://localhost${url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

/** Cliente falso: só implementa os métodos usados pelo backend. */
function fakeClient(overrides: { parse?: unknown; create?: unknown } = {}) {
  const parse = vi
    .fn()
    .mockResolvedValue(overrides.parse ?? { stop_reason: 'end_turn', parsed_output: insight });
  const create = vi.fn().mockResolvedValue(
    overrides.create ?? {
      stop_reason: 'end_turn',
      content: [
        { type: 'thinking', thinking: '' },
        { type: 'text', text: 'Guarde R$ 1.000 por mês.' },
      ],
    }
  );
  const client = { messages: { parse, create } } as unknown as Anthropic;
  return { client, parse, create, factory: () => client };
}

afterEach(() => {
  vi.restoreAllMocks();
  delete process.env.ANTHROPIC_API_KEY;
});

describe('calcFigures', () => {
  it('calcula economia mensal, valor necessário e saldo', () => {
    expect(calcFigures(simulation)).toEqual({
      monthlySavings: 2500,
      monthlySavingsNeeded: 1000,
      balanceAfterGoal: 1500,
    });
  });

  it('não divide por zero quando o prazo é 0', () => {
    const figures = calcFigures({ ...simulation, goalDeadline: '0' });
    expect(Number.isFinite(figures.monthlySavingsNeeded)).toBe(true);
  });
});

describe('POST /api/insight', () => {
  it('retorna o diagnóstico estruturado usando o Claude Haiku 5.5', async () => {
    const { parse, factory } = fakeClient();

    const response = await handleInsight(post('/api/insight', { simulation }), factory);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ insight });

    const params = parse.mock.calls[0][0];
    expect(params.model).toBe(CLAUDE_MODEL);
    expect(CLAUDE_MODEL).toBe('claude-haiku-5-5');
    expect(params.output_config.format).toBeDefined();
    expect(params.messages[0].content).toContain('Viagem para o Japão');
    expect(params.messages[0].content).toMatch(/Saldo após reserva para a meta: R\$\s1\.500,00/);
  });

  it('rejeita dados inválidos com 400 sem chamar a IA', async () => {
    const { parse, factory } = fakeClient();

    const response = await handleInsight(
      post('/api/insight', { simulation: { ...simulation, goalDeadline: 'abc' } }),
      factory
    );

    expect(response.status).toBe(400);
    expect(parse).not.toHaveBeenCalled();
  });

  it('rejeita JSON malformado com 400', async () => {
    const response = await handleInsight(post('/api/insight', '{nao-e-json'), fakeClient().factory);
    expect(response.status).toBe(400);
  });

  it('rejeita métodos diferentes de POST', async () => {
    const response = await handleInsight(
      new Request('http://localhost/api/insight'),
      fakeClient().factory
    );
    expect(response.status).toBe(405);
  });

  it('retorna 422 quando o Claude recusa a solicitação', async () => {
    const { factory } = fakeClient({ parse: { stop_reason: 'refusal', parsed_output: null } });

    const response = await handleInsight(post('/api/insight', { simulation }), factory);

    expect(response.status).toBe(422);
  });

  it('retorna 502 quando a saída estruturada não pôde ser lida', async () => {
    const { factory } = fakeClient({ parse: { stop_reason: 'max_tokens', parsed_output: null } });

    const response = await handleInsight(post('/api/insight', { simulation }), factory);

    expect(response.status).toBe(502);
  });

  it('retorna 503 com mensagem amigável quando a API está sobrecarregada', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { client, parse } = fakeClient();
    parse.mockRejectedValue(
      Anthropic.APIError.generate(529, { type: 'overloaded_error' }, 'Overloaded', new Headers())
    );

    const response = await handleInsight(post('/api/insight', { simulation }), () => client);

    expect(response.status).toBe(503);
    expect(((await response.json()) as { error: string }).error).toMatch(/sobrecarregado/);
  });

  it('retorna 429 quando há limite de requisições', async () => {
    const { client, parse } = fakeClient();
    parse.mockRejectedValue(
      Anthropic.APIError.generate(429, { type: 'rate_limit_error' }, 'Rate limited', new Headers())
    );

    const response = await handleInsight(post('/api/insight', { simulation }), () => client);

    expect(response.status).toBe(429);
  });

  it('retorna 503 quando a ANTHROPIC_API_KEY não está configurada', async () => {
    delete process.env.ANTHROPIC_API_KEY;

    const response = await handleInsight(post('/api/insight', { simulation }));

    expect(response.status).toBe(503);
    expect(((await response.json()) as { error: string }).error).toMatch(/ANTHROPIC_API_KEY/);
  });
});

describe('POST /api/chat', () => {
  it('responde a pergunta com o contexto da simulação e o histórico', async () => {
    const { create, factory } = fakeClient();

    const response = await handleChat(
      post('/api/chat', {
        simulation,
        question: 'Como economizar mais?',
        history: [
          { role: 'assistant', content: 'mensagem órfã inicial' },
          { role: 'user', content: 'Oi' },
          { role: 'assistant', content: 'Olá! Como posso ajudar?' },
        ],
      }),
      factory
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ answer: 'Guarde R$ 1.000 por mês.' });

    const params = create.mock.calls[0][0];
    expect(params.model).toBe('claude-haiku-5-5');
    expect(params.system).toContain('Viagem para o Japão');
    // Histórico começa sempre por uma mensagem do usuário e termina na pergunta nova
    expect(params.messages).toEqual([
      { role: 'user', content: 'Oi' },
      { role: 'assistant', content: 'Olá! Como posso ajudar?' },
      { role: 'user', content: 'Como economizar mais?' },
    ]);
  });

  it('rejeita pergunta vazia com 400', async () => {
    const { create, factory } = fakeClient();

    const response = await handleChat(post('/api/chat', { simulation, question: '   ' }), factory);

    expect(response.status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });

  it('rejeita histórico muito longo com 400', async () => {
    const history = Array.from({ length: 21 }, () => ({ role: 'user', content: 'oi' }));

    const response = await handleChat(
      post('/api/chat', { simulation, question: 'Oi', history }),
      fakeClient().factory
    );

    expect(response.status).toBe(400);
  });
});
