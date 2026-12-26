import { BRANDS, CATEGORIES, COLLECTIONS, CONCERNS, INGREDIENTS } from '../data/taxonomy.js';

export const PRICE_RANGES = {
  under8: (p) => p.price < 8,
  from8: (p) => p.price >= 8 && p.price < 12,
  from12: (p) => p.price >= 12 && p.price <= 18,
  over18: (p) => p.price > 18,
};

export const FILTER_KEYS = ['concern', 'skin', 'category', 'price', 'brand', 'ingredient', 'origin', 'collection', 'shelf'];

/** One matcher per filter. Within a filter values are OR-ed; across filters AND-ed. */
const MATCHERS = {
  concern: (p, v) => p.concerns.includes(v),
  skin: (p, v) => p.skinTypes.includes(v),
  category: (p, v) => p.category === v,
  price: (p, v) => PRICE_RANGES[v]?.(p) ?? true,
  brand: (p, v) => p.brand === v,
  ingredient: (p, v) => p.ingredients.includes(v),
  origin: (p, v) => BRANDS[p.brand].country === v,
  collection: (p, v) => COLLECTIONS[v]?.match(p) ?? true,
  shelf: (p, v) => p.shelves.includes(v),
};

const normalise = (s) => s.toLocaleLowerCase().normalize('NFC').replace(/\u200b/g, '').trim();

/** Searches both languages at once, so a Khmer or English query works in either mode. */
export function searchText(p) {
  return normalise(
    [
      p.name.en, p.name.km, p.description.en, p.description.km, BRANDS[p.brand].name,
      CATEGORIES[p.category].label.en, CATEGORIES[p.category].label.km, CATEGORIES[p.category].plural.en,
      ...p.concerns.flatMap((c) => [CONCERNS[c].label.en, CONCERNS[c].label.km]),
      ...p.ingredients.flatMap((i) => [INGREDIENTS[i].label.en, INGREDIENTS[i].label.km]),
    ].join(' '),
  );
}

export function searchProducts(products, query) {
  const words = normalise(query || '').split(/\s+/).filter(Boolean);
  if (!words.length) return products;
  return products.filter((p) => {
    const hay = searchText(p);
    return words.every((w) => hay.includes(w));
  });
}

export function filterProducts(products, filters = {}, query = '') {
  return searchProducts(products, query).filter((p) =>
    FILTER_KEYS.every((key) => {
      const values = filters[key];
      return !values?.length || values.some((v) => MATCHERS[key](p, v));
    }),
  );
}

export function sortProducts(products, sort, lang = 'en') {
  const list = [...products];
  if (sort === 'priceLow') list.sort((a, b) => a.price - b.price);
  if (sort === 'priceHigh') list.sort((a, b) => b.price - a.price);
  if (sort === 'name') list.sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
  if (sort === 'recommended' || !sort) {
    // Real products before samples, then beginner-friendly, keeping catalogue order. No paid placement.
    list.sort((a, b) => Number(!!b.real) - Number(!!a.real) || Number(b.tags.includes('beginner')) - Number(a.tags.includes('beginner')));
  }
  return list;
}

export const pricePer10ml = (p) => (p.price / p.size) * 10;

/** "50 ml", or an empty string when the size is not known. */
export const sizeLabel = (p, t) => (p.size ? t('product.size', { n: p.size, unit: p.unit || 'ml' }) : '');
