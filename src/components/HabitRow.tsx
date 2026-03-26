import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { appFonts, appTheme } from '../theme';

export function HabitRow({
  title,
  completed,
  onToggle,
}: {
  title: string;
  completed: boolean;
  onToggle: () => void;
}) {
  const pop = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(completed ? 1 : 0)).current;
  const checkboxOpacity = useMemo(() => fade.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }), [fade]);
  const checkOpacity = fade;

  useEffect(() => {
    if (completed) {
      pop.setValue(0);
      Animated.spring(pop, { toValue: 1, friction: 6, useNativeDriver: true }).start();
    }
    Animated.timing(fade, {
      toValue: completed ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [completed, fade, pop]);

  const scale = useMemo(() => pop.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }), [pop]);

  return (
    <Pressable
      onPress={onToggle}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? 'rgba(90,122,205,0.08)' : appTheme.colors.card,
          borderColor: completed ? 'rgba(254,176,93,0.35)' : appTheme.colors.border,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.checkWrap,
          {
            borderColor: completed ? appTheme.colors.success : appTheme.colors.border,
            transform: [{ scale }],
          },
        ]}
      >
        <Animated.View style={{ position: 'absolute', opacity: checkboxOpacity }}>
          <MaterialCommunityIcons name="checkbox-blank-outline" size={22} color={appTheme.colors.tabInactive} />
        </Animated.View>
        <Animated.View style={{ opacity: checkOpacity }}>
          <MaterialCommunityIcons name="check" size={22} color={appTheme.colors.success} />
        </Animated.View>
      </Animated.View>

      <View style={styles.rowTextWrap}>
        <Text style={[styles.rowTitle, { color: completed ? appTheme.colors.text : appTheme.colors.subtext }]}>
          {title}
        </Text>
      </View>

      <View style={{ paddingLeft: 10 }}>
        <MaterialCommunityIcons
          name={completed ? 'progress-check' : 'progress-clock'}
          size={22}
          color={completed ? appTheme.colors.accent : appTheme.colors.tabInactive}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 15,
    paddingHorizontal: 16,
    gap: 12,

    // subtle depth
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  checkWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(90,122,205,0.02)',
  },
  rowTextWrap: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 16,
    fontFamily: appFonts.semibold,
    fontWeight: '700',
  },
});

