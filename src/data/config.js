// Central place for values a shop owner is likely to change.

export const CURRENCY = {
  /** Illustrative demo rate — not a live exchange rate. Change here to update the whole site. */
  khrPerUsd: 4100,
  /** KHR amounts are rounded to the nearest note commonly used in shops. */
  khrRounding: 100,
};

/** Demo delivery rates. Replace with real courier pricing before launch. */
export const DELIVERY_OPTIONS = {
  phnomPenh: [
    { id: 'pp-standard', fee: 1.5, days: { en: '1–2 days', km: '១–២ ថ្ងៃ' } },
    { id: 'pp-express', fee: 2.5, days: { en: 'Same day, order before noon', km: 'ក្នុងថ្ងៃតែមួយ (បញ្ជាទិញមុនថ្ងៃត្រង់)' } },
  ],
  province: [{ id: 'pv-standard', fee: 2.5, days: { en: '2–4 days', km: '២–៤ ថ្ងៃ' } }],
};

export const PAYMENT_METHODS = ['khqr', 'cod'];

/**
 * Real contact channels only. Anything left as null is not shown anywhere,
 * so the site never displays an invented phone number or social link.
 */
export const CONTACT = {
  email: null,
  phone: null,
  telegram: null,
  facebook: null,
  instagram: null,
  tiktok: null,
};
