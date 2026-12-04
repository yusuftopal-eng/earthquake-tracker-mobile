import { useEffect, useState } from 'react';

import { clockNow } from '@/api/source';

/** Current time that re-renders every `intervalMs`, so "5 dk önce" labels stay fresh without impure renders. */
export function useNow(intervalMs = 30_000, source: () => number = clockNow): number {
  const [now, setNow] = useState(source);
  useEffect(() => {
    const t = setInterval(() => setNow(source()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs, source]);
  return now;
}
