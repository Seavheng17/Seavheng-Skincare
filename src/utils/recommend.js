/**
 * Transparent, rule-based product matching for My Ritual: the starter routine,
 * the "replace" list and fitting to a budget. No AI and no diagnosis.
 */
import { BRANDS } from '../data/taxonomy.js';

// The lowest cap must cover the cheapest cleanser + moisturizer + sunscreen (a test checks this).
export const BUDGET_CAPS = { b40: 40, b55: 55, b75: 75, flex: null };

const round = (n) => Math.round(n * 100) / 100;

export function normaliseAnswers(a = {}) {
  return {
    skinType: a.skinType || null,
    concerns: a.concerns || [],
    persistent: Boolean(a.persistent),
    sensitivity: a.sensitivity || null,
    experience: a.experience || null,
    lifestyle: a.lifestyle || [],
    preferences: a.preferences || [],
  };
}

const effectiveSkinType = (a) => (a.skinType && a.skinType !== 'unsure' ? a.skinType : null);

/** Hard exclusions: things we would not suggest given the answers. */
export function isSuitable(product, answers) {
  const a = normaliseAnswers(answers);
  const s = product.sensitivities;
  if (a.sensitivity === 'high' && s.length) return false;
  if (a.preferences.includes('fragranceFree') && (s.includes('fragrance') || s.includes('essentialOil'))) return false;
  // A real product counts as fragrance-free only when it is sold that way.
  if (a.preferences.includes('fragranceFree') && product.real && !product.tags.includes('fragranceFree')) return false;
  if ((a.experience === 'new' || a.persistent) && s.includes('exfoliatingAcid')) return false;
  return true;
}

export function scoreProduct(product, answers) {
  const a = normaliseAnswers(answers);
  const skin = effectiveSkinType(a);
  let score = 0;
  score += 4 * a.concerns.filter((c) => product.concerns.includes(c)).length;
  if (skin) score += product.skinTypes.includes(skin) ? 4 : -4;
  if (a.sensitivity === 'high' || a.sensitivity === 'some') {
    if (product.concerns.includes('sensitive')) score += 2;
    score -= 3 * product.sensitivities.length;
  }
  const wantsLight =
    a.preferences.includes('lightweight') || skin === 'oily' || a.lifestyle.includes('outdoors') || a.lifestyle.includes('commute');
  if (wantsLight && product.tags.includes('lightweight')) score += 2;
  if (a.preferences.includes('fragranceFree') && product.tags.includes('fragranceFree')) score += 1;
  if (a.preferences.includes('khmer') && BRANDS[product.brand].country === 'KH') score += 3;
  if (a.experience === 'new' && product.tags.includes('beginner')) score += 2;
  return score;
}

/** Best first; equal scores go to the cheaper product. */
export function rankProducts(products, category, answers, slot) {
  return products
    .filter((p) => p.category === category && !p.occasional && (!slot || p.slots.includes(slot)) && isSuitable(p, answers))
    .sort((x, y) => scoreProduct(y, answers) - scoreProduct(x, answers) || x.price - y.price);
}

export function totalOf(picks) {
  const unique = new Map(Object.values(picks).filter(Boolean).map((p) => [p.id, p.price]));
  return round([...unique.values()].reduce((sum, price) => sum + price, 0));
}

/**
 * One product per category, then trade down until it fits the cap.
 * Each trade gives up the fewest points per dollar saved.
 */
export function pickWithinBudget(products, categories, answers, cap) {
  const ranked = Object.fromEntries(
    categories.map((c) => {
      const inBoth = rankProducts(products, c, answers).filter((p) => c === 'sunscreen' || (p.slots.includes('am') && p.slots.includes('pm')));
      return [c, inBoth.length ? inBoth : rankProducts(products, c, answers)];
    }),
  );
  const picks = Object.fromEntries(categories.map((c) => [c, ranked[c][0] || null]));

  while (cap != null && totalOf(picks) > cap) {
    let best = null;
    for (const c of categories) {
      const current = picks[c];
      if (!current) continue;
      for (const alt of ranked[c]) {
        const saving = current.price - alt.price;
        if (saving <= 0) continue;
        const loss = Math.max(0, scoreProduct(current, answers) - scoreProduct(alt, answers));
        const cost = (loss + 0.1) / saving;
        if (!best || cost < best.cost) best = { c, alt, cost };
      }
    }
    if (!best) break;
    picks[best.c] = best.alt;
  }
  return picks;
}
