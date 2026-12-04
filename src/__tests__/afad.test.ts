import { afadTimestamp, buildUrl, fetchQuakes } from '@/api/afad';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  jest.useRealTimers();
});

const mockFetch = (impl: (url: string, init?: RequestInit) => Promise<Partial<Response>>) => {
  const fn = jest.fn(impl);
  globalThis.fetch = fn as unknown as typeof fetch;
  return fn;
};

test('builds a UTC time window with filters', () => {
  const url = new URL(buildUrl({ hours: 24, minMagnitude: 3, limit: 50 }, new Date('2026-11-29T15:00:00Z')));
  expect(url.pathname).toMatch(/\/event\/filter$/);
  expect(Object.fromEntries(url.searchParams)).toEqual({
    start: '2026-11-28T15:00:00',
    end: '2026-11-29T15:00:00',
    orderby: 'timedesc',
    format: 'json',
    limit: '50',
    minmag: '3',
  });
  expect(afadTimestamp(new Date('2026-01-02T03:04:05.678Z'))).toBe('2026-01-02T03:04:05');
});

test('returns parsed quakes', async () => {
  const fetchMock = mockFetch(async () => ({
    ok: true,
    json: async () => [
      {
        eventID: '1',
        location: 'Kale (Malatya)',
        latitude: '38.3',
        longitude: '38.7',
        depth: '10',
        type: 'ML',
        magnitude: '2.1',
        date: '2026-11-29T14:00:00',
      },
    ],
  }));
  const quakes = await fetchQuakes({ hours: 1 });
  expect(quakes).toHaveLength(1);
  expect(fetchMock.mock.calls[0][0]).toContain('servisnet.afad.gov.tr');
});

test('maps failures to readable Turkish errors', async () => {
  mockFetch(async () => ({ ok: false, status: 503 }));
  await expect(fetchQuakes({ hours: 1 })).rejects.toThrow('HTTP 503');

  mockFetch(async () => ({ ok: true, json: async () => JSON.parse('<html>') }));
  await expect(fetchQuakes({ hours: 1 })).rejects.toThrow('okunamadı');

  mockFetch(async () => {
    throw new TypeError('Network request failed');
  });
  await expect(fetchQuakes({ hours: 1 })).rejects.toThrow('İnternet bağlantısı yok');
});

test('times out slow responses', async () => {
  mockFetch(
    (_url, init) =>
      new Promise((_resolve, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('aborted')))),
  );
  await expect(fetchQuakes({ hours: 1 }, { timeoutMs: 20 })).rejects.toThrow('zaman aşımı');
});
