import { useContext, useEffect } from 'react';
import { View, Text, Pressable, Image, ScrollView } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';

import { getEnvVars } from '../../../Environment';
import { appConfigSelector, profilePictureSelector } from '../../store/selectors/AppSelectors';
import { useLogout, useThemeColors } from '../../hooks';
import { LocalizationContext } from '../../contexts/LocalizationContext';
import type { AccountScreenProps } from '../../navigators/types';
import AppActions from '../../store/actions/AppActions';

const { apiUrl } = getEnvVars();

function AccountScreen({ navigation }: AccountScreenProps) {
  const { t } = useContext(LocalizationContext);
  const { accentColor, iconColor } = useThemeColors();
  const dispatch = useDispatch();
  const currentUser = useSelector(appConfigSelector)?.currentUser;
  const profilePicture = useSelector(profilePictureSelector);
  const { logout } = useLogout();
  const defaultImage = currentUser?.id
  ? `${apiUrl}/api/account/profile-picture-file/${currentUser.id}`
  : '';

  useEffect(() => {
    if (!currentUser?.isAuthenticated || !defaultImage || profilePicture) {
      return;
    }
    dispatch(AppActions.setProfilePicture(defaultImage));
  }, [currentUser?.isAuthenticated, defaultImage, profilePicture, dispatch]);

  const getProfileName = () => {
    if (!currentUser) return '';
    if (currentUser.name && currentUser.surName) {
      return `${currentUser.name} ${currentUser.surName}`;
    }
    return currentUser.userName || '';
  };

  if (!currentUser?.isAuthenticated) {
    return <View className="flex-1 bg-background dark:bg-background-dark" />;
  }
  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerStyle={{ paddingBottom: 32 }}>

      {/* Profile Header */}
      <View className="items-center pt-8 pb-6">
        {profilePicture && typeof profilePicture === 'string' ? (
          <Image
            source={{ uri: profilePicture }}
            className="w-20 h-20 rounded-full border-2 border-accent/20 dark:border-accent-dark/20 shadow-sm"
          />
        ) : (
          <View className="w-20 h-20 rounded-full bg-accent dark:bg-accent-dark items-center justify-center shadow-sm">
            <Text className="text-accent-foreground dark:text-accent-dark-foreground text-2xl font-semibold">
              {getProfileName().charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <Text className="text-lg font-semibold text-foreground dark:text-foreground-dark mt-3">
          {getProfileName()}
        </Text>
        <Text className="text-sm text-muted-foreground dark:text-muted-dark-foreground mt-0.5">
          {currentUser.email ?? ''}
        </Text>
      </View>

      {/* Account Actions Card */}
      <View className="mx-4 bg-card dark:bg-card-dark rounded-xl border border-card-border dark:border-card-border-dark shadow-sm overflow-hidden">
        {/* Profile Picture */}
        <Pressable
          onPress={() => navigation.navigate('ProfilePicture')}
          className="flex-row items-center px-4 py-3.5 active:bg-muted dark:active:bg-muted-dark">
          <View className="w-8 h-8 rounded-lg bg-secondary dark:bg-secondary-dark items-center justify-center">
            <Ionicons name="camera-outline" size={17} color={accentColor} />
          </View>
          <Text className="ml-3 flex-1 text-[15px] text-foreground dark:text-foreground-dark">
            {t('AbpUi::ProfilePicture')}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={iconColor} />
        </Pressable>

        <View className="h-px bg-border dark:bg-border-dark ml-[60px]" />

        {/* Change Password */}
        <Pressable
          onPress={() => navigation.navigate('ChangePassword')}
          className="flex-row items-center px-4 py-3.5 active:bg-muted dark:active:bg-muted-dark">
          <View className="w-8 h-8 rounded-lg bg-secondary dark:bg-secondary-dark items-center justify-center">
            <Ionicons name="lock-closed-outline" size={17} color={accentColor} />
          </View>
          <Text className="ml-3 flex-1 text-[15px] text-foreground dark:text-foreground-dark">
            {t('AbpUi::ChangePassword')}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={iconColor} />
        </Pressable>
      </View>

      {/* Logout */}
      <View className="mx-4 mt-4">
        <Pressable
          onPress={() => logout()}
          className="rounded-lg py-3.5 items-center border border-destructive/50 dark:border-destructive-dark/50 active:bg-destructive/10 dark:active:bg-destructive-dark/10">
          <Text className="text-destructive dark:text-destructive-dark font-medium text-[15px]">
            {t('AbpUi::Logout')}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

export default AccountScreen;
