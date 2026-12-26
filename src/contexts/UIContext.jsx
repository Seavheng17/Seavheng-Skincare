import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

/** Transient interface state: which overlay is open, and the toast message. */
const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [overlay, setOverlay] = useState(null); // 'cart' | 'search' | 'menu' | null
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const notify = useCallback((message, action) => {
    clearTimeout(timer.current);
    setToast({ message, action, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), 4500);
  }, []);

  // open/close must keep a stable identity: overlays use them as effect dependencies.
  const open = useCallback((name) => {
    setToast(null);
    setOverlay(name);
  }, []);
  const close = useCallback((name) => setOverlay((o) => (!name || o === name ? null : o)), []);
  const dismissToast = useCallback(() => setToast(null), []);

  const value = useMemo(
    () => ({ overlay, open, close, toast, notify, dismissToast }),
    [overlay, toast, open, close, notify, dismissToast],
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export const useUI = () => useContext(UIContext);
