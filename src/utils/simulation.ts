import type { SimulationFormData } from '../data/simulation';
import { parseCurrency } from './currency';

export function calcMonthlySavings(data: SimulationFormData) {
  const income = typeof data.income === 'string' ? data.income : '0';
  const expenses = typeof data.expenses === 'string' ? data.expenses : '0';
  const debts = typeof data.debts === 'string' ? data.debts : '0';

  return parseCurrency(income) - parseCurrency(expenses) - parseCurrency(debts);
}
