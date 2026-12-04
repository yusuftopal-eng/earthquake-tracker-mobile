import { StyleSheet, View } from 'react-native';

import { USE_SAMPLE } from '@/api/source';
import { Radius, Spacing } from '@/constants/theme';
import { relativeTime } from '@/domain/format';
import { useNow } from '@/hooks/use-now';
import { useTheme } from '@/hooks/use-theme';

import { Button, T } from './ui';

/** Shows sample-data mode, fetch errors (keeping the last good data on screen) and freshness. */
export function DataStatus({
  error,
  updatedAt,
  onRetry,
}: {
  error: Error | null;
  updatedAt: number;
  onRetry: () => void;
}) {
  const c = useTheme();
  const now = useNow(30_000, Date.now);
  return (
    <View style={{ gap: Spacing.sm }}>
      {USE_SAMPLE ? (
        <View style={[styles.box, { backgroundColor: c.accentSoft }]}>
          <T variant="small" tone="accent">
            Örnek veri gösteriliyor: AFAD’dan 29 Kasım 2026’da alınan kayıtlar. Tarayıcılar AFAD’a doğrudan
            bağlanamadığı için yalnızca web demosu böyle çalışır; mobil uygulama canlı veri çeker.
          </T>
        </View>
      ) : null}
      {error ? (
        <View style={[styles.box, { backgroundColor: c.expense + '18' }]}>
          <T variant="small" tone="expense">
            {error.message}
            {updatedAt ? ' Son alınan veriler gösteriliyor.' : ''}
          </T>
          <Button label="Tekrar dene" kind="secondary" icon="refresh" onPress={onRetry} />
        </View>
      ) : updatedAt && !USE_SAMPLE ? (
        <T variant="small" tone="secondary">
          Kaynak: AFAD · güncellendi {relativeTime(updatedAt, now)}
        </T>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ box: { padding: Spacing.md, borderRadius: Radius.md, gap: Spacing.sm } });
