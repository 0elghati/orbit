import { Environment } from '@orbit/models';
import { Platform } from 'react-native';

const defaultApiUrl =
  Platform.OS === 'android' ? 'http://10.0.2.2:44328' : 'http://localhost:44328';

const apiUrl = (process.env.EXPO_PUBLIC_API_URL || defaultApiUrl).replace(/\/$/, '');
const appUrl = process.env.EXPO_PUBLIC_APP_URL || 'orbit://auth/callback';

const dev: Environment = {
  apiUrl,
  appUrl,
  appName: 'Orbit_Mobile',
  oAuthConfig: {
    issuer: apiUrl,
    clientId: 'Orbit_Mobile',
    scope: 'openid profile email offline_access Orbit',
  },
  localization: {
    defaultResourceName: 'Orbit',
  },
};

const prod: Environment = { ...dev };

export const getEnvVars = () => (__DEV__ ? dev : prod);
