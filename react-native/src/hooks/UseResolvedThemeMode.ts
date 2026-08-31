import { useMemo } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';
import { useSelector } from 'react-redux';

import { themeSelector } from '../store/selectors/AppSelectors';

type ResolvedThemeMode = 'light' | 'dark';

const useResolvedThemeMode = (): ResolvedThemeMode => {
  const appTheme = useSelector(themeSelector);
  const systemColorScheme = useRNColorScheme();

  return useMemo(() => {
    const normalizedTheme = String(appTheme ?? 'System').toLowerCase();

    if (normalizedTheme === 'system') {
      return systemColorScheme === 'dark' ? 'dark' : 'light';
    }

    // Treat dark-like variants (e.g. "Dim") as dark mode.
    if (normalizedTheme.includes('dark') || normalizedTheme.includes('dim')) {
      return 'dark';
    }

    if (normalizedTheme.includes('light')) {
      return 'light';
    }

    // Safe fallback for unknown future theme values.
    return systemColorScheme === 'dark' ? 'dark' : 'light';
  }, [appTheme, systemColorScheme]);
};

export default useResolvedThemeMode;
