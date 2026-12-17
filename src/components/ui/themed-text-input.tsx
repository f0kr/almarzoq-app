import { forwardRef } from 'react';
import { TextInput, type TextInputProps } from 'react-native';

import { scaleFontStyle } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * TextInput with the theme's text/placeholder colours and the Arabic font
 * scale applied. Alignment is left to the platform's natural direction, so an
 * Arabic placeholder sits on the right while a typed email stays left-to-right.
 */
export const ThemedTextInput = forwardRef<TextInput, TextInputProps>(function ThemedTextInput(
  { style, placeholderTextColor, ...rest },
  ref,
) {
  const theme = useTheme();
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={placeholderTextColor ?? theme.textMuted}
      style={scaleFontStyle([
        { color: theme.text },
        style,
      ])}
      {...rest}
    />
  );
});
