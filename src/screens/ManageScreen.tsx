import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useHabitContext } from '../state/HabitContext';
import { appFonts, appTheme } from '../theme';

function enableLayoutAnimations() {
  if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function ManageScreen() {
  const { loading, habits, addHabit, updateHabitTitle, deleteHabit } = useHabitContext();
  const [newTitle, setNewTitle] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    enableLayoutAnimations();
  }, []);

  useEffect(() => {
    if (!editingId) return;
    const habit = habits.find((h) => h.id === editingId);
    setDraft(habit?.title ?? '');
  }, [editingId, habits]);

  const canAdd = useMemo(() => !loading && newTitle.trim().length > 0, [loading, newTitle]);

  const animateNext = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  };

  const onAdd = async () => {
    if (!canAdd) return;
    animateNext();
    await addHabit(newTitle);
    setNewTitle('');
  };

  const beginEdit = (habitId: string) => {
    animateNext();
    setEditingId(habitId);
  };

  const cancelEdit = () => {
    animateNext();
    setEditingId(null);
    setDraft('');
  };

  const saveEdit = async (habitId: string) => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    setSavingId(habitId);
    try {
      animateNext();
      await updateHabitTitle(habitId, trimmed);
      setEditingId(null);
    } finally {
      setSavingId(null);
    }
  };

  const onDelete = (habitId: string) => {
    animateNext();
    if (editingId === habitId) cancelEdit();
    void deleteHabit(habitId);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
    >
      <View style={styles.header}>
        <View style={styles.headerIconWrap}>
          <MaterialCommunityIcons name="pencil-plus" size={22} color={appTheme.colors.background} />
        </View>
        <Text style={styles.title}>Manage Habits</Text>
        <Text style={styles.subtitle}>Rename habits anytime. Daily completion is tracked per day.</Text>
      </View>

      <View style={styles.addCard}>
        <Text style={styles.label}>Add new habit</Text>
        <View style={styles.addRow}>
          <TextInput
            value={newTitle}
            onChangeText={setNewTitle}
            placeholder="e.g. Drink water"
            placeholderTextColor={appTheme.colors.tabInactive}
            style={styles.input}
            autoCorrect={false}
            autoCapitalize="sentences"
            returnKeyType="done"
            onSubmitEditing={() => void onAdd()}
          />
          <Pressable
            disabled={!canAdd}
            onPress={() => void onAdd()}
            style={({ pressed }) => [
              styles.addButton,
              {
                backgroundColor: canAdd ? appTheme.colors.primary : appTheme.colors.tabInactive,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <MaterialCommunityIcons name="plus" size={20} color={appTheme.colors.background} />
          </Pressable>
        </View>
      </View>

      <View style={styles.listWrap}>
        {loading ? (
          <Text style={styles.centerText}>Loading...</Text>
        ) : habits.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No habits yet</Text>
            <Text style={styles.emptyBody}>Add one above and it will appear on your Daily list.</Text>
          </View>
        ) : (
          <FlatList
            data={habits}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            renderItem={({ item }) => {
              const isEditing = editingId === item.id;
              const isSaving = savingId === item.id;
              return (
                <View style={styles.itemCard}>
                  {isEditing ? (
                    <>
                      <TextInput
                        value={draft}
                        onChangeText={setDraft}
                        placeholder="Habit name"
                        placeholderTextColor={appTheme.colors.tabInactive}
                        style={styles.itemInput}
                        autoCorrect={false}
                        autoCapitalize="sentences"
                        returnKeyType="done"
                        editable={!isSaving}
                        onSubmitEditing={() => void saveEdit(item.id)}
                      />
                      <View style={styles.itemActions}>
                        <Pressable
                          disabled={isSaving}
                          onPress={() => void saveEdit(item.id)}
                          style={({ pressed }) => [
                            styles.actionButton,
                            {
                              backgroundColor: appTheme.colors.primary,
                              opacity: pressed ? 0.9 : 1,
                            },
                          ]}
                        >
                          <MaterialCommunityIcons name="check" size={18} color={appTheme.colors.background} />
                        </Pressable>
                        <Pressable
                          disabled={isSaving}
                          onPress={cancelEdit}
                          style={({ pressed }) => [
                            styles.actionButton,
                            {
                              backgroundColor: appTheme.colors.tabInactive,
                              opacity: pressed ? 0.9 : 1,
                            },
                          ]}
                        >
                          <MaterialCommunityIcons name="close" size={18} color={appTheme.colors.background} />
                        </Pressable>
                      </View>
                    </>
                  ) : (
                    <>
                      <Text style={styles.itemTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Pressable
                        onPress={() => beginEdit(item.id)}
                        style={({ pressed }) => [
                          styles.iconButton,
                          {
                            opacity: pressed ? 0.9 : 1,
                            borderColor: appTheme.colors.primary,
                            backgroundColor: 'rgba(90,122,205,0.06)',
                          },
                        ]}
                        hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
                        accessibilityLabel={`Edit ${item.title}`}
                      >
                        <MaterialCommunityIcons name="pencil-outline" size={20} color={appTheme.colors.primary} />
                      </Pressable>

                      <Pressable
                        onPress={() => onDelete(item.id)}
                        style={({ pressed }) => [
                          styles.iconButton,
                          {
                            opacity: pressed ? 0.9 : 1,
                            borderColor: appTheme.colors.accent,
                            backgroundColor: 'rgba(254,176,93,0.06)',
                          },
                        ]}
                        hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
                        accessibilityLabel={`Delete ${item.title}`}
                      >
                        <MaterialCommunityIcons name="trash-can-outline" size={20} color={appTheme.colors.accent} />
                      </Pressable>
                    </>
                  )}
                </View>
              );
            }}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  header: {
    gap: 10,
    paddingBottom: 16,
  },
  headerIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: appTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontFamily: appFonts.semibold,
    fontWeight: '700',
    color: appTheme.colors.text,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: appFonts.regular,
    color: appTheme.colors.subtext,
    lineHeight: 20,
  },
  addCard: {
    backgroundColor: appTheme.colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: 14,
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontFamily: appFonts.medium,
    fontWeight: '600',
    color: appTheme.colors.text,
    marginBottom: 8,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: appTheme.colors.card,
    borderColor: appTheme.colors.border,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: appFonts.regular,
    fontWeight: '400',
    color: appTheme.colors.text,
  },
  addButton: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listWrap: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
  separator: {
    height: 12,
  },
  itemCard: {
    backgroundColor: appTheme.colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: appTheme.colors.border,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.10,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 1,
  },
  itemTitle: {
    flex: 1,
    fontSize: 16,
    fontFamily: appFonts.semibold,
    fontWeight: '600',
    color: appTheme.colors.text,
  },
  itemInput: {
    flex: 1,
    backgroundColor: appTheme.colors.card,
    borderColor: appTheme.colors.border,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    fontFamily: appFonts.regular,
    fontWeight: '400',
    color: appTheme.colors.text,
  },
  itemActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButton: {
    width: 52,
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: {
    paddingTop: 24,
    textAlign: 'center',
    fontFamily: appFonts.regular,
    color: appTheme.colors.subtext,
  },
  emptyState: {
    paddingTop: 32,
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

