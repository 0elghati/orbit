import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import { randomUUID } from 'expo-crypto';
import { appConfigSelector } from '../../store/selectors/AppSelectors';
import {
  getLocalTodayInput,
  getToday,
  materializeToday,
  type TodayDto,
  type TodayItemDto,
} from '../../api/TodayAPI';
import type { HabitVersionDto } from '../../api/HabitAPI';
import {
  cacheToday,
  enqueueCompletion,
  flushCompletionOutbox,
  getCachedToday,
  retryFailedCompletions,
} from '../../services/CompletionSyncService';
import type { HomeScreenProps } from '../../navigators/types';

function HomeScreen({ navigation }: HomeScreenProps) {
  const currentUser = useSelector(appConfigSelector)?.currentUser;
  const [today, setToday] = useState<TodayDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pendingOccurrenceId, setPendingOccurrenceId] = useState<string | null>(null);
  const ownerId = currentUser?.id as string | undefined;

  const refreshToday = useCallback(async (retryFailed = false) => {
    if (!currentUser?.isAuthenticated || !ownerId) return;

    const input = getLocalTodayInput();
    setIsRefreshing(true);
    setError(null);
    try {
      if (retryFailed) await retryFailedCompletions(ownerId);
      const flush = await flushCompletionOutbox(ownerId);
      await materializeToday(input);
      const serverToday = await getToday(input);
      const localToday = await cacheToday(ownerId, serverToday);
      setToday(localToday);
      setSyncMessage(
        flush.failedCount > 0
          ? 'One completion needs attention. Pull down or tap Sync now to retry.'
          : flush.pendingCount > 0
            ? 'Saved on this phone. Waiting for a connection.'
            : null,
      );
    } catch {
      const cached = await getCachedToday(ownerId, input.localDate);
      if (cached) {
        setToday(cached);
        setSyncMessage('Offline copy shown. Pull down to synchronize.');
      } else {
        setError('Today could not be loaded.');
      }
    } finally {
      setIsRefreshing(false);
    }
  }, [currentUser?.isAuthenticated, ownerId]);

  useEffect(() => {
    void refreshToday();
  }, [refreshToday]);

  const complete = useCallback(async (item: TodayItemDto, version: HabitVersionDto) => {
    if (!today || !ownerId || pendingOccurrenceId) return;

    setPendingOccurrenceId(item.id);
    setError(null);
    try {
      await enqueueCompletion({
        ownerId,
        occurrence: item,
        version,
        clientMutationId: randomUUID(),
        completedAt: new Date().toISOString(),
        completedLocalDate: today.localDate,
        timeZoneId: today.timeZoneId,
      });
      const localToday = await getCachedToday(ownerId, today.localDate);
      if (localToday) setToday(localToday);
      setSyncMessage('Saved on this phone. Synchronizing…');
      await refreshToday();
    } catch {
      setError('This action could not be saved safely. Please try again.');
    } finally {
      setPendingOccurrenceId(null);
    }
  }, [ownerId, pendingOccurrenceId, refreshToday, today]);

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
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={() => void refreshToday(true)} />}
    >
      <Text className="text-sm text-muted-foreground dark:text-muted-dark-foreground">{today?.localDate ?? 'Today'}</Text>
      <Text className="text-3xl font-bold text-foreground dark:text-foreground-dark">Today</Text>
      <Text className="mt-1 text-muted-foreground dark:text-muted-dark-foreground">Choose the version that fits the day you actually have.</Text>
      {error ? <Text className="mt-5 text-red-600">{error}</Text> : null}
      {syncMessage ? (
        <Pressable onPress={() => void refreshToday(true)} className="mt-4 rounded-xl bg-secondary dark:bg-secondary-dark p-3">
          <Text className="text-sm text-foreground dark:text-foreground-dark">{syncMessage}</Text>
          <Text className="mt-1 text-xs font-semibold text-muted-foreground dark:text-muted-dark-foreground">Sync now</Text>
        </Pressable>
      ) : null}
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
            {item.status === 2 && item.completion ? (
              <View className="mt-4 rounded-xl border border-emerald-600/30 bg-emerald-600/10 p-4">
                <Text className="font-semibold text-emerald-700 dark:text-emerald-300">Done with {['', 'Full', 'Minimum', 'Restart'][item.completion.versionMode]}</Text>
                <Text className="mt-1 text-sm text-muted-foreground dark:text-muted-dark-foreground">{item.completion.versionTitle} · {item.completion.targetMinutes} min</Text>
                {item.syncState === 'pending' ? <Text className="mt-2 text-xs text-amber-700 dark:text-amber-300">Saved on this phone · waiting to sync</Text> : null}
                {item.syncState === 'needsAttention' ? <Text className="mt-2 text-xs text-red-600">Needs attention · tap Sync now above</Text> : null}
              </View>
            ) : (
              <TodayActions
                item={item}
                disabled={pendingOccurrenceId !== null}
                pending={pendingOccurrenceId === item.id}
                onComplete={complete}
              />
            )}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function TodayActions({
  item,
  disabled,
  pending,
  onComplete,
}: {
  item: TodayItemDto;
  disabled: boolean;
  pending: boolean;
  onComplete: (item: TodayItemDto, version: HabitVersionDto) => Promise<void>;
}) {
  const full = item.versions.find(version => version.mode === 1);
  const minimum = item.versions.find(version => version.mode === 2);
  const restart = item.versions.find(version => version.mode === 3);

  return (
    <View className="mt-4 gap-3">
      {full ? (
        <Pressable
          disabled={disabled}
          onPress={() => void onComplete(item, full)}
          className={`rounded-xl bg-accent dark:bg-accent-dark p-4 ${disabled ? 'opacity-50' : ''}`}
        >
          <Text className="text-center font-semibold text-accent-foreground dark:text-accent-dark-foreground">
            {pending ? 'Saving safely…' : `Complete Full · ${full.targetMinutes} min`}
          </Text>
        </Pressable>
      ) : null}
      {minimum ? (
        <Pressable
          disabled={disabled}
          onPress={() => void onComplete(item, minimum)}
          className={`rounded-xl border border-card-border dark:border-card-border-dark p-4 ${disabled ? 'opacity-50' : ''}`}
        >
          <Text className="text-center font-semibold text-foreground dark:text-foreground-dark">Do Minimum · {minimum.targetMinutes} min</Text>
          <Text className="mt-1 text-center text-xs text-muted-foreground dark:text-muted-dark-foreground">A complete, valid win: {minimum.title}</Text>
        </Pressable>
      ) : null}
      {restart ? <Text className="text-xs text-muted-foreground dark:text-muted-dark-foreground">Restart is reserved for returning after disruption: {restart.title}</Text> : null}
    </View>
  );
}

export default HomeScreen;
