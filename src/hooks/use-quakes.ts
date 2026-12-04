import { useQuery } from '@tanstack/react-query';

import { loadQuakes } from '@/api/source';
import { useSettings } from '@/store/settings';

/**
 * Magnitude and time range are filtered by AFAD itself, so a 30-day query never downloads thousands of micro events.
 * Refreshes every minute while the app is in the foreground; the previous result stays visible while loading.
 */
export function useQuakes() {
  const hours = useSettings((s) => s.hours);
  const minMagnitude = useSettings((s) => s.minMagnitude);
  return useQuery({
    queryKey: ['quakes', hours, minMagnitude],
    queryFn: ({ signal }) => loadQuakes({ hours, minMagnitude, limit: 1000 }, signal),
    refetchInterval: 60_000,
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
}
