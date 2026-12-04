import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { formatKm, formatTime, relativeTime } from '@/domain/format';
import type { Quake } from '@/domain/quake';

import { MagnitudeBadge } from './magnitude-badge';
import { T } from './ui';

export function QuakeRow({ quake, now, distanceKm }: { quake: Quake; now: number; distanceKm?: number }) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/quake/[id]', params: { id: quake.id } })}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}
      accessibilityRole="button">
      <MagnitudeBadge magnitude={quake.magnitude} />
      <View style={styles.body}>
        <T style={{ fontWeight: '600' }} numberOfLines={2}>
          {quake.place}
        </T>
        <T variant="small" tone="secondary" numberOfLines={1}>
          {relativeTime(quake.time, now)} · {formatTime(quake.time)} · {formatKm(quake.depthKm)} derinlik
        </T>
      </View>
      {distanceKm !== undefined ? (
        <T variant="small" tone="accent" style={{ fontWeight: '700' }}>
          {formatKm(distanceKm)}
        </T>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.sm },
  body: { flex: 1, minWidth: 0, gap: 2 },
});
