import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { useHabitContext } from '../state/HabitContext';
import { appFonts, appTheme } from '../theme';
import { formatNiceDate, toDateKey } from '../utils/date';
import { HabitRow } from '../components/HabitRow';

export default function DailyScreen() {
  const { loading, habits, getCompletedHabitIdsForDate, toggleHabitForDate } = useHabitContext();

  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => toDateKey(today), [today]);

  const completedIds = getCompletedHabitIdsForDate(todayKey);
  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const completedCount = habits.filter((h) => completedSet.has(h.id)).length;
  const totalCount = habits.length;
  const pct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Daily Habits</Text>
        <Text style={styles.subtitle}>{formatNiceDate(today)}</Text>

        <View style={styles.progressRow}>
          <View style={[styles.pill, { borderColor: appTheme.colors.border }]}>
            <Text style={styles.pillText}>
              {completedCount}/{totalCount} completed
            </Text>
          </View>
          <View
            style={[
              styles.pill,
              { borderColor: appTheme.colors.accent, backgroundColor: 'rgba(254,176,93,0.08)' },
            ]}
          >
            <Text style={[styles.pillText, { color: appTheme.colors.accent }]}>{pct}%</Text>
          </View>
        </View>
      </View>

      {loading ? (
        <Text style={styles.centerText}>Loading...</Text>
      ) : habits.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No habits yet</Text>
          <Text style={styles.emptyBody}>Go to “Manage” to create your first daily habit.</Text>
        </View>
      ) : (
        <FlatList
          data={habits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => {
            const isCompleted = completedSet.has(item.id);
            return (
              <HabitRow
                title={item.title}
                completed={isCompleted}
                onToggle={() => void toggleHabitForDate(item.id, today)}
              />
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 10,
  },
  title: {
    fontSize: 26,
    fontFamily: appFonts.semibold,
    fontWeight: '700',
    color: appTheme.colors.text,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    fontFamily: appFonts.regular,
    color: appTheme.colors.subtext,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  pillText: {
    fontSize: 13,
    fontFamily: appFonts.medium,
    fontWeight: '600',
    color: appTheme.colors.text,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 24,
  },
  separator: {
    height: 12,
  },
  centerText: {
    paddingTop: 30,
    textAlign: 'center',
    fontFamily: appFonts.regular,
    color: appTheme.colors.subtext,
  },
  emptyState: {
    paddingHorizontal: 16,
    paddingTop: 40,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: appFonts.semibold,
    fontWeight: '700',
    color: appTheme.colors.text,
  },
  emptyBody: {
    fontSize: 14,
    fontFamily: appFonts.regular,
    color: appTheme.colors.subtext,
    lineHeight: 20,
  },
});

