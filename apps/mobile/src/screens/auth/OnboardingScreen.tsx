import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { Button, Card } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { useNavigation } from '@react-navigation/native';
import type { HomeStackParamList } from '../../navigation/HomeStack';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

interface OnboardingScreenProps {
  onSelectMethod: (method: 'ocr' | 'chat' | 'manual') => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onSelectMethod }) => {
  const navigation = useNavigation<NavigationProp>();

  const handleSelectMethod = (method: 'ocr' | 'chat' | 'manual') => {
    onSelectMethod(method);
    
    // Navegar para a tela apropriada
    if (method === 'ocr') {
      navigation.navigate('OCRCamera');
    } else if (method === 'chat') {
      navigation.navigate('ChatAssistant');
    } else {
      navigation.navigate('AddMedication');
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <Text style={styles.emoji}>🎉</Text>
        <Text style={styles.title}>Vamos começar!</Text>
        <Text style={styles.subtitle}>Como você prefere adicionar seu primeiro medicamento?</Text>

        {/* Options */}
        <View style={styles.options}>
          <Card variant="elevated" padding="lg" style={styles.optionCard}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>RECOMENDADO</Text>
            </View>
            <Text style={styles.optionEmoji}>📸</Text>
            <Text style={styles.optionTitle}>Tirar foto da receita</Text>
            <Text style={styles.optionDescription}>
              Use a câmera para escanear sua receita médica. Vamos extrair os medicamentos
              automaticamente.
            </Text>
            <Button onPress={() => handleSelectMethod('ocr')} fullWidth>
              Escanear receita
            </Button>
          </Card>

          <Card variant="outlined" padding="lg" style={styles.optionCard}>
            <Text style={styles.optionEmoji}>💬</Text>
            <Text style={styles.optionTitle}>Conversar com assistente</Text>
            <Text style={styles.optionDescription}>
              Conte para nosso assistente sobre seus medicamentos em linguagem natural.
            </Text>
            <Button onPress={() => handleSelectMethod('chat')} variant="outline" fullWidth>
              Iniciar conversa
            </Button>
          </Card>

          <Card variant="outlined" padding="lg" style={styles.optionCard}>
            <Text style={styles.optionEmoji}>✍️</Text>
            <Text style={styles.optionTitle}>Escrever manualmente</Text>
            <Text style={styles.optionDescription}>
              Preencha um formulário simples com as informações do medicamento.
            </Text>
            <Button onPress={() => handleSelectMethod('manual')} variant="outline" fullWidth>
              Adicionar manualmente
            </Button>
          </Card>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.xl,
  },
  emoji: {
    fontSize: 64,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    lineHeight: 24,
  },
  options: {
    gap: theme.spacing.md,
  },
  optionCard: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: theme.spacing.md,
    right: theme.spacing.md,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.colors.textInverted,
  },
  optionEmoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  optionDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
    lineHeight: 20,
  },
});

