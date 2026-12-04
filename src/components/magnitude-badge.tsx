import { StyleSheet, Text, View } from 'react-native';

import { formatMagnitude } from '@/domain/format';
import { SEVERITY, severity } from '@/domain/quake';

export function MagnitudeBadge({ magnitude, size = 48 }: { magnitude: number; size?: number }) {
  const { color } = SEVERITY[severity(magnitude)];
  return (
    <View
      style={[styles.badge, { width: size, height: size, borderRadius: size / 3.2, backgroundColor: color }]}
      accessibilityLabel={`Büyüklük ${formatMagnitude(magnitude)}`}>
      <Text style={[styles.text, { fontSize: size * 0.38, color: magnitude < 2.5 ? '#0f172a' : '#fff' }]}>
        {formatMagnitude(magnitude)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignItems: 'center', justifyContent: 'center' },
  text: { fontWeight: '800', fontVariant: ['tabular-nums'] },
});
