import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

import { toDateKey } from '../utils/date';

export type Habit = {
  id: string;
  title: string;
  createdAt: number; // epoch ms
};

type HabitStorageShape = {
  version: 1;
  habits: Habit[];
  // dateKey (YYYY-MM-DD, local) -> habitIds completed on that day
  completionsByDate: Record<string, string[]>;
};

type HabitContextValue = {
  loading: boolean;
  habits: Habit[];
  getCompletedHabitIdsForDate: (dateKey: string) => string[];
  isHabitCompletedForDate: (habitId: string, date: Date) => boolean;
  toggleHabitForDate: (habitId: string, date: Date) => Promise<void>;
  addHabit: (title: string) => Promise<void>;
  updateHabitTitle: (habitId: string, title: string) => Promise<void>;
  deleteHabit: (habitId: string) => Promise<void>;
};

const STORAGE_KEY = 'habit-tracker:v1';

const HabitContext = createContext<HabitContextValue | null>(null);

function safeNormalizeStoredState(raw: unknown): HabitStorageShape {
  const fallback: HabitStorageShape = { version: 1, habits: [], completionsByDate: {} };
  if (!raw || typeof raw !== 'object') return fallback;

  const obj = raw as Partial<HabitStorageShape>;
  if (obj.version !== 1) return fallback;
  if (!Array.isArray(obj.habits)) return fallback;

  const habits: Habit[] = obj.habits
    .filter((h): h is Habit => !!h && typeof h === 'object' && typeof (h as any).id === 'string')
    .map((h) => ({
      id: (h as any).id as string,
      title: typeof (h as any).title === 'string' ? (h as any).title : 'Untitled',
      createdAt: typeof (h as any).createdAt === 'number' ? (h as any).createdAt : Date.now(),
    }));

  const completionsByDate =
    obj.completionsByDate && typeof obj.completionsByDate === 'object'
      ? (obj.completionsByDate as Record<string, string[]>)
      : fallback.completionsByDate;

  return { version: 1, habits, completionsByDate };
}

export function HabitProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState<HabitStorageShape>({
    version: 1,
    habits: [],
    completionsByDate: {},
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (cancelled) return;
        if (!raw) {
          setState({ version: 1, habits: [], completionsByDate: {} });
        } else {
          const parsed = JSON.parse(raw);
          setState(safeNormalizeStoredState(parsed));
        }
      } catch {
        // If storage is corrupt/unavailable, fall back to empty state.
        setState({ version: 1, habits: [], completionsByDate: {} });
      } finally {
        if (!cancelled) setLoading(false);
        if (!cancelled) setHydrated(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    (async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        if (cancelled) return;
        // Ignore write errors for now; UI still works for the session.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [state, hydrated]);

  const value: HabitContextValue = useMemo(
    () => ({
      loading,
      habits: state.habits,
      getCompletedHabitIdsForDate: (dateKey: string) => state.completionsByDate[dateKey] ?? [],
      isHabitCompletedForDate: (habitId: string, date: Date) => {
        const dateKey = toDateKey(date);
        const ids = state.completionsByDate[dateKey] ?? [];
        return ids.includes(habitId);
      },
      toggleHabitForDate: async (habitId: string, date: Date) => {
        const dateKey = toDateKey(date);

        setState((prev) => {
          const existing = prev.completionsByDate[dateKey] ?? [];
          const set = new Set(existing);
          if (set.has(habitId)) set.delete(habitId);
          else set.add(habitId);
          const nextByDate = { ...prev.completionsByDate };
          nextByDate[dateKey] = Array.from(set);
          return { ...prev, completionsByDate: nextByDate };
        });
      },
      addHabit: async (title: string) => {
        const trimmed = title.trim();
        if (!trimmed) return;

        const habit: Habit = {
          id: Crypto.randomUUID(),
          title: trimmed,
          createdAt: Date.now(),
        };

        setState((prev) => ({ ...prev, habits: [habit, ...prev.habits] }));
      },
      updateHabitTitle: async (habitId: string, title: string) => {
        const trimmed = title.trim();
        if (!trimmed) return;

        setState((prev) => ({
          ...prev,
          habits: prev.habits.map((h) => (h.id === habitId ? { ...h, title: trimmed } : h)),
        }));
      },
      deleteHabit: async (habitId: string) => {
        setState((prev) => {
          const nextHabits = prev.habits.filter((h) => h.id !== habitId);
          const nextCompletionsByDate: Record<string, string[]> = {};

          for (const [dateKey, ids] of Object.entries(prev.completionsByDate)) {
            const nextIds = ids.filter((id) => id !== habitId);
            if (nextIds.length > 0) nextCompletionsByDate[dateKey] = nextIds;
          }

          return {
            ...prev,
            habits: nextHabits,
            completionsByDate: nextCompletionsByDate,
          };
        });
      },
    }),
    [loading, state]
  );

  return <HabitContext.Provider value={value}>{children}</HabitContext.Provider>;
}

export function useHabitContext() {
  const ctx = useContext(HabitContext);
  if (!ctx) throw new Error('useHabitContext must be used inside HabitProvider');
  return ctx;
}

