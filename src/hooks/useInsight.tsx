import { useCallback, useEffect, useRef, useState } from 'react';

import { buildAIPrompt } from '@/data/aiPrompt';
import { useSimulationStorage } from '@/hooks/useSimulationStorage';
import { getInsight, type InsightData } from '@/services/aiService';

export const useInsight = (id: string) => {
  const isRequestPending = useRef(false);
  const [insight, setInsight] = useState<InsightData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { getFormData, updateSimulation } = useSimulationStorage();

  // useCallback é necessário pois essa função entra no array de dependências do useEffect
  const fetchInsight = useCallback(
    async (simulationId: string) => {
      const simulation = getFormData(simulationId);

      if (!simulation) {
        setError('Simulação não encontrada.');
        return null;
      }

      if (simulation.insight) {
        setInsight(simulation.insight);
        setError(null);
        setIsLoading(false);
        return simulation.insight;
      }

      isRequestPending.current = true;
      setIsLoading(true);
      setError(null);

      try {
        const prompt = buildAIPrompt(simulation);
        const data = await getInsight(prompt);
        setInsight(data);
        updateSimulation(simulationId, { ...simulation, insight: data });
        return data;
      } catch {
        setError('Erro ao gerar o diagnóstico. Tente novamente.');
        return null;
      } finally {
        isRequestPending.current = false;
        setIsLoading(false);
      }
    },
    [getFormData, updateSimulation]
  );

  useEffect(() => {
    if (insight || isLoading || error || isRequestPending.current) {
      return;
    }

    fetchInsight(id).then((data) => {
      if (!data) return;
    });
  }, [id, insight, isLoading, error, fetchInsight]);

  return { insight, isLoading, error, fetchInsight };
};
