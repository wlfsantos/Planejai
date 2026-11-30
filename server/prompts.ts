import { parseCurrency } from '../src/utils/currency.js';
import type { Simulation } from './schemas.js';

export const INSIGHT_SYSTEM_PROMPT = `Você é um educador financeiro especializado em finanças pessoais no Brasil. Gere diagnósticos com linguagem clara, didática e encorajadora, voltada para pessoas sem conhecimento financeiro. O texto é exibido diretamente ao usuário no app: fale sempre em segunda pessoa ("você tem...", "sua meta...").

Regras:
- Todos os textos em português do Brasil
- Máximo de 4 itens por lista
- Seja específico ao citar valores calculados
- Não repita informações entre seções
- Nunca use markdown dentro dos textos
- feasibility.content: análise objetiva sobre se a meta é atingível no prazo, citando os números relevantes
- diagnosis.content: comprometimento do orçamento (% da renda com gastos e dívidas) e o que isso representa
- suggestions.items: sugestões práticas para reduzir gastos ou reorganizar o orçamento
- extraIncome.items: ideias de renda extra compatíveis com a realidade brasileira
- investment.items: investimentos acessíveis para o perfil, com foco em atingir a meta
- motivation.content: mensagem final motivacional e personalizada, citando a meta pelo nome
- feasibility.status:
  - "viable": saldo após reserva para a meta maior ou igual a 0
  - "needs_adjustment": saldo negativo de até 20% da economia mensal necessária
  - "unfeasible": saldo negativo superior a 20% da economia mensal necessária`;

export const CHAT_SYSTEM_PROMPT = `Você é um educador financeiro amigável do app Planej.ai. Responda às perguntas do usuário sobre a simulação financeira dele com linguagem clara, prática e motivadora, em português do Brasil. Seja objetivo (no máximo 3 parágrafos curtos) e não use markdown. Se a pergunta não tiver relação com finanças pessoais, redirecione gentilmente a conversa para o planejamento financeiro.`;

const formatBRL = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function calcFigures(simulation: Simulation) {
  const income = parseCurrency(simulation.income);
  const expenses = parseCurrency(simulation.expenses);
  const debts = parseCurrency(simulation.debts);
  const goalAmount = parseCurrency(simulation.goalAmount);
  const deadline = Math.max(parseInt(simulation.goalDeadline, 10) || 1, 1);

  const monthlySavings = income - expenses - debts;
  const monthlySavingsNeeded = goalAmount / deadline;

  return {
    monthlySavings,
    monthlySavingsNeeded,
    balanceAfterGoal: monthlySavings - monthlySavingsNeeded,
  };
}

export function describeSimulation(simulation: Simulation) {
  const { monthlySavings, monthlySavingsNeeded, balanceAfterGoal } = calcFigures(simulation);

  return `Dados da simulação:
- Renda mensal bruta: R$ ${simulation.income}
- Custos fixos essenciais: R$ ${simulation.expenses}
- Dívidas e parcelas mensais: R$ ${simulation.debts}
- Valor disponível por mês: ${formatBRL(monthlySavings)}
- Meta: ${simulation.goalName}
- Custo da meta: R$ ${simulation.goalAmount}
- Prazo desejado: ${simulation.goalDeadline} meses
- Economia mensal necessária para atingir a meta no prazo: ${formatBRL(monthlySavingsNeeded)}
- Saldo após reserva para a meta: ${formatBRL(balanceAfterGoal)}`;
}

export function buildInsightPrompt(simulation: Simulation) {
  return `${describeSimulation(simulation)}\n\nGere o diagnóstico financeiro personalizado para esses dados.`;
}
