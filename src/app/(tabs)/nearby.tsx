import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Filters } from '@/components/filters';
import { QuakeMap } from '@/components/quake-map';
import { QuakeRow } from '@/components/quake-row';
import { DataStatus } from '@/components/status';
import { Button, Card, EmptyState, Screen, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { distanceKm, filterQuakes } from '@/domain/quake';
import { useNow } from '@/hooks/use-now';
import { useUserLocation } from '@/hooks/use-location';
import { useQuakes } from '@/hooks/use-quakes';
import { useSettings } from '@/store/settings';

const RADIUS_KM = 250;

export default function NearbyScreen() {
  const now = useNow();
  const minMagnitude = useSettings((s) => s.minMagnitude);
  const { data = [], error, refetch, dataUpdatedAt } = useQuakes();
  const { state, request } = useUserLocation(true);
  const me = state.status === 'ready' ? state : null;

  const nearby = useMemo(() => {
    if (!me) return [];
    return filterQuakes(data, { minMagnitude })
      .map((q) => ({ q, d: distanceKm(me, q) }))
      .filter((x) => x.d <= RADIUS_KM)
      .sort((a, b) => a.d - b.d);
  }, [data, minMagnitude, me]);

  return (
    <Screen>
      <T variant="title">Yakınımda</T>
      <T tone="secondary">Konumunuza {RADIUS_KM} km mesafedeki depremler, en yakından uzağa.</T>
      <Filters />
      <DataStatus error={error} updatedAt={dataUpdatedAt} onRetry={() => refetch()} />

      {!me ? (
        <Card>
          <EmptyState
            icon="navigate-outline"
            title="Konum gerekli"
            hint={
              state.status === 'denied' || state.status === 'error'
                ? state.message
                : 'Konumunuz yalnızca bu cihazda, uzaklık hesaplamak için kullanılır; hiçbir yere gönderilmez.'
            }
          />
          <Button
            label={state.status === 'loading' ? 'Konum alınıyor…' : 'Konumumu kullan'}
            icon="locate-outline"
            onPress={request}
            disabled={state.status === 'loading'}
          />
        </Card>
      ) : (
        <>
          <Card style={{ padding: Spacing.sm }}>
            <QuakeMap quakes={nearby.map((x) => x.q)} user={me} />
          </Card>
          <Card>
            {nearby.length === 0 ? (
              <EmptyState
                icon="checkmark-circle-outline"
                title="Yakında deprem yok"
                hint={`Seçili aralıkta ${RADIUS_KM} km içinde kayıtlı deprem bulunmuyor.`}
              />
            ) : (
              <View style={styles.list}>
                {nearby.map(({ q, d }) => (
                  <QuakeRow key={q.id} quake={q} now={now} distanceKm={d} />
                ))}
              </View>
            )}
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: 2 } });
