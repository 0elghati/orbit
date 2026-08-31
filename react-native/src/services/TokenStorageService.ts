import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { Token } from '../types/auth';

const TOKEN_KEY = 'orbit.auth.token';

const isUsableToken = (token?: Token) => Boolean(token?.access_token && token?.refresh_token);

export async function loadToken(): Promise<Token | null> {
  try {
    const serialized =
      Platform.OS === 'web'
        ? globalThis.sessionStorage?.getItem(TOKEN_KEY)
        : await SecureStore.getItemAsync(TOKEN_KEY);

    return serialized ? (JSON.parse(serialized) as Token) : null;
  } catch {
    return null;
  }
}

export async function saveToken(token?: Token): Promise<void> {
  if (!isUsableToken(token)) {
    await clearToken();
    return;
  }

  const serialized = JSON.stringify(token);
  if (Platform.OS === 'web') {
    globalThis.sessionStorage?.setItem(TOKEN_KEY, serialized);
    return;
  }

  await SecureStore.setItemAsync(TOKEN_KEY, serialized, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function clearToken(): Promise<void> {
  if (Platform.OS === 'web') {
    globalThis.sessionStorage?.removeItem(TOKEN_KEY);
    return;
  }

  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
