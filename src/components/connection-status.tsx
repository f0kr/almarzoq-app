import { onlineManager } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Toast } from '@/components/ui/toast';
import { useOnline } from '@/hooks/use-online';
import { t } from '@/lib/i18n';

/**
 * App-wide connection pill, above the tab bar: "No internet connection" for
 * as long as the phone is offline, then a short "Back online" once it
 * reconnects (paused requests resume on their own at that moment).
 */
export function ConnectionStatus() {
  const online = useOnline();
  const insets = useSafeAreaInsets();
  const [showBack, setShowBack] = useState(false);

  useEffect(() => {
    let wasOnline = onlineManager.isOnline();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = onlineManager.subscribe((isOnline) => {
      clearTimeout(timer);
      if (isOnline && !wasOnline) {
        setShowBack(true);
        timer = setTimeout(() => setShowBack(false), 2500);
      } else {
        setShowBack(false);
      }
      wasOnline = isOnline;
    });
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  const message = !online ? t.common.offlinePill : showBack ? t.common.backOnline : null;
  // Clear of the tab bar (60 + inset) on tab screens; fine on others too.
  return <Toast message={message} bottomOffset={insets.bottom + 76} />;
}
