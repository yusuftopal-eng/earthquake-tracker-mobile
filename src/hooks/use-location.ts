import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';

export type LocationState =
  | { status: 'idle' | 'loading' }
  | { status: 'denied' | 'error'; message: string }
  | { status: 'ready'; latitude: number; longitude: number };

/** Asks for foreground location only when the user opens the nearby screen; never in the background. */
export function useUserLocation(auto: boolean) {
  const [state, setState] = useState<LocationState>({ status: 'idle' });

  const request = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setState({ status: 'denied', message: 'Konum izni verilmedi. Ayarlardan izin verebilirsiniz.' });
        return;
      }
      const pos =
        (await Location.getLastKnownPositionAsync({ maxAge: 10 * 60_000 })) ??
        (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
      setState({ status: 'ready', latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    } catch {
      setState({ status: 'error', message: 'Konum alınamadı. Konum servislerinin açık olduğundan emin olun.' });
    }
  }, []);

  useEffect(() => {
    if (!auto) return;
    let cancelled = false;
    Location.getForegroundPermissionsAsync()
      .then(({ granted }) => {
        if (granted && !cancelled) void request();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [auto, request]);

  return { state, request };
}
