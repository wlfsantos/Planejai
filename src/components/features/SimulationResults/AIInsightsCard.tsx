import 'react-loading-skeleton/dist/skeleton.css';

import { SendHorizonal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Skeleton from 'react-loading-skeleton';

import { useInsight } from '@/hooks/useInsight';
import { useSimulationStorage } from '@/hooks/useSimulationStorage';
import { askQuestion } from '@/services/aiService';

import { Button } from '../../shared/Button';
import { Error } from '../Insights/Error';
import { Content } from './Content';

interface AIInsightCardProps {
  simulationId: string;
}

export function AIInsightsCard({ simulationId }: AIInsightCardProps) {
  const { insight, isLoading, error, fetchInsight } = useInsight(simulationId);
  const { getFormData, appendChatMessage } = useSimulationStorage();
  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState(
    () => getFormData(simulationId)?.chatHistory ?? []
  );
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, chatLoading]);

  const handleAskQuestion = async () => {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion) return;

    const simulation = getFormData(simulationId);

    if (!simulation) {
      setChatError('Simulação não encontrada para continuar a conversa.');
      return;
    }

    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user' as const,
      content: trimmedQuestion,
      createdAt: new Date().toISOString(),
    };

    setChatHistory((prev) => [...prev, userMessage]);
    setQuestion('');
    setChatError(null);
    setChatLoading(true);
    appendChatMessage(simulationId, userMessage);

    try {
      const prompt = `Você é um educador financeiro amigável. Responda a pergunta do usuário com linguagem clara, prática e motivadora, baseada na simulação abaixo.\n\nDados da simulação:\n- Renda mensal: ${simulation.income}\n- Gastos fixos: ${simulation.expenses}\n- Dívidas: ${simulation.debts}\n- Meta: ${simulation.goalName}\n- Custo da meta: ${simulation.goalAmount}\n- Prazo: ${simulation.goalDeadline} meses\n\nPergunta do usuário: ${trimmedQuestion}`;
      const response = await askQuestion(prompt);
      const assistantMessage = {
        id: crypto.randomUUID(),
        role: 'assistant' as const,
        content: response,
        createdAt: new Date().toISOString(),
      };

      setChatHistory((prev) => [...prev, assistantMessage]);
      appendChatMessage(simulationId, assistantMessage);
    } catch (error: unknown) {
      const err = error as { message?: string };
      const message = err?.message ?? 'Erro desconhecido ao consultar o Educador Financeiro.';
      setChatError(message);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="bg-card order-2 rounded-2xl p-6 shadow-[4px_4px_18px_0px_rgba(0,0,0,0.2)] lg:order-1 lg:col-span-2">
      <div className="mb-3 flex items-center gap-1.5">
        <span>✨</span>
        <span className="text-primary text-xs font-semibold uppercase tracking-widest">
          Insight Financeiro Personalizado
        </span>
      </div>

      {isLoading && (
        <div className="flex">
          <Skeleton
            count={10.5}
            baseColor="var(--color-skeleton-base)"
            highlightColor="var(--color-skeleton-highlight)"
            className="mb-3 flex rounded-lg"
            containerClassName="flex-1"
            inline
          />
        </div>
      )}
      {!isLoading && error && (
        <Error
          simulationId={simulationId}
          message={error}
          onRetry={() => fetchInsight(simulationId)}
        />
      )}
      {!isLoading && insight && <Content insight={insight} />}

      <section className="border-border bg-background/60 mt-6 rounded-2xl border p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <p className="text-primary text-xs font-semibold uppercase tracking-[0.25em]">
              Educador Financeiro
            </p>
            <p className="text-muted-foreground text-sm">
              Faça perguntas sobre a sua simulação e receba orientações em tempo real.
            </p>
          </div>
          <span className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold">
            Chat
          </span>
        </div>

        <div className="border-border bg-card/70 max-h-72 space-y-3 overflow-y-auto rounded-2xl border p-3">
          {chatHistory.length === 0 && (
            <p className="text-muted-foreground text-sm">
              Você ainda não fez nenhuma pergunta. Experimente: “Como posso reduzir meus gastos?”
            </p>
          )}

          {chatHistory.map((entry) => (
            <article
              key={entry.id}
              className={`rounded-2xl p-3 text-sm shadow-sm ${entry.role === 'user' ? 'bg-primary text-primary-foreground ml-auto max-w-[90%]' : 'bg-secondary-button text-foreground mr-auto max-w-[90%]'}`}
            >
              <p className="font-semibold">{entry.role === 'user' ? 'Você' : 'Educador'}</p>
              <p className="mt-1 whitespace-pre-wrap">{entry.content}</p>
            </article>
          ))}

          {chatLoading && (
            <article className="bg-secondary-button text-foreground mr-auto max-w-[90%] rounded-2xl p-3 text-sm">
              Aguarde, estou pensando!
            </article>
          )}

          {chatError && (
            <article className="rounded-2xl bg-red-500/10 p-3 text-sm text-red-600">
              {chatError}
            </article>
          )}

          <div ref={chatEndRef} />
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                void handleAskQuestion();
              }
            }}
            placeholder="Pergunte algo sobre sua meta, gastos ou economia mensal..."
            className="border-border bg-input text-foreground placeholder:text-muted-foreground w-full rounded-2xl border px-4 py-3 text-sm outline-none ring-0"
          />
          <Button
            variant="primary"
            icon={SendHorizonal}
            onClick={() => void handleAskQuestion()}
            disabled={chatLoading}
          >
            Enviar
          </Button>
        </div>
      </section>
    </div>
  );
}
