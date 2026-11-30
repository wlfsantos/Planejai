import { afterEach, describe, expect, it, vi } from 'vitest';

import { askQuestion, getInsight } from './aiService';

const simulation = {
  income: '5.000,00',
  expenses: '2.000,00',
  debts: '500,00',
  goalName: 'Carro',
  goalAmount: '30.000,00',
  goalDeadline: '24',
};

function mockFetch(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('aiService (frontend)', () => {
  it('getInsight chama o backend sem enviar nenhuma chave de API', async () => {
    const fetchMock = mockFetch(200, { insight: { motivation: { content: 'Vai!' } } });

    const insight = await getInsight({ ...simulation, id: 'abc', chatHistory: [] } as never);

    expect(insight.motivation.content).toBe('Vai!');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/insight');
    // Somente os campos da simulação são enviados (sem id/histórico)
    expect(JSON.parse(init.body)).toEqual({ simulation });
    expect(init.body).not.toMatch(/key/i);
  });

  it('askQuestion envia só as últimas 10 mensagens do histórico', async () => {
    const fetchMock = mockFetch(200, { answer: 'Resposta' });
    const history = Array.from({ length: 15 }, (_, i) => ({
      id: String(i),
      role: 'user' as const,
      content: `msg ${i}`,
      createdAt: '',
    }));

    const answer = await askQuestion(simulation, 'Pergunta?', history);

    expect(answer).toBe('Resposta');
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.question).toBe('Pergunta?');
    expect(body.history).toHaveLength(10);
    expect(body.history[0]).toEqual({ role: 'user', content: 'msg 5' });
  });

  it('propaga a mensagem de erro amigável do backend', async () => {
    mockFetch(503, { error: 'O serviço de IA está sobrecarregado. Tente novamente.' });

    await expect(getInsight(simulation)).rejects.toThrow(/sobrecarregado/);
  });

  it('mostra erro de conexão quando o servidor está fora do ar', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(askQuestion(simulation, 'Oi')).rejects.toThrow(/conectar ao servidor/);
  });
});
