import useResolvedThemeMode from './UseResolvedThemeMode';

type ThemedAsset<T> = {
  light: T;
  dark: T;
};

const useThemedAsset = <T>({ light, dark }: ThemedAsset<T>): T => {
  const resolvedThemeMode = useResolvedThemeMode();

  return resolvedThemeMode === 'dark' ? dark : light;
};

export default useThemedAsset;
