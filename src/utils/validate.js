const KHMER_DIGITS = '០១២៣៤៥៦៧៨៩';

/** Accepts Khmer digits, spaces, dashes and +855; returns a local 0XXXXXXXX number. */
export function normalisePhone(value = '') {
  let v = value.replace(/[០-៩]/g, (d) => KHMER_DIGITS.indexOf(d)).replace(/[\s\-().]/g, '');
  if (v.startsWith('+855')) v = `0${v.slice(4)}`;
  else if (v.startsWith('855') && v.length > 10) v = `0${v.slice(3)}`;
  return v.replace(/^00/, '0');
}

export const isValidPhone = (value) => /^0[1-9]\d{6,8}$/.test(normalisePhone(value));

export const DELIVERY_FIELDS = ['name', 'phone', 'province', 'district', 'commune', 'address'];

export function validateDelivery(values) {
  const errors = {};
  for (const field of DELIVERY_FIELDS) {
    if (!String(values[field] || '').trim()) errors[field] = field === 'province' ? 'choose' : 'required';
  }
  if (!errors.phone && !isValidPhone(values.phone)) errors.phone = 'phone';
  return errors;
}
