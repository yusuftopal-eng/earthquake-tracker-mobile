import { useQueryClient } from '@tanstack/react-query';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Linking, Share, StyleSheet, View } from 'react-native';

import { MagnitudeBadge } from '@/components/magnitude-badge';
import { QuakeMap } from '@/components/quake-map';
import { Button, Card, EmptyState, Screen, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { formatFullTime, formatKm, formatMagnitude, relativeTime } from '@/domain/format';
import { SEVERITY, distanceKm, severity, type Quake } from '@/domain/quake';
import { useNow } from '@/hooks/use-now';
import { useUserLocation } from '@/hooks/use-location';

function useCachedQuake(id: string): Quake | undefined {
  const client = useQueryClient();
  for (const [, list] of client.getQueriesData<Quake[]>({ queryKey: ['quakes'] })) {
    const hit = list?.find((q) => q.id === id);
    if (hit) return hit;
  }
  return undefined;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <T tone="secondary">{label}</T>
      <T style={{ fontWeight: '600', flexShrink: 1, textAlign: 'right' }}>{value}</T>
    </View>
  );
}

export default function QuakeDetail() {
  const now = useNow();
  const { id } = useLocalSearchParams<{ id: string }>();
  const quake = useCachedQuake(id);
  const { state } = useUserLocation(true);

  if (!quake) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Deprem' }} />
        <EmptyState
          icon="alert-circle-outline"
          title="Deprem bulunamadı"
          hint="Liste yenilenmiş olabilir. Geri dönüp tekrar seçin."
        />
      </Screen>
    );
  }

  const sev = SEVERITY[severity(quake.magnitude)];
  const coords = `${quake.latitude.toFixed(4)}, ${quake.longitude.toFixed(4)}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${quake.latitude},${quake.longitude}`;
  const summary = `${formatMagnitude(quake.magnitude)} büyüklüğünde deprem — ${quake.place}, ${formatFullTime(quake.time)}. Derinlik ${formatKm(quake.depthKm)}. Kaynak: AFAD`;

  return (
    <Screen>
      <Stack.Screen options={{ title: quake.province ?? 'Deprem' }} />
      <View style={styles.hero}>
        <MagnitudeBadge magnitude={quake.magnitude} size={76} />
        <View style={{ flex: 1, gap: 4 }}>
          <T variant="small" style={{ color: sev.color, fontWeight: '700' }}>
            {sev.label} · {quake.magnitudeType}
          </T>
          <T variant="heading">{quake.place}</T>
          <T tone="secondary">{relativeTime(quake.time, now)}</T>
        </View>
      </View>

      <Card style={{ padding: Spacing.sm }}>
        <QuakeMap quakes={[quake]} highlightId={quake.id} user={state.status === 'ready' ? state : null} />
      </Card>

      <Card>
        <Row label="Zaman" value={formatFullTime(quake.time)} />
        <Row label="Büyüklük" value={`${formatMagnitude(quake.magnitude)} (${quake.magnitudeType})`} />
        <Row label="Derinlik" value={formatKm(quake.depthKm)} />
        <Row label="Koordinat" value={coords} />
        {quake.district ? <Row label="En yakın ilçe" value={`${quake.district}, ${quake.province}`} /> : null}
        {state.status === 'ready' ? <Row label="Size uzaklık" value={formatKm(distanceKm(state, quake))} /> : null}
        <Row label="AFAD kayıt no" value={quake.id} />
      </Card>

      <Button label="Haritada aç" icon="map-outline" kind="secondary" onPress={() => Linking.openURL(mapsUrl)} />
      <Button label="Paylaş" icon="share-outline" onPress={() => Share.share({ message: `${summary}\n${mapsUrl}` })} />
      <T variant="small" tone="secondary">
        Veriler AFAD Deprem Dairesi Başkanlığı’ndan alınır. Otomatik çözümler sonradan revize edilebilir; resmi
        açıklamalar için AFAD’ı takip edin.
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.lg },
});
