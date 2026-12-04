import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { MAP, NEIGHBOR_PATHS, TURKEY_PATH } from '@/data/map-paths';
import { SEVERITY, severity, type Quake } from '@/domain/quake';
import { useTheme } from '@/hooks/use-theme';

/** Equirectangular projection matching the pre-computed outline paths. */
export function project(latitude: number, longitude: number) {
  return { x: (longitude - MAP.lon0) * MAP.kx, y: (MAP.lat1 - latitude) * MAP.ky };
}

export function QuakeMap({
  quakes,
  onPress,
  highlightId,
  user,
}: {
  quakes: Quake[];
  onPress?: (q: Quake) => void;
  highlightId?: string;
  user?: { latitude: number; longitude: number } | null;
}) {
  const c = useTheme();
  // Small events first so the strongest are drawn on top.
  const ordered = useMemo(() => [...quakes].sort((a, b) => a.magnitude - b.magnitude), [quakes]);
  const me = user ? project(user.latitude, user.longitude) : null;
  return (
    <View style={{ width: '100%', aspectRatio: MAP.width / MAP.height }} accessibilityLabel="Deprem haritası">
      <Svg width="100%" height="100%" viewBox={`0 0 ${MAP.width} ${MAP.height}`}>
        <G>
          {NEIGHBOR_PATHS.map((d, i) => (
            <Path key={i} d={d} fill={c.border} opacity={0.45} stroke={c.background} strokeWidth={1} />
          ))}
          <Path d={TURKEY_PATH} fill={c.card} stroke={c.textSecondary} strokeWidth={1.5} />
        </G>
        {ordered.map((q) => {
          const { x, y } = project(q.latitude, q.longitude);
          const r = 4 + Math.max(0, q.magnitude) ** 2 * 1.3;
          const color = SEVERITY[severity(q.magnitude)].color;
          const active = q.id === highlightId;
          return (
            <Circle
              key={q.id}
              cx={x}
              cy={y}
              r={active ? r + 4 : r}
              fill={color}
              fillOpacity={active ? 0.95 : 0.7}
              stroke={active ? c.text : '#fff'}
              strokeWidth={active ? 3 : 1}
              onPress={onPress ? () => onPress(q) : undefined}
            />
          );
        })}
        {me ? (
          <G>
            <Circle cx={me.x} cy={me.y} r={14} fill={c.accent} fillOpacity={0.2} />
            <Circle cx={me.x} cy={me.y} r={6} fill={c.accent} stroke="#fff" strokeWidth={2} />
          </G>
        ) : null}
      </Svg>
    </View>
  );
}
