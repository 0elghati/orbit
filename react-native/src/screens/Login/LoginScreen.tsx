import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { useContext, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useDispatch } from 'react-redux';

import { getEnvVars } from '../../../Environment';
import { ThemedLogo } from '../../components';
import { LocalizationContext } from '../../contexts/LocalizationContext';
import type { LoginScreenProps } from '../../navigators/types';
import AppActions from '../../store/actions/AppActions';
import PersistentStorageActions from '../../store/actions/PersistentStorageActions';

WebBrowser.maybeCompleteAuthSession();

const { oAuthConfig } = getEnvVars();
const redirectUri = AuthSession.makeRedirectUri({
  native: 'orbit://auth/callback',
  scheme: 'orbit',
  path: 'auth/callback',
});

function LoginScreen({ navigation }: LoginScreenProps) {
  const { t } = useContext(LocalizationContext);
  const [error, setError] = useState<string | null>(null);
  const [isExchanging, setIsExchanging] = useState(false);
  const dispatch = useDispatch();
  const discovery = AuthSession.useAutoDiscovery(oAuthConfig.issuer);
  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: oAuthConfig.clientId,
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
      scopes: oAuthConfig.scope.split(' '),
      usePKCE: true,
    },
    discovery,
  );

  useEffect(() => {
    if (response?.type !== 'success' || !request?.codeVerifier || !discovery?.tokenEndpoint) {
      if (response?.type === 'error') {
        setError(response.error?.message ?? 'Unable to sign in.');
      }
      return;
    }

    const exchange = async () => {
      setIsExchanging(true);
      setError(null);
      try {
        const token = await AuthSession.exchangeCodeAsync(
          {
            clientId: oAuthConfig.clientId,
            code: response.params.code,
            redirectUri,
            extraParams: { code_verifier: request.codeVerifier! },
          },
          discovery,
        );

        dispatch(AppActions.setProfilePicture(''));
        dispatch(
          PersistentStorageActions.setToken({
            token_type: token.tokenType ?? 'Bearer',
            access_token: token.accessToken,
            refresh_token: token.refreshToken ?? '',
            expire_time: Date.now() + (token.expiresIn ?? 300) * 1000,
            scope: token.scope ?? oAuthConfig.scope,
          }),
        );
        dispatch(AppActions.fetchAppConfigAsync({ showLoading: false }));
      } catch {
        setError('The secure sign-in could not be completed. Please try again.');
      } finally {
        setIsExchanging(false);
      }
    };

    void exchange();
  }, [response, request, discovery, dispatch]);

  const disabled = !request || !discovery || isExchanging;

  return (
    <View className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingBottom: 32 }}>
        <View className="px-6">
          <View className="items-center mb-6">
            <ThemedLogo />
            <Text className="text-2xl font-bold text-foreground dark:text-foreground-dark tracking-tight">
              {t('AbpUi::Login')}
            </Text>
            <Text className="text-sm text-muted-foreground dark:text-muted-dark-foreground mt-1">
              {t('::Account:LoginSubtitle')}
            </Text>
          </View>

          <View className="bg-card dark:bg-card-dark rounded-2xl border border-card-border dark:border-card-border-dark shadow-sm p-5">
            <Text className="text-sm text-muted-foreground dark:text-muted-dark-foreground leading-5">
              Sign in through Orbit&apos;s protected browser session. Your password never enters the mobile app.
            </Text>
            {error ? <Text className="mt-3 text-sm text-red-600">{error}</Text> : null}
          </View>

          <Pressable
            onPress={() => void promptAsync()}
            disabled={disabled}
            className={`mt-5 rounded-lg py-3.5 items-center shadow-sm border border-border dark:border-border-dark ${
              disabled ? 'bg-muted dark:bg-muted-dark' : 'bg-accent dark:bg-accent-dark active:opacity-90'
            }`}>
            <Text
              className={`font-semibold text-[15px] ${
                disabled
                  ? 'text-muted-foreground dark:text-muted-dark-foreground'
                  : 'text-accent-foreground dark:text-accent-dark-foreground'
              }`}>
              {isExchanging ? 'Completing sign in…' : t('AbpUi::Login')}
            </Text>
          </Pressable>

          <View className="mt-6 flex-row justify-center gap-x-1.5">
            <Text className="text-sm text-muted-foreground dark:text-muted-dark-foreground">
              {t('Orbit::DontHaveAnAccount')}
            </Text>
            <Text
              onPress={() => navigation.navigate('Register')}
              className="text-sm text-accent dark:text-accent-dark font-semibold underline">
              {t('AbpUi::Register')}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

export default LoginScreen;
