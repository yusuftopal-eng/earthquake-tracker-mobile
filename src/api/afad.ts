import { parseEvents, type Quake } from '@/domain/quake';

export const AFAD_BASE_URL =
  process.env.EXPO_PUBLIC_AFAD_URL ?? 'https://servisnet.afad.gov.tr/apigateway/deprem/apiv2';

export interface QuakeQuery {
  /** How far back to look. */
  hours: number;
  minMagnitude?: number;
  limit?: number;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** AFAD expects UTC timestamps without a zone: 2026-11-29T15:08:56 */
export function afadTimestamp(d: Date): string {
  return (
    `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`
  );
}

export function buildUrl(q: QuakeQuery, now: Date = new Date()): string {
  const start = new Date(now.getTime() - q.hours * 3600_000);
  const params = new URLSearchParams({
    start: afadTimestamp(start),
    end: afadTimestamp(now),
    orderby: 'timedesc',
    format: 'json',
    limit: String(q.limit ?? 500),
  });
  if (q.minMagnitude) params.set('minmag', String(q.minMagnitude));
  return `${AFAD_BASE_URL}/event/filter?${params}`;
}

export class ApiError extends Error {}

export async function fetchQuakes(
  q: QuakeQuery,
  opts: { signal?: AbortSignal; timeoutMs?: number } = {},
): Promise<Quake[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 15_000);
  opts.signal?.addEventListener('abort', () => controller.abort());
  try {
    const res = await fetch(buildUrl(q), { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new ApiError(`AFAD servisi yanıt vermedi (HTTP ${res.status}).`);
    let body: unknown;
    try {
      body = await res.json();
    } catch {
      throw new ApiError('AFAD yanıtı okunamadı.');
    }
    return parseEvents(body);
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if (controller.signal.aborted) throw new ApiError('Bağlantı zaman aşımına uğradı.');
    throw new ApiError('İnternet bağlantısı yok veya AFAD servisine ulaşılamıyor.');
  } finally {
    clearTimeout(timer);
  }
}
