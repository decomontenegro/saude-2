import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Card, Button, EmptyState } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { trpc } from '../../lib/trpc';
import { useNavigation } from '@react-navigation/native';
import type { ProfileStackParamList } from '../../navigation/ProfileStack';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type NavigationProp = NativeStackNavigationProp<ProfileStackParamList>;

const PERMISSION_LABELS = {
  view: 'Apenas visualizar',
  edit: 'Visualizar e editar',
  notify: 'Visualizar, editar e receber alertas',
};

export function ManageCaregiversScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [email, setEmail] = useState('');
  const [selectedPermission, setSelectedPermission] = useState<'view' | 'edit' | 'notify'>('view');
  const [isInviting, setIsInviting] = useState(false);

  const utils = trpc.useUtils();
  const { data: caregivers, isLoading } = trpc.caregiver.listCaregivers.useQuery();
  const createInviteMutation = trpc.caregiver.createInvite.useMutation({
    onSuccess: () => {
      Alert.alert('Sucesso', 'Convite enviado com sucesso!');
      setEmail('');
      setIsInviting(false);
      utils.caregiver.listCaregivers.invalidate();
    },
    onError: (error) => {
      Alert.alert('Erro', error.message);
      setIsInviting(false);
    },
  });

  const removeMutation = trpc.caregiver.removeCaregiver.useMutation({
    onSuccess: () => {
      Alert.alert('Sucesso', 'Cuidador removido com sucesso');
      utils.caregiver.listCaregivers.invalidate();
    },
    onError: (error) => {
      Alert.alert('Erro', error.message);
    },
  });

  const updatePermissionsMutation = trpc.caregiver.updatePermissions.useMutation({
    onSuccess: () => {
      Alert.alert('Sucesso', 'Permissões atualizadas com sucesso');
      utils.caregiver.listCaregivers.invalidate();
    },
    onError: (error) => {
      Alert.alert('Erro', error.message);
    },
  });

  const handleInvite = () => {
    if (!email.trim()) {
      Alert.alert('Erro', 'Por favor, informe o email do cuidador');
      return;
    }

    setIsInviting(true);
    createInviteMutation.mutate({
      caregiverEmail: email.trim(),
      permissionLevel: selectedPermission,
    });
  };

  const handleRemove = (caregiverId: string, caregiverName: string) => {
    Alert.alert(
      'Remover Cuidador',
      `Tem certeza que deseja remover ${caregiverName} como cuidador?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => removeMutation.mutate({ caregiverId }),
        },
      ]
    );
  };

  const handleUpdatePermissions = (caregiverId: string, newLevel: 'view' | 'edit' | 'notify') => {
    updatePermissionsMutation.mutate({
      caregiverId,
      permissionLevel: newLevel,
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Invite Section */}
        <Card style={styles.inviteCard}>
          <Text style={styles.sectionTitle}>Convidar Cuidador</Text>
          <Text style={styles.sectionDescription}>
            Adicione um cuidador para acompanhar seus medicamentos. Ele precisará ter uma conta no
            app.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Email do cuidador"
            placeholderTextColor={theme.colors.textLight}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!isInviting}
          />

          <Text style={styles.permissionLabel}>Permissões:</Text>
          <View style={styles.permissionButtons}>
            {(['view', 'edit', 'notify'] as const).map((level) => (
              <TouchableOpacity
                key={level}
                style={[
                  styles.permissionButton,
                  selectedPermission === level && styles.permissionButtonActive,
                ]}
                onPress={() => setSelectedPermission(level)}
              >
                <Text
                  style={[
                    styles.permissionButtonText,
                    selectedPermission === level && styles.permissionButtonTextActive,
                  ]}
                >
                  {PERMISSION_LABELS[level]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Button
            onPress={handleInvite}
            disabled={isInviting}
            style={styles.inviteButton}
          >
            {isInviting ? 'Enviando...' : 'Enviar Convite'}
          </Button>
        </Card>

        {/* Caregivers List */}
        <Card style={styles.listCard}>
          <Text style={styles.sectionTitle}>Meus Cuidadores</Text>
          {!caregivers || caregivers.length === 0 ? (
            <EmptyState
              emoji="👥"
              title="Nenhum cuidador ainda"
              description="Convide alguém para acompanhar seus medicamentos"
            />
          ) : (
            caregivers.map((caregiver, index) => (
              <View key={caregiver.id}>
                {index > 0 && <View style={styles.divider} />}
                <View style={styles.caregiverItem}>
                  <View style={styles.caregiverInfo}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {caregiver.caregiver.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.caregiverDetails}>
                      <Text style={styles.caregiverName}>{caregiver.caregiver.name}</Text>
                      <Text style={styles.caregiverEmail}>{caregiver.caregiver.email}</Text>
                      <Text style={styles.caregiverStatus}>
                        {caregiver.accepted ? (
                          <Text style={styles.statusAccepted}>✓ Aceito</Text>
                        ) : (
                          <Text style={styles.statusPending}>⏳ Aguardando aceite</Text>
                        )}
                      </Text>
                    </View>
                  </View>

                  {caregiver.accepted && (
                    <View style={styles.permissionSection}>
                      <Text style={styles.currentPermissionLabel}>
                        Permissão atual: {PERMISSION_LABELS[caregiver.permissionLevel as keyof typeof PERMISSION_LABELS]}
                      </Text>
                      <View style={styles.permissionActions}>
                        {(['view', 'edit', 'notify'] as const).map((level) => (
                          <TouchableOpacity
                            key={level}
                            style={[
                              styles.permissionActionButton,
                              caregiver.permissionLevel === level &&
                                styles.permissionActionButtonActive,
                            ]}
                            onPress={() => handleUpdatePermissions(caregiver.caregiverId, level)}
                          >
                            <Text
                              style={[
                                styles.permissionActionText,
                                caregiver.permissionLevel === level &&
                                  styles.permissionActionTextActive,
                              ]}
                            >
                              {level === 'view' ? 'Ver' : level === 'edit' ? 'Editar' : 'Alertas'}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  )}

                  {caregiver.accepted && (
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() =>
                        handleRemove(caregiver.caregiverId, caregiver.caregiver.name)
                      }
                    >
                      <Text style={styles.removeButtonText}>Remover</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))
          )}
        </Card>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inviteCard: {
    marginBottom: theme.spacing.lg,
  },
  listCard: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  sectionDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
    lineHeight: 20,
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderRadius: 8,
    padding: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  permissionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  permissionButtons: {
    marginBottom: theme.spacing.md,
  },
  permissionButton: {
    padding: theme.spacing.sm,
    borderRadius: 8,
    backgroundColor: theme.colors.surface,
    marginBottom: theme.spacing.xs,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  permissionButtonActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  permissionButtonText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  permissionButtonTextActive: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  inviteButton: {
    marginTop: theme.spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.md,
  },
  caregiverItem: {
    paddingVertical: theme.spacing.sm,
  },
  caregiverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.textInverted,
  },
  caregiverDetails: {
    flex: 1,
  },
  caregiverName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 2,
  },
  caregiverEmail: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  caregiverStatus: {
    fontSize: 12,
  },
  statusAccepted: {
    color: theme.colors.success,
    fontWeight: '600',
  },
  statusPending: {
    color: theme.colors.warning,
    fontWeight: '600',
  },
  permissionSection: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  currentPermissionLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  permissionActions: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  permissionActionButton: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: 6,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  permissionActionButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  permissionActionText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  permissionActionTextActive: {
    color: theme.colors.textInverted,
    fontWeight: '600',
  },
  removeButton: {
    marginTop: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    alignItems: 'center',
  },
  removeButtonText: {
    fontSize: 14,
    color: theme.colors.error,
    fontWeight: '600',
  },
});


