import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { Button, Input } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { useAuth } from '../../contexts/AuthContext';

interface SignUpScreenProps {
  onBackToWelcome: () => void;
  onSignInInstead: () => void;
}

// Check if running in development mode
const isDevelopmentMode = () => {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  return !url || !key || url.includes('placeholder') || key.includes('placeholder');
};

export const SignUpScreen: React.FC<SignUpScreenProps> = ({
  onBackToWelcome,
  onSignInInstead,
}) => {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const devMode = isDevelopmentMode();

  const handleSignUp = async () => {
    if (!name || !email || !password) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Erro', 'A senha deve ter pelo menos 6 caracteres');
      return;
    }

    setLoading(true);
    try {
      await signUp(email, password, name);
      Alert.alert(
        'Sucesso!',
        'Conta criada com sucesso. Você já pode começar a usar o app.',
        [{ text: 'OK' }]
      );
    } catch (error: any) {
      Alert.alert('Erro ao criar conta', error.message || 'Tente novamente');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Back button */}
          <Button variant="ghost" onPress={onBackToWelcome}>
            ← Voltar
          </Button>

          <View style={styles.content}>
            {/* Development Mode Banner */}
            {devMode && (
              <View style={styles.devBanner}>
                <Text style={styles.devBannerEmoji}>🔧</Text>
                <Text style={styles.devBannerText}>
                  Modo de Desenvolvimento{'\n'}
                  <Text style={styles.devBannerSubtext}>
                    Sem conexão ao backend - dados apenas locais
                  </Text>
                </Text>
              </View>
            )}

            {/* Header */}
            <Text style={styles.emoji}>✨</Text>
            <Text style={styles.title}>Criar sua conta</Text>
            <Text style={styles.subtitle}>Preencha os dados abaixo para começar</Text>

            {/* Form */}
            <View style={styles.form}>
              <Input
                label="Nome"
                placeholder="Seu nome completo"
                value={name}
                onChangeText={setName}
                autoComplete="name"
                fullWidth
              />

              <Input
                label="E-mail"
                placeholder="seu@email.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                fullWidth
              />

              <Input
                label="Senha"
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="password-new"
                fullWidth
                helperText="A senha deve ter pelo menos 6 caracteres"
              />

              <Button onPress={handleSignUp} loading={loading} fullWidth size="large">
                Criar conta
              </Button>
            </View>

            {/* Sign in link */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Já tem uma conta? </Text>
              <Button variant="ghost" onPress={onSignInInstead}>
                Fazer login
              </Button>
            </View>

            {/* Terms */}
            <Text style={styles.terms}>
              Ao criar uma conta, você concorda com nossos Termos de Uso e Política de Privacidade
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: theme.spacing.xl,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  devBanner: {
    backgroundColor: '#FFF4E6',
    borderWidth: 2,
    borderColor: '#FFC857',
    borderRadius: 12,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    width: '100%',
  },
  devBannerEmoji: {
    fontSize: 24,
  },
  devBannerText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#B8860B',
  },
  devBannerSubtext: {
    fontSize: 12,
    fontWeight: '400',
    color: '#D4A017',
  },
  emoji: {
    fontSize: 64,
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
  },
  form: {
    width: '100%',
    gap: theme.spacing.md,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing.xl,
  },
  footerText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  terms: {
    fontSize: 12,
    color: theme.colors.textLight,
    textAlign: 'center',
    marginTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.xl,
  },
});

