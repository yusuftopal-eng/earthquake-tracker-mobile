/** Raw event as returned by the AFAD API (all numbers arrive as strings, times are UTC without a zone suffix). */
export interface AfadEvent {
  eventID: string;
  location: string;
  latitude: string;
  longitude: string;
  depth: string;
  type: string;
  magnitude: string;
  country: string | null;
  province: string | null;
  district: string | null;
  neighborhood: string | null;
  date: string;
  isEventUpdate?: boolean;
  lastUpdateDate?: string | null;
}

export interface Quake {
  id: string;
  magnitude: number;
  magnitudeType: string;
  depthKm: number;
  latitude: number;
  longitude: number;
  /** Human readable place, e.g. "Sivrice (Elazığ)" or "Ege Denizi - [45 km] Seferihisar (İzmir)". */
  place: string;
  province: string | null;
  district: string | null;
  /** Epoch milliseconds. */
  time: number;
  updated: boolean;
}

const num = (s: unknown): number => (typeof s === 'number' ? s : typeof s === 'string' ? Number(s) : NaN);

/** AFAD omits the zone; its timestamps are UTC. */
export function parseAfadTime(value: string): number {
  return Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(value) ? value : `${value}Z`);
}

/** Converts raw events, dropping malformed ones and duplicates (AFAD re-sends revised events with the same id). */
export function parseEvents(raw: unknown): Quake[] {
  if (!Array.isArray(raw)) throw new Error('Beklenmeyen yanıt biçimi');
  const byId = new Map<string, Quake>();
  for (const e of raw as Partial<AfadEvent>[]) {
    const q: Quake = {
      id: String(e.eventID ?? ''),
      magnitude: num(e.magnitude),
      magnitudeType: e.type ?? '',
      depthKm: num(e.depth),
      latitude: num(e.latitude),
      longitude: num(e.longitude),
      place: (e.location ?? '').trim(),
      province: e.province ?? null,
      district: e.district ?? null,
      time: parseAfadTime(e.date ?? ''),
      updated: Boolean(e.isEventUpdate),
    };
    const valid =
      q.id &&
      Number.isFinite(q.magnitude) &&
      Number.isFinite(q.time) &&
      Math.abs(q.latitude) <= 90 &&
      Math.abs(q.longitude) <= 180 &&
      Number.isFinite(q.depthKm);
    if (!valid) continue;
    const prev = byId.get(q.id);
    if (!prev || q.updated) byId.set(q.id, q);
  }
  return [...byId.values()].sort((a, b) => b.time - a.time);
}

export type Severity = 'micro' | 'minor' | 'light' | 'moderate' | 'strong';

/** Buckets roughly following the Richter descriptors; used for colour and labels. */
export function severity(magnitude: number): Severity {
  if (magnitude < 2.5) return 'micro';
  if (magnitude < 4) return 'minor';
  if (magnitude < 5) return 'light';
  if (magnitude < 6) return 'moderate';
  return 'strong';
}

export const SEVERITY: Record<Severity, { label: string; color: string }> = {
  micro: { label: 'Çok küçük', color: '#94a3b8' },
  minor: { label: 'Küçük', color: '#eab308' },
  light: { label: 'Hafif', color: '#f97316' },
  moderate: { label: 'Orta', color: '#dc2626' },
  strong: { label: 'Güçlü', color: '#7f1d1d' },
};

const EARTH_RADIUS_KM = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

/** Great-circle distance (haversine), in kilometres. */
export function distanceKm(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export interface QuakeFilter {
  minMagnitude: number;
  query?: string;
}

const fold = (s: string) => s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');

export function filterQuakes(quakes: Quake[], f: QuakeFilter): Quake[] {
  const q = f.query ? fold(f.query.trim()) : '';
  return quakes.filter(
    (e) =>
      e.magnitude >= f.minMagnitude &&
      (!q || fold(e.place).includes(q) || fold(e.province ?? '').includes(q) || fold(e.district ?? '').includes(q)),
  );
}

export interface QuakeStats {
  count: number;
  strongest: Quake | null;
  /** Province with the most events, ignoring events outside Turkey's provinces. */
  busiestProvince: { name: string; count: number } | null;
}

export function stats(quakes: Quake[]): QuakeStats {
  const counts = new Map<string, number>();
  for (const q of quakes) if (q.province) counts.set(q.province, (counts.get(q.province) ?? 0) + 1);
  const busiest = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  return {
    count: quakes.length,
    strongest: quakes.reduce<Quake | null>((m, q) => (!m || q.magnitude > m.magnitude ? q : m), null),
    busiestProvince: busiest ? { name: busiest[0], count: busiest[1] } : null,
  };
}
