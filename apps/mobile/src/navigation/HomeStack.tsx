import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PlannerScreen } from '../screens/home/PlannerScreen';
import { DifficultDayScreen } from '../screens/home/DifficultDayScreen';
import { AddMedicationScreen } from '../screens/medication/AddMedicationScreen';
import { OCRCameraScreen } from '../screens/medication/OCRCameraScreen';
import { OCRReviewScreen } from '../screens/medication/OCRReviewScreen';
import { ChatAssistantScreen } from '../screens/medication/ChatAssistantScreen';
import { AIAssistantScreen } from '../screens/assistant/AIAssistantScreen';
import { InsightsScreen } from '../screens/insights/InsightsScreen';
import { AchievementsScreen } from '../screens/achievements/AchievementsScreen';
import { MedicationDetailScreen } from '../screens/medication/MedicationDetailScreen';
import { HeaderWithOCR } from '../components/navigation/HeaderWithOCR';

export type HomeStackParamList = {
  Planner: undefined;
  DifficultDay: undefined;
  AddMedication: undefined;
  OCRCamera: undefined;
  OCRReview: { imageUri: string };
  ChatAssistant: undefined;
  AIAssistant: undefined;
  Insights: undefined;
  Achievements: undefined;
  MedicationDetail: { medicationId: string };
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStack() {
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
        name="Planner"
        component={PlannerScreen}
        options={{
          title: 'Meus Medicamentos',
          headerRight: () => <HeaderWithOCR />,
        }}
      />
      <Stack.Screen
        name="DifficultDay"
        component={DifficultDayScreen}
        options={{
          title: 'Dia Difícil',
          presentation: 'modal',
          headerRight: () => <HeaderWithOCR />,
        }}
      />
      <Stack.Screen
        name="AddMedication"
        component={AddMedicationScreen}
        options={{
          title: 'Adicionar Medicamento',
          headerRight: () => <HeaderWithOCR />,
        }}
      />
      <Stack.Screen
        name="OCRCamera"
        component={OCRCameraScreen}
        options={{ title: 'Escanear Receita' }}
      />
      <Stack.Screen
        name="OCRReview"
        component={OCRReviewScreen}
        options={{ title: 'Revisar Medicamentos' }}
      />
      <Stack.Screen
        name="ChatAssistant"
        component={ChatAssistantScreen}
        options={{
          title: 'Assistente',
          headerRight: () => <HeaderWithOCR />,
        }}
      />
      <Stack.Screen
        name="AIAssistant"
        component={AIAssistantScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Insights"
        component={InsightsScreen}
        options={{
          title: 'Insights',
          headerRight: () => <HeaderWithOCR />,
        }}
      />
      <Stack.Screen
        name="Achievements"
        component={AchievementsScreen}
        options={{
          title: 'Conquistas',
          headerRight: () => <HeaderWithOCR />,
        }}
      />
      <Stack.Screen
        name="MedicationDetail"
        component={MedicationDetailScreen}
        options={{
          title: 'Detalhes do Medicamento',
          headerRight: () => <HeaderWithOCR />,
        }}
      />
    </Stack.Navigator>
  );
}

