import { useEffect, useState } from 'react';
import { STORAGE_PREFIX, read, write } from '../utils/storage.js';

export function useStoredState(key, initial) {
  const first = () => (typeof initial === 'function' ? initial() : initial);
  const [value, setValue] = useState(() => read(key, first()));
  useEffect(() => {
    write(key, value);
  }, [key, value]);
  // Follow changes made in another tab, so the shop and the dashboard can be open side by side.
  useEffect(() => {
    const follow = (e) => e.key === STORAGE_PREFIX + key && setValue(read(key, first()));
    window.addEventListener('storage', follow);
    return () => window.removeEventListener('storage', follow);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `initial` is a constant for each key
  }, [key]);
  return [value, setValue];
}
