import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedTextInput } from '@/components/ui/themed-text-input';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/lib/i18n';

type SearchInputProps = {
  value: string;
  onChangeText: (value: string) => void;
  showFree: boolean;
  onToggleFree: () => void;
};

/**
 * Search field plus the "Free" filter chip, as one row. The chip reads as
 * sage-on-sage when engaged and as a plain outline when not — it is a filter
 * toggle, not a call to action, so it never takes a solid fill.
 */
export function SearchInput({ value, onChangeText, showFree, onToggleFree }: SearchInputProps) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.field,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        ]}>
        <Ionicons name="search" size={15} color={theme.textSecondary} />
        <ThemedTextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={t.discover.searchPlaceholder}
          accessibilityLabel={t.discover.searchPlaceholder}
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
        {value.length > 0 && (
          <Pressable onPress={() => onChangeText('')} hitSlop={8}>
            <Ionicons name="close-circle" size={16} color={theme.textMuted} />
          </Pressable>
        )}
      </View>

      <Pressable
        onPress={onToggleFree}
        accessibilityRole="switch"
        accessibilityState={{ checked: showFree }}
        style={({ pressed }) => [
          styles.freeButton,
          showFree
            ? { backgroundColor: theme.successSurface, borderColor: theme.success }
            : { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          pressed && styles.pressed,
        ]}>
        <ThemedText
          style={[styles.freeLabel, { color: showFree ? theme.success : theme.textSecondary }]}>
          {t.common.free}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: Spacing.two,
  },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderRadius: Radius.chip,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: 11,
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: Fonts.sans,
    fontSize: 13.5,
    paddingVertical: 0,
  },
  freeButton: {
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.chip,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  freeLabel: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 12.5,
  },
  pressed: {
    opacity: 0.85,
  },
});
