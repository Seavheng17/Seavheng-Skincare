import { CURRENCY } from '../data/config.js';

export function toKhr(usd) {
  const step = CURRENCY.khrRounding;
  return Math.round((usd * CURRENCY.khrPerUsd) / step) * step;
}

/** All prices are stored in USD and converted only for display. */
export function formatMoney(usd, currency = 'USD') {
  if (currency === 'KHR') return `៛${toKhr(usd).toLocaleString('en-US')}`;
  const value = Math.round(usd * 100) / 100;
  return `$${value.toFixed(2)}`;
}
