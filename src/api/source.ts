import { Platform } from 'react-native';

import sample from '@/data/sample-events.json';
import { parseEvents, type Quake } from '@/domain/quake';

import { fetchQuakes, type QuakeQuery } from './afad';

/** Moment the bundled sample was captured from AFAD; "now" in sample mode, so relative times stay meaningful. */
export const SAMPLE_CAPTURED_AT = Date.parse('2026-11-29T16:00:00Z');

/**
 * AFAD sends no CORS headers, so a browser cannot call it directly. Native apps can.
 * The web build therefore shows bundled sample data unless EXPO_PUBLIC_AFAD_URL points at a proxy.
 */
export const USE_SAMPLE =
  process.env.EXPO_PUBLIC_DATA_SOURCE === 'sample' ||
  (process.env.EXPO_PUBLIC_DATA_SOURCE !== 'live' && Platform.OS === 'web' && !process.env.EXPO_PUBLIC_AFAD_URL);

export const clockNow = () => (USE_SAMPLE ? SAMPLE_CAPTURED_AT : Date.now());

export async function loadQuakes(q: QuakeQuery, signal?: AbortSignal): Promise<Quake[]> {
  if (!USE_SAMPLE) return fetchQuakes(q, { signal });
  const since = SAMPLE_CAPTURED_AT - q.hours * 3600_000;
  return parseEvents(sample).filter((e) => e.time >= since && e.magnitude >= (q.minMagnitude ?? 0));
}
