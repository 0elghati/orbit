import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useThemeColors } from '../hooks';
import { LifeAreasScreen } from '../screens';

const Stack = createNativeStackNavigator();

export default function LifeAreasStackNavigator() {
  const { headerBg, headerText } = useThemeColors();
  return (
    <Stack.Navigator id="LifeAreasStack">
      <Stack.Screen name="LifeAreas" component={LifeAreasScreen} options={{ title: 'Life areas', headerStyle: { backgroundColor: headerBg }, headerTintColor: headerText, headerShadowVisible: false }} />
    </Stack.Navigator>
  );
}
