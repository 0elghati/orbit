import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import { appConfigSelector } from '../../store/selectors/AppSelectors';
import { getLocalTodayInput, getToday, materializeToday, type TodayDto } from '../../api/TodayAPI';
import type { HomeScreenProps } from '../../navigators/types';

function HomeScreen({ navigation }: HomeScreenProps) {
  const currentUser = useSelector(appConfigSelector)?.currentUser;
  const [today, setToday] = useState<TodayDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser?.isAuthenticated) return;
    let active = true;
    const input = getLocalTodayInput();
    void materializeToday(input)
      .then(() => getToday(input))
      .then(result => { if (active) setToday(result); })
      .catch(() => { if (active) setError('Today could not be loaded.'); });
    return () => { active = false; };
  }, [currentUser?.isAuthenticated]);

  if (!currentUser?.isAuthenticated) {
    return (
      <View className="flex-1 items-center justify-center bg-background dark:bg-background-dark px-7">
        <Text className="text-xs font-semibold uppercase tracking-widest text-muted-foreground dark:text-muted-dark-foreground">Orbit</Text>
        <Text className="mt-3 text-center text-3xl font-bold text-foreground dark:text-foreground-dark">Build rhythm without demanding perfection.</Text>
        <Text className="mt-3 text-center text-muted-foreground dark:text-muted-dark-foreground">Plan a Full version, keep a Minimum, and make Restart an intentional win.</Text>
        <Pressable onPress={() => navigation.getParent()?.navigate('AccountTab')} className="mt-6 rounded-lg bg-accent dark:bg-accent-dark px-6 py-3"><Text className="font-semibold text-accent-foreground dark:text-accent-dark-foreground">Sign in</Text></Pressable>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-background dark:bg-background-dark" contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Text className="text-sm text-muted-foreground dark:text-muted-dark-foreground">{today?.localDate ?? 'Today'}</Text>
      <Text className="text-3xl font-bold text-foreground dark:text-foreground-dark">Today</Text>
      <Text className="mt-1 text-muted-foreground dark:text-muted-dark-foreground">Choose the version that fits the day you actually have.</Text>
      {error ? <Text className="mt-5 text-red-600">{error}</Text> : null}
      {!error && !today ? <Text className="mt-5 text-muted-foreground dark:text-muted-dark-foreground">Preparing today…</Text> : null}
      {today?.items.length === 0 ? (
        <View className="mt-5 rounded-2xl border border-card-border dark:border-card-border-dark bg-card dark:bg-card-dark p-5"><Text className="font-semibold text-foreground dark:text-foreground-dark">Nothing is due.</Text><Text className="mt-1 text-sm text-muted-foreground dark:text-muted-dark-foreground">A quiet day counts too.</Text></View>
      ) : null}
      <View className="mt-5 gap-4">
        {today?.items.map(item => (
          <View key={item.id} className="rounded-2xl border border-card-border dark:border-card-border-dark bg-card dark:bg-card-dark p-4">
            <View className="flex-row items-start justify-between">
              <View><Text className="text-lg font-semibold text-foreground dark:text-foreground-dark">{item.habitName}</Text><Text className="text-sm text-muted-foreground dark:text-muted-dark-foreground">{item.lifeAreaName}</Text></View>
              <Text className="text-sm text-muted-foreground dark:text-muted-dark-foreground">{item.plannedLocalTime?.slice(0, 5) ?? 'Any time'}</Text>
            </View>
            {item.versions.map(version => (
              <View key={version.id} className="mt-3 rounded-xl bg-secondary dark:bg-secondary-dark p-3">
                <Text className="text-xs font-semibold uppercase text-muted-foreground dark:text-muted-dark-foreground">{['', 'Full', 'Minimum', 'Restart'][version.mode]}</Text>
                <Text className="mt-1 font-medium text-foreground dark:text-foreground-dark">{version.title}</Text>
                <Text className="text-sm text-muted-foreground dark:text-muted-dark-foreground">{version.targetMinutes} min</Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

export default HomeScreen;
