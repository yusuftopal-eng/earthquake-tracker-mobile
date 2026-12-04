import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Filters } from '@/components/filters';
import { MagnitudeBadge } from '@/components/magnitude-badge';
import { QuakeRow } from '@/components/quake-row';
import { DataStatus } from '@/components/status';
import { Card, EmptyState, T } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { relativeTime } from '@/domain/format';
import { filterQuakes, stats } from '@/domain/quake';
import { useQuakes } from '@/hooks/use-quakes';
import { useNow } from '@/hooks/use-now';
import { useTheme } from '@/hooks/use-theme';
import { RANGE_OPTIONS, useSettings } from '@/store/settings';

export default function LatestScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const minMagnitude = useSettings((s) => s.minMagnitude);
  const hours = useSettings((s) => s.hours);
  const { data = [], error, isFetching, isPending, refetch, dataUpdatedAt } = useQuakes();
  const now = useNow();
  const list = useMemo(() => filterQuakes(data, { minMagnitude, query }), [data, minMagnitude, query]);
  const s = useMemo(() => stats(list), [list]);
  const rangeLabel = RANGE_OPTIONS.find((r) => r.hours === hours)?.label ?? '';

  const header = (
    <View style={styles.header}>
      <T variant="title">Son depremler</T>
      <View style={[styles.search, { backgroundColor: c.card, borderColor: c.border }]}>
        <Ionicons name="search" size={18} color={c.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="İl, ilçe veya bölge ara"
          placeholderTextColor={c.textSecondary}
          style={[styles.input, { color: c.text }]}
          accessibilityLabel="Deprem ara"
        />
      </View>
      <Filters />
      <DataStatus error={error} updatedAt={dataUpdatedAt} onRetry={() => refetch()} />
      {s.strongest ? (
        <Card>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <T variant="caption" tone="secondary">
                {rangeLabel}
              </T>
              <T variant="title">{s.count}</T>
              <T variant="small" tone="secondary">
                deprem
              </T>
            </View>
            <View style={styles.stat}>
              <T variant="caption" tone="secondary">
                En çok
              </T>
              <T variant="heading" numberOfLines={1}>
                {s.busiestProvince?.name ?? '—'}
              </T>
              <T variant="small" tone="secondary">
                {s.busiestProvince ? `${s.busiestProvince.count} deprem` : ''}
              </T>
            </View>
          </View>
          <Pressable
            onPress={() => router.push({ pathname: '/quake/[id]', params: { id: s.strongest!.id } })}
            style={[styles.strongest, { borderTopColor: c.border }]}
            accessibilityRole="button">
            <MagnitudeBadge magnitude={s.strongest.magnitude} size={40} />
            <View style={{ flex: 1 }}>
              <T variant="small" tone="secondary">
                En büyük · {relativeTime(s.strongest.time, now)}
              </T>
              <T style={{ fontWeight: '600' }} numberOfLines={1}>
                {s.strongest.place}
              </T>
            </View>
            <Ionicons name="chevron-forward" size={18} color={c.textSecondary} />
          </Pressable>
        </Card>
      ) : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.background, paddingTop: insets.top }}>
      <FlatList
        data={list}
        keyExtractor={(q) => q.id}
        ListHeaderComponent={header}
        renderItem={({ item }) => <QuakeRow quake={item} now={now} />}
        contentContainerStyle={styles.list}
        initialNumToRender={20}
        refreshControl={<RefreshControl refreshing={isFetching && !isPending} onRefresh={() => void refetch()} />}
        ListEmptyComponent={
          isPending ? (
            <EmptyState icon="hourglass-outline" title="Yükleniyor…" />
          ) : (
            <EmptyState
              icon="checkmark-circle-outline"
              title="Deprem bulunamadı"
              hint="Zaman aralığını genişletin veya büyüklük filtresini düşürün."
            />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: 40,
  },
  header: { gap: Spacing.md, paddingTop: Spacing.lg, paddingBottom: Spacing.sm },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
  },
  input: { flex: 1, paddingVertical: 11, fontSize: 15 },
  statsRow: { flexDirection: 'row', gap: Spacing.lg },
  stat: { flex: 1, gap: 2 },
  strongest: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.md,
  },
});
