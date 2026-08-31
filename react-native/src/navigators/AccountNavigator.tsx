import { useContext } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';

import { useThemeColors } from '../hooks';
import { LocalizationContext } from '../contexts/LocalizationContext';
import { appConfigSelector } from '../store/selectors/AppSelectors';
import {
  AccountScreen,
  LoginScreen,
  RegisterScreen,
  ForgotPasswordScreen,
  ResetPasswordScreen,
  ChangePasswordScreen,
  ProfilePictureScreen,
} from '../screens';

const Stack = createNativeStackNavigator();

export default function AccountStackNavigator() {
  const { headerBg, headerText } = useThemeColors();
  const { t } = useContext(LocalizationContext);
  const currentUser = useSelector(appConfigSelector)?.currentUser;
  const isAuthenticated = !!currentUser?.isAuthenticated;

  return (
    <Stack.Navigator
      key={isAuthenticated ? 'account-authenticated' : 'account-guest'}
      id="AccountStack"
      initialRouteName={isAuthenticated ? 'Account' : 'Login'}>
      {isAuthenticated ? (
        <>
          <Stack.Screen
            name="Account"
            component={AccountScreen}
            options={{
              title: t('::Account:Title'),
              headerStyle: { backgroundColor: headerBg },
              headerTintColor: headerText,
              headerShadowVisible: false,
            }}
          />
          <Stack.Screen
            name="ChangePassword"
            component={ChangePasswordScreen}
            options={{
              title: t('AbpUi::ChangePassword'),
              headerStyle: { backgroundColor: headerBg },
              headerTintColor: headerText,
              headerShadowVisible: false,
            }}
          />
          <Stack.Screen
            name="ProfilePicture"
            component={ProfilePictureScreen}
            options={{
              title: t('AbpAccount::ProfilePicture'),
              headerStyle: { backgroundColor: headerBg },
              headerTintColor: headerText,
              headerShadowVisible: false,
            }}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ header: () => null }} />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ header: () => null }}
          />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
            options={{ header: () => null }}
          />
          <Stack.Screen
            name="ResetPassword"
            component={ResetPasswordScreen}
            options={{ header: () => null }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
