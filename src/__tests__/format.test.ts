import { formatFullTime, formatKm, formatMagnitude, formatTime, relativeTime } from '@/domain/format';

const t = Date.parse('2026-11-29T12:00:00Z');

test('relative time in Turkish', () => {
  expect(relativeTime(t, t + 30_000)).toBe('az önce');
  expect(relativeTime(t, t + 12 * 60_000)).toBe('12 dk önce');
  expect(relativeTime(t, t + 3 * 3600_000)).toBe('3 sa önce');
  expect(relativeTime(t, t + 50 * 3600_000)).toBe('2 gün önce');
  expect(relativeTime(t + 5000, t)).toBe('az önce'); // clock skew never shows negative times
});

test('times are shown in Turkey time regardless of device zone', () => {
  expect(formatTime(t)).toContain('15:00');
  expect(formatFullTime(t)).toMatch(/29 Kasım 2026 Pazar.*15:00:00 \(TSİ\)/);
});

test('numbers use decimal commas', () => {
  expect(formatMagnitude(4)).toBe('4,0');
  expect(formatKm(7.3)).toBe('7,3 km');
  expect(formatKm(1234.6)).toBe('1.235 km');
});
