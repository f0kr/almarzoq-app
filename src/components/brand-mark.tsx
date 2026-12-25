import { Image } from 'expo-image';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { t } from '@/lib/i18n';

/**
 * The academy's calligraphic mark. Two exports of the same artwork — ink
 * strokes for light, white strokes for dark — since a single asset can't
 * read on both cream and near-black.
 */
const MARK = {
  light: require('@/assets/images/almrzoq-mark.png'),
  dark: require('@/assets/images/almrzoq-mark-dark.png'),
};

/** The artwork is portrait (889x1000); keep that ratio rather than boxing it. */
const RATIO = 889 / 1000;

/** `decorative` hides it from screen readers when the name is next to it. */
export function BrandMark({ height, decorative = false }: { height: number; decorative?: boolean }) {
  const scheme = useColorScheme();

  return (
    <Image
      source={scheme === 'dark' ? MARK.dark : MARK.light}
      style={{ height, width: height * RATIO }}
      contentFit="contain"
      accessible={!decorative}
      accessibilityLabel={decorative ? undefined : t.common.appName}
    />
  );
}
