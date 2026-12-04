import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import LatestScreen from '@/app/(tabs)/index';
import { useSettings } from '@/store/settings';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

const clients: QueryClient[] = [];
afterEach(() => clients.splice(0).forEach((c) => c.clear()));

async function renderScreen() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  clients.push(client);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}>
      <QueryClientProvider client={client}>
        <LatestScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => useSettings.setState({ minMagnitude: 4, hours: 24 * 7 }));

test('shows sample data with stats and filters it by place', async () => {
  await renderScreen();
  expect(await screen.findByText(/Örnek veri gösteriliyor/)).toBeTruthy();
  expect(await screen.findByText('Ege Denizi - [45.60 km] Seferihisar (İzmir)')).toBeTruthy();
  expect(screen.getAllByText('Milas (Muğla)').length).toBeGreaterThan(0);

  await fireEvent.changeText(screen.getByLabelText('Deprem ara'), 'seferihisar');
  expect(screen.queryByText('Milas (Muğla)')).toBeNull();
  // One match is the list row, the other the "strongest" card, which now reflects the filtered list.
  expect(screen.getAllByText('Ege Denizi - [45.60 km] Seferihisar (İzmir)')).toHaveLength(2);
});

test('magnitude chips change the query', async () => {
  await renderScreen();
  await screen.findAllByText('Milas (Muğla)');
  await fireEvent.press(screen.getByText('3+ büyüklük'));
  expect(useSettings.getState().minMagnitude).toBe(3);
  expect((await screen.findAllByText('Sivrice (Elazığ)')).length).toBeGreaterThan(0);
});
