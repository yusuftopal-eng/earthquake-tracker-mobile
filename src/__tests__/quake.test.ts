import sample from '@/data/sample-events.json';
import { distanceKm, filterQuakes, parseAfadTime, parseEvents, severity, stats } from '@/domain/quake';

const ev = (over: Record<string, unknown> = {}) => ({
  eventID: '1',
  location: 'Sivrice (Elazığ)',
  latitude: '38.48',
  longitude: '39.29',
  depth: '14.4',
  type: 'ML',
  magnitude: '3.4',
  country: 'Türkiye',
  province: 'Elazığ',
  district: 'Sivrice',
  neighborhood: null,
  date: '2026-11-28T00:30:08',
  isEventUpdate: false,
  ...over,
});

test('AFAD timestamps are UTC', () => {
  expect(new Date(parseAfadTime('2026-11-28T00:30:08')).toISOString()).toBe('2026-11-28T00:30:08.000Z');
  expect(parseAfadTime('2026-11-28T03:30:08+03:00')).toBe(parseAfadTime('2026-11-28T00:30:08'));
});

test('parses strings into numbers and sorts newest first', () => {
  const [a, b] = parseEvents([ev({ eventID: '1' }), ev({ eventID: '2', date: '2026-11-29T10:00:00' })]);
  expect(a.id).toBe('2');
  expect(b).toMatchObject({ magnitude: 3.4, depthKm: 14.4, latitude: 38.48, place: 'Sivrice (Elazığ)' });
});

test('drops malformed events and keeps the revised version of a duplicate', () => {
  const quakes = parseEvents([
    ev({ eventID: 'x', magnitude: 'n/a' }),
    ev({ eventID: 'y', latitude: '200' }),
    ev({ eventID: 'z', date: 'yesterday' }),
    ev({ eventID: '7', magnitude: '3.0' }),
    ev({ eventID: '7', magnitude: '3.2', isEventUpdate: true }),
    ev({ eventID: '', magnitude: '5' }),
  ]);
  expect(quakes).toHaveLength(1);
  expect(quakes[0].magnitude).toBe(3.2);
});

test('rejects a non-array response', () => {
  expect(() => parseEvents({ error: 'x' })).toThrow('Beklenmeyen');
});

test('parses the bundled real AFAD sample', () => {
  const quakes = parseEvents(sample);
  expect(quakes.length).toBe(sample.length);
  expect(stats(quakes).strongest?.magnitude).toBe(4.6);
  expect(stats(quakes).busiestProvince).toEqual({ name: 'Muğla', count: 11 });
});

test('severity buckets', () => {
  expect([1.9, 2.5, 4.1, 5.5, 7.8].map(severity)).toEqual(['micro', 'minor', 'light', 'moderate', 'strong']);
});

test('haversine distance matches known city distances', () => {
  const istanbul = { latitude: 41.0082, longitude: 28.9784 };
  const ankara = { latitude: 39.9334, longitude: 32.8597 };
  expect(distanceKm(istanbul, ankara)).toBeCloseTo(351, -1);
  expect(distanceKm(istanbul, istanbul)).toBe(0);
});

test('filters by magnitude and Turkish-insensitive place search', () => {
  const quakes = parseEvents(sample);
  expect(filterQuakes(quakes, { minMagnitude: 4 }).map((q) => q.magnitude)).toEqual([4.1, 4.6, 4.2]);
  expect(filterQuakes(quakes, { minMagnitude: 0, query: 'elazig' }).every((q) => q.province === 'Elazığ')).toBe(true);
  expect(filterQuakes(quakes, { minMagnitude: 0, query: 'SINDIRGI' })).toHaveLength(1);
});
