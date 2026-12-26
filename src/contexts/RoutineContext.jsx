import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useCatalog } from './CatalogContext.jsx';
import { useStoredState } from '../hooks/useStoredState.js';
import { localDay } from '../utils/day.js';

/** The saved ritual, budget and today's checklist. */
const RoutineContext = createContext(null);

const freshChecks = () => ({ day: localDay(), am: [], pm: [] });

export function RoutineProvider({ children }) {
  const [storedRoutine, setRoutine] = useStoredState('routine', null);
  // Drop saved steps whose product has left the catalogue.
  const { status, byId } = useCatalog();
  const routine = useMemo(() => {
    if (!storedRoutine || status !== 'ready') return storedRoutine;
    const known = (steps) => steps.filter((s) => byId[s.productId]);
    return { am: known(storedRoutine.am), pm: known(storedRoutine.pm) };
  }, [storedRoutine, status, byId]);
  const [budget, setBudget] = useStoredState('budget', null);
  const [storedChecks, setChecks] = useStoredState('checks', freshChecks);

  // The checklist resets when the calendar day changes, including for a tab left open overnight.
  const [day, setDay] = useState(localDay);
  useEffect(() => {
    const refresh = () => setDay(localDay());
    document.addEventListener('visibilitychange', refresh);
    const timer = setInterval(refresh, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      clearInterval(timer);
    };
  }, []);
  const checks = storedChecks.day === day ? storedChecks : { day, am: [], pm: [] };

  const value = useMemo(
    () => ({
      routine,
      setRoutine,
      budget,
      setBudget,
      checks,
      toggleCheck: (period, category) =>
        setChecks((c) => {
          const base = c.day === localDay() ? c : freshChecks();
          const list = base[period];
          return { ...base, [period]: list.includes(category) ? list.filter((x) => x !== category) : [...list, category] };
        }),
      resetRoutine: () => {
        setRoutine(null);
        setBudget(null);
        setChecks(freshChecks());
      },
    }),
    [routine, budget, checks, setRoutine, setBudget, setChecks],
  );

  return <RoutineContext.Provider value={value}>{children}</RoutineContext.Provider>;
}

export const useRoutine = () => useContext(RoutineContext);
