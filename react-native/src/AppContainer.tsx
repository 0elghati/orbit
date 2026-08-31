import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useColorScheme } from 'nativewind';
import { PaperProvider } from 'react-native-paper';

import BottomTabNavigator from './navigators/BottomTabNavigator';
import { useResolvedThemeMode } from './hooks';
import PersistentStorageActions from './store/actions/PersistentStorageActions';
import { tokenSelector } from './store/selectors/PersistentStorageSelectors';
import { lightTheme, darkTheme } from './theme';
import { isTokenValid } from './utils/TokenUtils';

export default function AppContainer() {
  const token = useSelector(tokenSelector);
  const dispatch = useDispatch();
  const resolvedThemeMode = useResolvedThemeMode();
  const { setColorScheme } = useColorScheme();

  const isValid = useMemo(() => isTokenValid(token), [token]);

  // Sync resolved theme mode with NativeWind.
  useEffect(() => {
    setColorScheme(resolvedThemeMode);
  }, [resolvedThemeMode, setColorScheme]);

  // Paper theme (only for TextInput).
  const paperTheme = useMemo(() => {
    return resolvedThemeMode === 'dark' ? darkTheme : lightTheme;
  }, [resolvedThemeMode]);

  useEffect(() => {
    if (!isValid && token && token.access_token) {
      dispatch(
        PersistentStorageActions.setToken({
          token_type: '',
          access_token: '',
          refresh_token: '',
          expire_time: 0,
          scope: '',
        }),
      );
    }
  }, [isValid, token, dispatch]);

  return (
    <PaperProvider theme={paperTheme}>
      <BottomTabNavigator />
    </PaperProvider>
  );
}
