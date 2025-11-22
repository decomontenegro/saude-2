import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeStack } from './HomeStack';
import { HistoryStack } from './HistoryStack';
import { ProfileStack } from './ProfileStack';
import { OnboardingScreen } from '../screens/onboarding/OnboardingScreen';
import { WelcomeScreen, SignInScreen, SignUpScreen, ForgotPasswordScreen } from '../screens/auth';
import { useAuth } from '../contexts/AuthContext';
import { theme } from '@health-med/ui';
import { Icon } from '../components/Icon';
import { useOnboarding } from '../contexts/OnboardingContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: theme.colors.textLight,
          tabBarStyle: {
            backgroundColor: theme.colors.backgroundLight,
            borderTopColor: theme.colors.border,
            paddingBottom: 8,
            paddingTop: 8,
            height: 60,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeStack}
          options={{
            tabBarLabel: 'Hoje',
            tabBarIcon: ({ color }) => <Icon name="calendar" size={24} color={color} />,
          }}
        />
        <Tab.Screen
          name="History"
          component={HistoryStack}
          options={{
            tabBarLabel: 'Histórico',
            tabBarIcon: ({ color }) => <Icon name="chart" size={24} color={color} />,
          }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileStack}
          options={{
            tabBarLabel: 'Perfil',
            tabBarIcon: ({ color }) => <Icon name="user" size={24} color={color} />,
          }}
        />
      </Tab.Navigator>
  );
}

type AuthScreen = 'welcome' | 'signin' | 'signup' | 'forgot-password';

export function AppNavigator() {
  const { user, loading: authLoading, signIn } = useAuth();
  const { isWizardComplete } = useOnboarding();
  const [authScreen, setAuthScreen] = useState<AuthScreen>('welcome');

  // Show loading state while checking auth or onboarding
  if (authLoading) {
    return null; // Or a loading spinner
  }

  // Render current auth screen
  const renderAuthScreen = () => {
    switch (authScreen) {
      case 'signin':
        return (
          <SignInScreen
            onBackToWelcome={() => setAuthScreen('welcome')}
            onSignUpInstead={() => setAuthScreen('signup')}
            onForgotPassword={() => setAuthScreen('forgot-password')}
          />
        );
      case 'signup':
        return (
          <SignUpScreen
            onBackToWelcome={() => setAuthScreen('welcome')}
            onSignInInstead={() => setAuthScreen('signin')}
          />
        );
      case 'forgot-password':
        return <ForgotPasswordScreen onBack={() => setAuthScreen('signin')} />;
      default:
        return (
          <WelcomeScreen
            onGetStarted={() => setAuthScreen('signup')}
            onSignIn={() => setAuthScreen('signin')}
            onDevLogin={async () => {
              // Dev login: criar sessão mock diretamente
              await signIn('dev@test.com', 'dev123');
            }}
          />
        );
    }
  };

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          // Not authenticated - show auth screens
          <Stack.Screen name="Auth">{() => renderAuthScreen()}</Stack.Screen>
        ) : !isWizardComplete ? (
          // Authenticated but hasn't concluded onboarding wizard
          <Stack.Screen name="Onboarding">
            {(props) => <OnboardingScreen {...props} />}
          </Stack.Screen>
        ) : (
          // Authenticated and onboarded - show main app
          <Stack.Screen name="MainTabs" component={MainTabs} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

