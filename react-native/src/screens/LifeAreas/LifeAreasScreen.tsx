import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { TextInput } from 'react-native-paper';
import { useSelector } from 'react-redux';

import {
  archiveLifeArea,
  createLifeArea,
  getLifeAreas,
  restoreLifeArea,
  updateLifeArea,
  type LifeAreaDto,
  type LifeAreaInput,
} from '../../api/LifeAreaAPI';
import { appConfigSelector } from '../../store/selectors/AppSelectors';
import { useThemeColors } from '../../hooks';

export default function LifeAreasScreen() {
  const currentUser = useSelector(appConfigSelector)?.currentUser;
  const { primaryContainer } = useThemeColors();
  const [areas, setAreas] = useState<LifeAreaDto[]>([]);
  const [name, setName] = useState('');
  const [importance, setImportance] = useState('3');
  const [includeArchived, setIncludeArchived] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!currentUser?.isAuthenticated) return;
    setAreas(await getLifeAreas(includeArchived));
  }, [currentUser?.isAuthenticated, includeArchived]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!currentUser?.isAuthenticated) {
    return (
      <View className="flex-1 items-center justify-center bg-background dark:bg-background-dark px-6">
        <Text className="text-center text-muted-foreground dark:text-muted-dark-foreground">
          Sign in from the Account tab to manage your life areas.
        </Text>
      </View>
    );
  }

  const add = async () => {
    if (!name.trim()) return;
    setBusy(true);
    try {
      await createLifeArea({ name, importance: Number(importance), displayOrder: areas.length });
      setName('');
      await load();
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-background dark:bg-background-dark" contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Text className="text-2xl font-bold text-foreground dark:text-foreground-dark">Life areas</Text>
      <Text className="mt-1 text-sm text-muted-foreground dark:text-muted-dark-foreground">
        The parts of life you want Orbit to keep in balance.
      </Text>

      <View className="mt-5 gap-3 rounded-2xl border border-card-border dark:border-card-border-dark bg-card dark:bg-card-dark p-4">
        <TextInput mode="outlined" label="Name" value={name} maxLength={80} onChangeText={setName} style={{ backgroundColor: primaryContainer }} />
        <TextInput mode="outlined" label="Importance (1–5)" value={importance} keyboardType="number-pad" onChangeText={setImportance} style={{ backgroundColor: primaryContainer }} />
        <Pressable disabled={busy || !name.trim()} onPress={() => void add()} className="items-center rounded-lg bg-accent dark:bg-accent-dark py-3 disabled:opacity-50">
          <Text className="font-semibold text-accent-foreground dark:text-accent-dark-foreground">Add area</Text>
        </Pressable>
      </View>

      <View className="mt-5 flex-row items-center justify-between">
        <Text className="font-semibold text-foreground dark:text-foreground-dark">Show archived</Text>
        <Switch value={includeArchived} onValueChange={setIncludeArchived} />
      </View>

      <View className="mt-3 gap-3">
        {areas.map(area => <LifeAreaCard key={area.id} area={area} onChanged={load} />)}
        {areas.length === 0 ? (
          <Text className="py-8 text-center text-muted-foreground dark:text-muted-dark-foreground">No life areas yet.</Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

function LifeAreaCard({ area, onChanged }: { area: LifeAreaDto; onChanged: () => Promise<void> }) {
  const { primaryContainer } = useThemeColors();
  const [draft, setDraft] = useState<LifeAreaInput>({ name: area.name, displayOrder: area.displayOrder, importance: area.importance });
  const [busy, setBusy] = useState(false);

  const run = async (operation: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await operation();
      await onChanged();
    } finally {
      setBusy(false);
    }
  };

  return (
    <View className={`gap-3 rounded-2xl border border-card-border dark:border-card-border-dark bg-card dark:bg-card-dark p-4 ${area.isArchived ? 'opacity-60' : ''}`}>
      <TextInput mode="outlined" label="Name" value={draft.name} onChangeText={value => setDraft({ ...draft, name: value })} style={{ backgroundColor: primaryContainer }} />
      <View className="flex-row gap-3">
        <TextInput mode="outlined" label="Order" value={String(draft.displayOrder)} keyboardType="number-pad" onChangeText={value => setDraft({ ...draft, displayOrder: Number(value) })} style={{ flex: 1, backgroundColor: primaryContainer }} />
        <TextInput mode="outlined" label="Importance" value={String(draft.importance)} keyboardType="number-pad" onChangeText={value => setDraft({ ...draft, importance: Number(value) })} style={{ flex: 1, backgroundColor: primaryContainer }} />
      </View>
      <View className="flex-row gap-3">
        <Pressable disabled={busy} onPress={() => void run(() => updateLifeArea(area.id, draft))} className="flex-1 items-center rounded-lg border border-border dark:border-border-dark py-3 disabled:opacity-50">
          <Text className="font-semibold text-foreground dark:text-foreground-dark">Save</Text>
        </Pressable>
        <Pressable disabled={busy} onPress={() => void run(() => area.isArchived ? restoreLifeArea(area.id) : archiveLifeArea(area.id))} className="flex-1 items-center rounded-lg border border-border dark:border-border-dark py-3 disabled:opacity-50">
          <Text className="font-semibold text-foreground dark:text-foreground-dark">{area.isArchived ? 'Restore' : 'Archive'}</Text>
        </Pressable>
      </View>
    </View>
  );
}
