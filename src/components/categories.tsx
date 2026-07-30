import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Palette, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Category } from '@/lib/api';

type CategoriesProps = {
  items: Category[];
  /** Currently selected category id, or null for "All". */
  activeId: string | null;
  onSelect: (id: string | null) => void;
};

export function Categories({ items, activeId, onSelect }: CategoriesProps) {
  return (
    <View style={styles.row}>
      <CategoryItem
        label="All"
        icon="list"
        isActive={activeId === null}
        onPress={() => onSelect(null)}
      />
      {items.map((item) => (
        <CategoryItem
          key={item.id}
          label={item.name}
          iconUrl={item.iconUrl}
          isActive={activeId === item.id}
          onPress={() => onSelect(activeId === item.id ? null : item.id)}
        />
      ))}
    </View>
  );
}

function CategoryItem({
  label,
  icon,
  iconUrl,
  isActive,
  onPress,
}: {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  iconUrl?: string | null;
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
      {icon ? (
        <Ionicons
          name={icon}
          size={16}
          color={isActive ? Palette.cream : theme.textSecondary}
        />
      ) : iconUrl ? (
        <Image source={{ uri: iconUrl }} style={styles.icon} contentFit="cover" />
      ) : null}
      <ThemedText
        type="smallBold"
        style={{ color: isActive ? Palette.cream : theme.textSecondary }}
        numberOfLines={1}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  icon: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  pressed: {
    opacity: 0.85,
  },
});
