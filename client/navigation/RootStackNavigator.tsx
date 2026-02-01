import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MainTabNavigator from '@/navigation/MainTabNavigator';
import LocationSearchScreen from '@/screens/LocationSearchScreen';
import { useScreenOptions } from '@/hooks/useScreenOptions';

export type RootStackParamList = {
  Main: undefined;
  LocationSearch: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="LocationSearch"
        component={LocationSearchScreen}
        options={{
          presentation: 'modal',
          headerTitle: 'Select Location',
        }}
      />
    </Stack.Navigator>
  );
}
