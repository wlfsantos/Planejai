import { CalendarDays, Eye, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/shared/Button';
import { PageHero } from '@/components/shared/PageHero';
import { useSimulationStorage } from '@/hooks/useSimulationStorage';
import { calcMonthlySavings } from '@/utils/simulation';

export function HistoryPage() {
  const navigate = useNavigate();
  const { getAllFormData, deleteFormData } = useSimulationStorage();
  const simulations = getAllFormData();

  const handleDelete = (id: string) => {
    deleteFormData(id);
    window.location.reload();
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-80px)] max-w-6xl flex-col px-4 py-10 sm:px-6 lg:px-8">
      <PageHero
        title="Histórico de simulações"
        subtitle="Revise, exclua ou abra novamente seus planos financeiros já salvos."
      />

      {simulations.length === 0 ? (
        <section className="border-border bg-card rounded-3xl border p-8 text-center shadow-sm">
          <p className="text-lg font-semibold">Nenhuma simulação salva ainda.</p>
          <p className="text-muted-foreground mt-2 text-sm">
            Crie sua primeira simulação e ela aparecerá aqui automaticamente.
          </p>
        </section>
      ) : (
        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {simulations.map((item) => {
            const monthlySavings = calcMonthlySavings(item);
            const createdAt = item.createdAt
              ? new Date(item.createdAt).toLocaleString('pt-BR', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })
              : 'Sem data registrada';

            return (
              <article
                key={item.id}
                className="border-border bg-card rounded-3xl border p-6 shadow-[4px_4px_18px_0px_rgba(0,0,0,0.12)]"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-primary text-xs uppercase tracking-[0.25em]">Meta</p>
                    <h2 className="text-foreground mt-1 text-xl font-semibold">
                      {String(item.goalName ?? '')}
                    </h2>
                  </div>
                  <span className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold">
                    {item.goalDeadline} meses
                  </span>
                </div>

                <dl className="text-muted-foreground space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-2">
                      <CalendarDays size={16} /> Criado em
                    </dt>
                    <dd className="text-foreground text-right">{createdAt}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt>Meta</dt>
                    <dd className="text-foreground text-right">{String(item.goalAmount ?? '')}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt>Economia mensal</dt>
                    <dd className="text-foreground text-right font-semibold">
                      R${' '}
                      {monthlySavings.toLocaleString('pt-BR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Button
                    variant="primary"
                    icon={Eye}
                    onClick={() => navigate(`/resultado/${item.id}`)}
                  >
                    Ver detalhes
                  </Button>
                  <Button variant="secondary" icon={Trash2} onClick={() => handleDelete(item.id)}>
                    Excluir
                  </Button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
