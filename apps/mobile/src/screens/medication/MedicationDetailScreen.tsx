import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { HomeStackParamList } from '../../navigation/HomeStack';
import { Card, Input, Button } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { trpc } from '../../lib/trpc';
import { Icon } from '../../components/Icon';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;
type MedicationDetailRouteProp = RouteProp<HomeStackParamList, 'MedicationDetail'>;

const periods = [
  { value: 'morning', label: 'Manhã', emoji: '☀️' },
  { value: 'afternoon', label: 'Tarde', emoji: '🌤️' },
  { value: 'evening', label: 'Noite', emoji: '🌙' },
  { value: 'night', label: 'Madrugada', emoji: '🌜' },
];

const administrationRoutes = [
  'Oral',
  'Tópico',
  'Injetável',
  'Nasal',
  'Oftálmico',
  'Otológico',
  'Retal',
  'Vaginal',
];

const frequencyTypes = [
  { value: 'daily', label: 'Diário' },
  { value: 'specific_days', label: 'Dias específicos' },
  { value: 'interval_hours', label: 'Intervalo de horas' },
  { value: 'as_needed', label: 'Conforme necessário' },
];

const durationTypes = [
  { value: 'continuous', label: 'Contínuo' },
  { value: 'days', label: 'Por dias' },
  { value: 'until_date', label: 'Até data' },
];

export function MedicationDetailScreen() {
  const route = useRoute<MedicationDetailRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { medicationId } = route.params;

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>(null);

  const { data: medication, isLoading, refetch } = trpc.medication.getById.useQuery(
    {
      id: medicationId,
    },
    {
      enabled: !!medicationId, // Only run query if medicationId exists
      retry: false,
    }
  );

  // Initialize formData when medication data is loaded
  useEffect(() => {
    if (medication && !isEditing && !formData) {
      setFormData({
        name: medication.name || '',
        dosage: medication.dosage || '',
        administrationRoute: medication.administrationRoute || 'Oral',
        timesOfDay: (medication.timesOfDay as any) || [],
        frequencyType: medication.frequencyType || 'daily',
        frequencyValue: (medication.frequencyValue as any) || {},
        durationType: medication.durationType || 'continuous',
        durationValue: medication.durationValue || undefined,
        durationEndDate: medication.durationEndDate ? new Date(medication.durationEndDate) : undefined,
        specialInstructions: medication.specialInstructions || '',
        functionDescription: medication.functionDescription || '',
        stockQuantity: medication.stockQuantity || undefined,
        stockAlertThreshold: medication.stockAlertThreshold || undefined,
        expirationDate: medication.expirationDate ? new Date(medication.expirationDate) : undefined,
      });
    }
  }, [medication, isEditing, formData]);

  const updateMutation = trpc.medication.update.useMutation({
    onSuccess: () => {
      Alert.alert('Sucesso!', 'Medicamento atualizado com sucesso', [
        { text: 'OK', onPress: () => setIsEditing(false) },
      ]);
      refetch();
    },
    onError: (error) => {
      Alert.alert('Erro', error.message || 'Não foi possível atualizar o medicamento');
    },
  });

  const deleteMutation = trpc.medication.delete.useMutation({
    onSuccess: () => {
      Alert.alert('Sucesso!', 'Medicamento desativado com sucesso', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error) => {
      Alert.alert('Erro', error.message || 'Não foi possível desativar o medicamento');
    },
  });

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    if (medication) {
      setFormData({
        name: medication.name || '',
        dosage: medication.dosage || '',
        administrationRoute: medication.administrationRoute || 'Oral',
        timesOfDay: (medication.timesOfDay as any) || [],
        frequencyType: medication.frequencyType || 'daily',
        frequencyValue: (medication.frequencyValue as any) || {},
        durationType: medication.durationType || 'continuous',
        durationValue: medication.durationValue || undefined,
        durationEndDate: medication.durationEndDate ? new Date(medication.durationEndDate) : undefined,
        specialInstructions: medication.specialInstructions || '',
        functionDescription: medication.functionDescription || '',
        stockQuantity: medication.stockQuantity || undefined,
        stockAlertThreshold: medication.stockAlertThreshold || undefined,
        expirationDate: medication.expirationDate ? new Date(medication.expirationDate) : undefined,
      });
    }
    setIsEditing(false);
  };

  const handleSave = () => {
    if (!formData.name || !formData.dosage) {
      Alert.alert('Atenção', 'Preencha nome e dosagem');
      return;
    }

    if (formData.timesOfDay.length === 0) {
      Alert.alert('Atenção', 'Adicione pelo menos um horário');
      return;
    }

    updateMutation.mutate({
      id: medicationId,
      data: formData,
    });
  };

  const handleDelete = () => {
    Alert.alert(
      'Desativar Medicamento',
      'Tem certeza que deseja desativar este medicamento? Ele não aparecerá mais na sua lista, mas os dados serão mantidos.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Desativar',
          style: 'destructive',
          onPress: () => deleteMutation.mutate({ id: medicationId }),
        },
      ]
    );
  };

  const handleAddTime = (period: typeof periods[0], hour: number) => {
    const time = `${hour.toString().padStart(2, '0')}:00`;
    const existingIndex = formData.timesOfDay.findIndex(
      (t: any) => t.time === time && t.period === period.value
    );

    if (existingIndex >= 0) {
      setFormData({
        ...formData,
        timesOfDay: formData.timesOfDay.filter((_: any, i: number) => i !== existingIndex),
      });
    } else {
      setFormData({
        ...formData,
        timesOfDay: [...formData.timesOfDay, { time, period: period.value }],
      });
    }
  };

  const handleRemoveTime = (index: number) => {
    setFormData({
      ...formData,
      timesOfDay: formData.timesOfDay.filter((_: any, i: number) => i !== index),
    });
  };

  // Handle missing medicationId
  if (!medicationId) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>ID do medicamento não encontrado</Text>
          <Button
            title="Voltar"
            onPress={() => navigation.goBack()}
            variant="primary"
            style={{ marginTop: 16 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading || !medication || !formData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Carregando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const timesOfDay = formData.timesOfDay || [];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Header Actions */}
        {!isEditing ? (
          <View style={styles.headerActions}>
            <Button
              title="Editar"
              onPress={handleEdit}
              variant="primary"
              icon={<Icon name="pencil" size={16} color="#FFF" />}
            />
            <Button
              title="Desativar"
              onPress={handleDelete}
              variant="outline"
              style={styles.deleteButton}
            />
          </View>
        ) : (
          <View style={styles.headerActions}>
            <Button
              title="Cancelar"
              onPress={handleCancel}
              variant="outline"
            />
            <Button
              title="Salvar"
              onPress={handleSave}
              variant="primary"
              loading={updateMutation.isLoading}
            />
          </View>
        )}

        {/* Informações Básicas */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Informações Básicas</Text>
          {isEditing ? (
            <>
              <Input
                label="Nome do medicamento"
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                fullWidth
              />
              <Input
                label="Dosagem"
                value={formData.dosage}
                onChangeText={(text) => setFormData({ ...formData, dosage: text })}
                fullWidth
              />
              <View style={styles.selectContainer}>
                <Text style={styles.label}>Via de administração</Text>
                <View style={styles.selectGrid}>
                  {administrationRoutes.map((route) => (
                    <TouchableOpacity
                      key={route}
                      style={[
                        styles.selectOption,
                        formData.administrationRoute === route && styles.selectOptionActive,
                      ]}
                      onPress={() => setFormData({ ...formData, administrationRoute: route })}
                    >
                      <Text
                        style={[
                          styles.selectOptionText,
                          formData.administrationRoute === route && styles.selectOptionTextActive,
                        ]}
                      >
                        {route}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </>
          ) : (
            <>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Nome:</Text>
                <Text style={styles.infoValue}>{medication.name}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Dosagem:</Text>
                <Text style={styles.infoValue}>{medication.dosage}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Via:</Text>
                <Text style={styles.infoValue}>{medication.administrationRoute}</Text>
              </View>
            </>
          )}
        </Card>

        {/* Horários */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Horários</Text>
          {isEditing ? (
            <>
              {periods.map((period) => (
                <View key={period.value} style={styles.periodContainer}>
                  <Text style={styles.periodTitle}>
                    {period.emoji} {period.label}
                  </Text>
                  <View style={styles.timeGrid}>
                    {Array.from({ length: 24 }, (_, i) => {
                      const hour = i;
                      const time = `${hour.toString().padStart(2, '0')}:00`;
                      const isSelected = timesOfDay.some(
                        (t: any) => t.time === time && t.period === period.value
                      );
                      return (
                        <TouchableOpacity
                          key={hour}
                          style={[
                            styles.timeButton,
                            isSelected && styles.timeButtonActive,
                          ]}
                          onPress={() => handleAddTime(period, hour)}
                        >
                          <Text
                            style={[
                              styles.timeButtonText,
                              isSelected && styles.timeButtonTextActive,
                            ]}
                          >
                            {time}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              ))}
              {timesOfDay.length > 0 && (
                <View style={styles.selectedTimes}>
                  <Text style={styles.selectedTimesTitle}>Horários selecionados:</Text>
                  {timesOfDay.map((timeSlot: any, index: number) => (
                    <View key={index} style={styles.selectedTimeItem}>
                      <Text style={styles.selectedTimeText}>
                        {timeSlot.time} ({periods.find((p) => p.value === timeSlot.period)?.label})
                      </Text>
                      <TouchableOpacity onPress={() => handleRemoveTime(index)}>
                        <Icon name="x" size={16} color={theme.colors.error} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </>
          ) : (
            <>
              {timesOfDay.length > 0 ? (
                timesOfDay.map((timeSlot: any, index: number) => (
                  <View key={index} style={styles.infoRow}>
                    <Text style={styles.infoLabel}>
                      {periods.find((p) => p.value === timeSlot.period)?.emoji}{' '}
                      {periods.find((p) => p.value === timeSlot.period)?.label}:
                    </Text>
                    <Text style={styles.infoValue}>{timeSlot.time}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyText}>Nenhum horário configurado</Text>
              )}
            </>
          )}
        </Card>

        {/* Frequência */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Frequência</Text>
          {isEditing ? (
            <>
              <View style={styles.selectContainer}>
                <Text style={styles.label}>Tipo de frequência</Text>
                <View style={styles.selectGrid}>
                  {frequencyTypes.map((type) => (
                    <TouchableOpacity
                      key={type.value}
                      style={[
                        styles.selectOption,
                        formData.frequencyType === type.value && styles.selectOptionActive,
                      ]}
                      onPress={() => setFormData({ ...formData, frequencyType: type.value })}
                    >
                      <Text
                        style={[
                          styles.selectOptionText,
                          formData.frequencyType === type.value && styles.selectOptionTextActive,
                        ]}
                      >
                        {type.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </>
          ) : (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Tipo:</Text>
              <Text style={styles.infoValue}>
                {frequencyTypes.find((t) => t.value === medication.frequencyType)?.label ||
                  medication.frequencyType}
              </Text>
            </View>
          )}
        </Card>

        {/* Duração */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Duração</Text>
          {isEditing ? (
            <>
              <View style={styles.selectContainer}>
                <Text style={styles.label}>Tipo de duração</Text>
                <View style={styles.selectGrid}>
                  {durationTypes.map((type) => (
                    <TouchableOpacity
                      key={type.value}
                      style={[
                        styles.selectOption,
                        formData.durationType === type.value && styles.selectOptionActive,
                      ]}
                      onPress={() => setFormData({ ...formData, durationType: type.value })}
                    >
                      <Text
                        style={[
                          styles.selectOptionText,
                          formData.durationType === type.value && styles.selectOptionTextActive,
                        ]}
                      >
                        {type.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              {formData.durationType === 'days' && (
                <Input
                  label="Número de dias"
                  value={formData.durationValue?.toString() || ''}
                  onChangeText={(text) =>
                    setFormData({ ...formData, durationValue: parseInt(text) || undefined })
                  }
                  keyboardType="numeric"
                  fullWidth
                />
              )}
            </>
          ) : (
            <>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Tipo:</Text>
                <Text style={styles.infoValue}>
                  {durationTypes.find((t) => t.value === medication.durationType)?.label ||
                    medication.durationType}
                </Text>
              </View>
              {medication.durationValue && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Valor:</Text>
                  <Text style={styles.infoValue}>{medication.durationValue} dias</Text>
                </View>
              )}
            </>
          )}
        </Card>

        {/* Instruções Especiais */}
        {(medication.specialInstructions || isEditing) && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Instruções Especiais</Text>
            {isEditing ? (
              <Input
                label="Instruções"
                value={formData.specialInstructions}
                onChangeText={(text) => setFormData({ ...formData, specialInstructions: text })}
                multiline
                numberOfLines={4}
                fullWidth
              />
            ) : (
              <Text style={styles.infoValue}>
                {medication.specialInstructions || 'Nenhuma instrução especial'}
              </Text>
            )}
          </Card>
        )}

        {/* Descrição da Função */}
        {(medication.functionDescription || isEditing) && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Para que serve</Text>
            {isEditing ? (
              <Input
                label="Descrição"
                value={formData.functionDescription}
                onChangeText={(text) => setFormData({ ...formData, functionDescription: text })}
                multiline
                numberOfLines={4}
                fullWidth
              />
            ) : (
              <Text style={styles.infoValue}>
                {medication.functionDescription || 'Não informado'}
              </Text>
            )}
          </Card>
        )}

        {/* Estoque */}
        {(medication.stockQuantity !== null || isEditing) && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Estoque</Text>
            {isEditing ? (
              <>
                <Input
                  label="Quantidade em estoque"
                  value={formData.stockQuantity?.toString() || ''}
                  onChangeText={(text) =>
                    setFormData({ ...formData, stockQuantity: parseInt(text) || undefined })
                  }
                  keyboardType="numeric"
                  fullWidth
                />
                <Input
                  label="Alerta quando chegar a"
                  value={formData.stockAlertThreshold?.toString() || ''}
                  onChangeText={(text) =>
                    setFormData({
                      ...formData,
                      stockAlertThreshold: parseInt(text) || undefined,
                    })
                  }
                  keyboardType="numeric"
                  fullWidth
                />
              </>
            ) : (
              <>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Quantidade:</Text>
                  <Text style={styles.infoValue}>
                    {medication.stockQuantity !== null ? medication.stockQuantity : 'Não informado'}
                  </Text>
                </View>
                {medication.stockAlertThreshold !== null && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Alerta:</Text>
                    <Text style={styles.infoValue}>
                      Quando chegar a {medication.stockAlertThreshold}
                    </Text>
                  </View>
                )}
              </>
            )}
          </Card>
        )}

        {/* Status */}
        <Card style={styles.section}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Status:</Text>
            <View
              style={[
                styles.statusBadge,
                medication.active ? styles.statusBadgeActive : styles.statusBadgeInactive,
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  medication.active ? styles.statusBadgeTextActive : styles.statusBadgeTextInactive,
                ]}
              >
                {medication.active ? 'Ativo' : 'Inativo'}
              </Text>
            </View>
          </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  deleteButton: {
    borderColor: theme.colors.error,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginRight: 8,
    minWidth: 100,
  },
  infoValue: {
    fontSize: 14,
    color: theme.colors.text,
    flex: 1,
  },
  emptyText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 8,
  },
  selectContainer: {
    marginBottom: 16,
  },
  selectGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.backgroundLight,
  },
  selectOptionActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '20',
  },
  selectOptionText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  selectOptionTextActive: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  periodContainer: {
    marginBottom: 16,
  },
  periodTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 8,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.backgroundLight,
  },
  timeButtonActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '20',
  },
  timeButtonText: {
    fontSize: 12,
    color: theme.colors.text,
  },
  timeButtonTextActive: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  selectedTimes: {
    marginTop: 16,
    padding: 12,
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: 8,
  },
  selectedTimesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 8,
  },
  selectedTimeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  selectedTimeText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeActive: {
    backgroundColor: theme.colors.success + '20',
  },
  statusBadgeInactive: {
    backgroundColor: theme.colors.textSecondary + '20',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusBadgeTextActive: {
    color: theme.colors.success,
  },
  statusBadgeTextInactive: {
    color: theme.colors.textSecondary,
  },
});

