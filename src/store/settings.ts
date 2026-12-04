import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export const MAGNITUDE_OPTIONS = [0, 2, 3, 4] as const;
export const RANGE_OPTIONS = [
  { hours: 24, label: '24 saat' },
  { hours: 24 * 7, label: '7 gün' },
  { hours: 24 * 30, label: '30 gün' },
] as const;

interface SettingsState {
  minMagnitude: number;
  hours: number;
  setMinMagnitude: (m: number) => void;
  setHours: (h: number) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      minMagnitude: 2,
      hours: 24 * 7,
      setMinMagnitude: (minMagnitude) => set({ minMagnitude }),
      setHours: (hours) => set({ hours }),
    }),
    { name: 'deprem-settings', version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);
