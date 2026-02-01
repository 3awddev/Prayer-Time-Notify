import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import QiblaScreen from '@/screens/QiblaScreen';
import { useScreenOptions } from '@/hooks/useScreenOptions';

export type QiblaStackParamList = {
  Qibla: undefined;
};

const Stack = createNativeStackNavigator<QiblaStackParamList>();

export default function QiblaStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Qibla"
        component={QiblaScreen}
        options={{
          headerTitle: 'Qibla Direction',
        }}
      />
    </Stack.Navigator>
  );
}
