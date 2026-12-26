import { CATEGORIES } from '../data/taxonomy.js';
import { pickWithinBudget, totalOf } from './recommend.js';

export const PERIODS = ['am', 'pm'];

export const emptyRoutine = () => ({ am: [], pm: [] });

export const stepCount = (routine) => (routine ? routine.am.length + routine.pm.length : 0);

export const stepOrder = (a, b) => CATEGORIES[a.category].order - CATEGORIES[b.category].order;

/** Makeup is sold here but is not a skincare step. */
export const isRoutineCategory = (category) => CATEGORIES[category].routine !== false;

export function allowedCategories(period) {
  return Object.keys(CATEGORIES).filter((c) => isRoutineCategory(c) && (period === 'am' || c !== 'sunscreen'));
}

export function upsertStep(routine, period, category, productId) {
  const base = routine || emptyRoutine();
  const rest = base[period].filter((s) => s.category !== category);
  return { ...base, [period]: [...rest, { category, productId }].sort(stepOrder) };
}

export function removeStep(routine, period, category) {
  return { ...routine, [period]: routine[period].filter((s) => s.category !== category) };
}

export function uniqueProductIds(routine) {
  if (!routine) return [];
  return [...new Set(PERIODS.flatMap((p) => routine[p].map((s) => s.productId)))];
}

export function routineTotal(routine, byId) {
  return Math.round(uniqueProductIds(routine).reduce((sum, id) => sum + (byId[id]?.price || 0), 0) * 100) / 100;
}

/** Keep the same steps but choose products that fit the budget. */
export function fitRoutineToBudget(products, routine, answers, cap) {
  const categories = [...new Set(PERIODS.flatMap((p) => routine[p].map((s) => s.category)))];
  const picks = pickWithinBudget(products, categories, answers, cap);
  const swap = (steps) =>
    steps.map((s) => {
      const pick = picks[s.category];
      const current = products.find((p) => p.id === s.productId);
      return pick ? { ...s, productId: pick.id } : { ...s, productId: current?.id ?? s.productId };
    });
  const next = { am: swap(routine.am), pm: swap(routine.pm) };
  return { routine: next, total: totalOf(picks), fits: cap == null || totalOf(picks) <= cap };
}
