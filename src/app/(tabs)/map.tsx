import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Filters } from '@/components/filters';
import { QuakeMap } from '@/components/quake-map';
import { QuakeRow } from '@/components/quake-row';
import { DataStatus } from '@/components/status';
import { Card, Screen, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { SEVERITY, filterQuakes, type Quake, type Severity } from '@/domain/quake';
import { useNow } from '@/hooks/use-now';
import { useQuakes } from '@/hooks/use-quakes';
import { useSettings } from '@/store/settings';

const LEGEND: { key: Severity; range: string }[] = [
  { key: 'micro', range: '< 2,5' },
  { key: 'minor', range: '2,5–4' },
  { key: 'light', range: '4–5' },
  { key: 'moderate', range: '5–6' },
  { key: 'strong', range: '6+' },
];

export default function MapScreen() {
  const now = useNow();
  const minMagnitude = useSettings((s) => s.minMagnitude);
  const { data = [], error, refetch, dataUpdatedAt } = useQuakes();
  const list = useMemo(() => filterQuakes(data, { minMagnitude }), [data, minMagnitude]);
  const [selected, setSelected] = useState<Quake | null>(null);
  const current = selected && list.some((q) => q.id === selected.id) ? selected : null;

  return (
    <Screen>
      <T variant="title">Harita</T>
      <Filters />
      <DataStatus error={error} updatedAt={dataUpdatedAt} onRetry={() => refetch()} />
      <Card style={{ padding: Spacing.sm }}>
        <QuakeMap quakes={list} onPress={setSelected} highlightId={current?.id} />
      </Card>
      <View style={styles.legend}>
        {LEGEND.map(({ key, range }) => (
          <View key={key} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: SEVERITY[key].color }]} />
            <T variant="small" tone="secondary">
              {range}
            </T>
          </View>
        ))}
      </View>
      {current ? (
        <Card>
          <QuakeRow quake={current} now={now} />
        </Card>
      ) : (
        <T variant="small" tone="secondary">
          Ayrıntı için haritadaki bir noktaya dokunun. {list.length} deprem gösteriliyor.
        </T>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 12, height: 12, borderRadius: 6 },
});
