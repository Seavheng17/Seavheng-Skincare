/** The calendar day where the visitor is, as YYYY-MM-DD. */
export function localDay(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Whole days from one YYYY-MM-DD to another; negative when `to` is in the past. */
export const daysBetween = (from, to) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

export function daysBefore(day, n) {
  return new Date(Date.parse(`${day}T00:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10);
}

const KHMER_DAYS = ['អាទិត្យ', 'ចន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍'];
const KHMER_MONTHS = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];

/** Written out here because many browsers have no Khmer dates and quietly show English ones. */
export function formatDate(date, lang, { weekday = false, year = false, time = false, long = false } = {}) {
  const clock = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  if (lang === 'km') {
    return [weekday && KHMER_DAYS[date.getDay()], date.getDate(), KHMER_MONTHS[date.getMonth()], year && date.getFullYear(), time && clock].filter(Boolean).join(' ');
  }
  const text = date.toLocaleDateString('en-GB', { ...(weekday && { weekday: 'short' }), day: 'numeric', month: long ? 'long' : 'short', ...(year && { year: 'numeric' }) });
  return time ? `${text}, ${clock}` : text;
}
