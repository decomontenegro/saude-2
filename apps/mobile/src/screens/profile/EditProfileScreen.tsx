import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Alert } from 'react-native';
import { Input, Button } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { useAuth } from '../../contexts/AuthContext';
import { trpc } from '../../lib/trpc';
import { useNavigation } from '@react-navigation/native';

export function EditProfileScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [name, setName] = useState(user?.user_metadata?.name || '');

  const updateMutation = trpc.user.update.useMutation({
    onSuccess: () => {
      Alert.alert('Sucesso!', 'Perfil atualizado com sucesso', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error) => {
      Alert.alert('Erro', error.message || 'Não foi possível atualizar o perfil');
    },
  });

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Atenção', 'O nome é obrigatório');
      return;
    }

    updateMutation.mutate({ name });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Editar Perfil</Text>

        <Input
          label="Nome"
          placeholder="Seu nome completo"
          value={name}
          onChangeText={setName}
          fullWidth
        />

        <Input
          label="E-mail"
          value={user?.email || ''}
          editable={false}
          fullWidth
          helperText="O e-mail não pode ser alterado"
        />

        <Button
          onPress={handleSave}
          loading={updateMutation.isPending}
          fullWidth
          size="large"
          style={styles.saveButton}
        >
          Salvar Alterações
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
  },
  saveButton: {
    marginTop: theme.spacing.xl,
  },
});

