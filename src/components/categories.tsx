import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Category } from '@/lib/api';
import { t } from '@/lib/i18n';

type CategoriesProps = {
  items: Category[];
  /** Currently selected category id, or null for "All". */
  activeId: string | null;
  onSelect: (id: string | null) => void;
};

/**
 * The Discover category rail. The handoff draws these as a single-line
 * horizontally scrolling strip of text-only pills — no icons, no wrapping —
 * so the row never pushes the featured banner down the page.
 */
export function Categories({ items, activeId, onSelect }: CategoriesProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      keyboardShouldPersistTaps="handled">
      <CategoryItem
        label={t.discover.allCategories}
        isActive={activeId === null}
        onPress={() => onSelect(null)}
      />
      {items.map((item) => (
        <CategoryItem
          key={item.id}
          label={item.name}
          isActive={activeId === item.id}
          onPress={() => onSelect(activeId === item.id ? null : item.id)}
        />
      ))}
    </ScrollView>
  );
}

function CategoryItem({
  label,
  isActive,
  onPress,
}: {
  label: string;
  isActive: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        {
          backgroundColor: isActive ? theme.tint : theme.backgroundElement,
          borderColor: isActive ? theme.tint : theme.border,
        },
        pressed && styles.pressed,
      ]}>
      <ThemedText
        style={[styles.label, { color: isActive ? theme.onTint : theme.textSecondary }]}
        numberOfLines={1}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  pill: {
    borderRadius: Radius.chip,
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: Spacing.two,
  },
  label: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12.5,
  },
  pressed: {
    opacity: 0.85,
  },
});
