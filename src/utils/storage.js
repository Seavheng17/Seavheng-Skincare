// Tiny, failure-tolerant wrapper around localStorage (private mode, quota, bad JSON).
export const STORAGE_PREFIX = 'sbek:';

export function read(key, fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/** Storage is a convenience, so the app keeps working without it. Returns false when nothing was saved. */
export function write(key, value) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// Left by earlier versions: skin quiz answers, and `lang`, which saved English even when nobody had picked it.
try {
  ['quizDraft', 'profile', 'lang'].forEach((key) => localStorage.removeItem(STORAGE_PREFIX + key));
} catch {
  /* nothing to clean up */
}
