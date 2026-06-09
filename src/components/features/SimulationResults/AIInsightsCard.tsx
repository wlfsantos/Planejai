import { useInsight } from '@/hooks/useInsight'

interface AIInsightCardProps {
  simulationId: string
}

export function AIInsightsCard({ simulationId }: AIInsightCardProps) {
  const { insight, isLoading, error } = useInsight(simulationId)

  return (
    <article className="bg-card order-2 rounded-2xl p-6 shadow-[4px_4px_18px_0px_rgba(0,0,0,0.2)] lg:order-1 lg:col-span-2">
      <h3 className="text-foreground mb-4 text-xl font-semibold">Painel de Insights</h3>

      {isLoading && <p className="text-muted-foreground">Gerando diagnóstico financeiro...</p>}
      {error && <p className="text-destructive">{error}</p>}

      {insight && (
        <div className="space-y-4 text-sm text-muted-foreground">
          <section>
            <h4 className="text-foreground mb-1 text-base font-semibold">Diagnóstico</h4>
            <p>{insight.diagnosis.content}</p>
          </section>

          <section>
            <h4 className="text-foreground mb-1 text-base font-semibold">Sugestões</h4>
            <ul className="list-disc space-y-1 pl-5">
              {insight.suggestions.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h4 className="text-foreground mb-1 text-base font-semibold">Motivação</h4>
            <p>{insight.motivation.content}</p>
          </section>
        </div>
      )}
    </article>
  )
}