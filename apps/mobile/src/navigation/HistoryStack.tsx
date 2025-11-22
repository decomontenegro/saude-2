import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HistoryScreen } from '../screens/history/HistoryScreen';
import { DayDetailsScreen } from '../screens/history/DayDetailsScreen';
import { HeaderWithOCR } from '../components/navigation/HeaderWithOCR';

export type HistoryStackParamList = {
  History: undefined;
  DayDetails: { date: string };
};

const Stack = createNativeStackNavigator<HistoryStackParamList>();

export function HistoryStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#F6F9FB',
        },
        headerTintColor: '#1A1A1A',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Stack.Screen
        name="History"
        component={HistoryScreen}
        options={{
          title: 'Histórico',
          headerRight: () => <HeaderWithOCR />,
        }}
      />
      <Stack.Screen
        name="DayDetails"
        component={DayDetailsScreen}
        options={{
          title: 'Detalhes do Dia',
          headerRight: () => <HeaderWithOCR />,
        }}
      />
    </Stack.Navigator>
  );
}

