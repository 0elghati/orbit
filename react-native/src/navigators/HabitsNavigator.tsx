import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useThemeColors } from '../hooks';
import { HabitsScreen } from '../screens';

const Stack = createNativeStackNavigator();

export default function HabitsStackNavigator() {
  const { headerBg, headerText } = useThemeColors();
  return <Stack.Navigator id="HabitsStack"><Stack.Screen name="Habits" component={HabitsScreen} options={{ title: 'Habits', headerStyle: { backgroundColor: headerBg }, headerTintColor: headerText, headerShadowVisible: false }} /></Stack.Navigator>;
}
