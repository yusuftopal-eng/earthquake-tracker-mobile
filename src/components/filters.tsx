import { ScrollView, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { MAGNITUDE_OPTIONS, RANGE_OPTIONS, useSettings } from '@/store/settings';

import { Chip } from './ui';

export function Filters() {
  const { minMagnitude, hours, setMinMagnitude, setHours } = useSettings();
  return (
    <View style={{ gap: Spacing.sm }}>
      <View style={styles.row}>
        {RANGE_OPTIONS.map((r) => (
          <Chip key={r.hours} label={r.label} selected={hours === r.hours} onPress={() => setHours(r.hours)} />
        ))}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {MAGNITUDE_OPTIONS.map((m) => (
          <Chip
            key={m}
            label={m === 0 ? 'Tümü' : `${m}+ büyüklük`}
            selected={minMagnitude === m}
            onPress={() => setMinMagnitude(m)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: Spacing.sm, paddingRight: Spacing.lg } });
