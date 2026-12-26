import { useEffect } from 'react';
import { useStore } from '../contexts/StoreContext.jsx';

export function useDocumentTitle(title) {
  const name = useStore().shop.name || 'sbek ស្បែក';
  useEffect(() => {
    if (title) document.title = `${title} · ${name}`;
  }, [title, name]);
}
