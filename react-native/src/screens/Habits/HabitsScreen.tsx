import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { TextInput } from 'react-native-paper';
import { useSelector } from 'react-redux';
import { createHabit, getHabits, archiveHabit, type HabitDto, type HabitInput } from '../../api/HabitAPI';
import { getLifeAreas, type LifeAreaDto } from '../../api/LifeAreaAPI';
import { appConfigSelector } from '../../store/selectors/AppSelectors';
import { useThemeColors } from '../../hooks';

const defaultInput: HabitInput = {
  lifeAreaId: '', name: '', weekdayMask: 62, preferredTime: '07:30',
  fullTitle: '', fullTargetMinutes: 30,
  minimumTitle: '', minimumTargetMinutes: 10,
  restartTitle: '', restartTargetMinutes: 2,
};

export default function HabitsScreen() {
  const currentUser = useSelector(appConfigSelector)?.currentUser;
  const { primaryContainer } = useThemeColors();
  const [areas, setAreas] = useState<LifeAreaDto[]>([]);
  const [habits, setHabits] = useState<HabitDto[]>([]);
  const [input, setInput] = useState(defaultInput);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!currentUser?.isAuthenticated) return;
    const [lifeAreas, habitItems] = await Promise.all([getLifeAreas(false), getHabits(false)]);
    setAreas(lifeAreas);
    setHabits(habitItems);
    setInput(value => value.lifeAreaId || !lifeAreas[0] ? value : { ...value, lifeAreaId: lifeAreas[0].id });
  }, [currentUser?.isAuthenticated]);

  useEffect(() => { void load(); }, [load]);

  if (!currentUser?.isAuthenticated) {
    return <View className="flex-1 items-center justify-center bg-background dark:bg-background-dark px-6"><Text className="text-center text-muted-foreground dark:text-muted-dark-foreground">Sign in from the Account tab to manage habits.</Text></View>;
  }

  const create = async () => {
    setBusy(true);
    try {
      await createHabit(input);
      setInput({ ...defaultInput, lifeAreaId: input.lifeAreaId });
      await load();
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-background dark:bg-background-dark" contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Text className="text-2xl font-bold text-foreground dark:text-foreground-dark">Habits</Text>
      <Text className="mt-1 text-sm text-muted-foreground dark:text-muted-dark-foreground">Full for strong days. Minimum for hard days. Restart for returning.</Text>

      <View className="mt-5 gap-3 rounded-2xl border border-card-border dark:border-card-border-dark bg-card dark:bg-card-dark p-4">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {areas.map(area => (
            <Pressable key={area.id} onPress={() => setInput({ ...input, lifeAreaId: area.id })} className={`rounded-full border px-4 py-2 ${input.lifeAreaId === area.id ? 'bg-accent dark:bg-accent-dark' : 'border-border dark:border-border-dark'}`}>
              <Text className={input.lifeAreaId === area.id ? 'text-accent-foreground dark:text-accent-dark-foreground' : 'text-foreground dark:text-foreground-dark'}>{area.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <TextInput mode="outlined" label="Habit name" value={input.name} onChangeText={name => setInput({ ...input, name })} style={{ backgroundColor: primaryContainer }} />
        <TextInput mode="outlined" label="Preferred time" value={input.preferredTime ?? ''} onChangeText={preferredTime => setInput({ ...input, preferredTime })} style={{ backgroundColor: primaryContainer }} />
        <VersionFields label="Full" title={input.fullTitle} minutes={input.fullTargetMinutes} onTitle={fullTitle => setInput({ ...input, fullTitle })} onMinutes={fullTargetMinutes => setInput({ ...input, fullTargetMinutes })} />
        <VersionFields label="Minimum" title={input.minimumTitle} minutes={input.minimumTargetMinutes} onTitle={minimumTitle => setInput({ ...input, minimumTitle })} onMinutes={minimumTargetMinutes => setInput({ ...input, minimumTargetMinutes })} />
        <VersionFields label="Restart" title={input.restartTitle} minutes={input.restartTargetMinutes} onTitle={restartTitle => setInput({ ...input, restartTitle })} onMinutes={restartTargetMinutes => setInput({ ...input, restartTargetMinutes })} />
        <Pressable disabled={busy || !input.lifeAreaId || !input.name.trim() || !input.fullTitle.trim() || !input.minimumTitle.trim() || !input.restartTitle.trim()} onPress={() => void create()} className="items-center rounded-lg bg-accent dark:bg-accent-dark py-3 disabled:opacity-50"><Text className="font-semibold text-accent-foreground dark:text-accent-dark-foreground">Create habit</Text></Pressable>
      </View>

      <View className="mt-5 gap-3">
        {habits.map(habit => (
          <View key={habit.id} className="rounded-2xl border border-card-border dark:border-card-border-dark bg-card dark:bg-card-dark p-4">
            <Text className="text-lg font-semibold text-foreground dark:text-foreground-dark">{habit.name}</Text>
            <Text className="text-xs text-muted-foreground dark:text-muted-dark-foreground">{areas.find(area => area.id === habit.lifeAreaId)?.name ?? 'Life area'} · {habit.preferredTime?.slice(0, 5) ?? 'Any time'}</Text>
            {habit.versions.map(version => <Text key={version.id} className="mt-2 text-sm text-foreground dark:text-foreground-dark">{['', 'Full', 'Minimum', 'Restart'][version.mode]} · {version.title} · {version.targetMinutes} min</Text>)}
            <Pressable onPress={() => void archiveHabit(habit.id).then(load)} className="mt-3 self-start rounded-lg border border-border dark:border-border-dark px-3 py-2"><Text className="text-foreground dark:text-foreground-dark">Archive</Text></Pressable>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function VersionFields({ label, title, minutes, onTitle, onMinutes }: { label: string; title: string; minutes: number; onTitle: (value: string) => void; onMinutes: (value: number) => void }) {
  const { primaryContainer } = useThemeColors();
  return <View className="flex-row gap-2"><TextInput mode="outlined" label={`${label} action`} value={title} onChangeText={onTitle} style={{ flex: 1, backgroundColor: primaryContainer }} /><TextInput mode="outlined" label="Min" value={String(minutes)} keyboardType="number-pad" onChangeText={value => onMinutes(Number(value))} style={{ width: 82, backgroundColor: primaryContainer }} /></View>;
}
