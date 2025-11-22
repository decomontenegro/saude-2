import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  FlatList,
  Keyboard,
} from 'react-native';
import { Button, Input, Card } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { trpc } from '../../lib/trpc';
import { useNavigation } from '@react-navigation/native';
import type { HomeStackParamList } from '../../navigation/HomeStack';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { searchMedications, MedicationSuggestion } from '../../data/commonMedications';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

interface MedicationForm {
  name: string;
  dosage: string;
  administrationRoute: string;
  timesOfDay: Array<{ time: string; period: string }>;
  frequencyType: 'daily' | 'specific_days' | 'interval_hours';
  frequencyValue: any;
  durationType: 'continuous' | 'days' | 'until_date';
  durationValue?: number;
  specialInstructions?: string;
}

const periods = [
  { value: 'morning', label: 'Manhã', emoji: '☀️', start: 6, end: 12 },
  { value: 'afternoon', label: 'Tarde', emoji: '🌤️', start: 12, end: 18 },
  { value: 'evening', label: 'Noite', emoji: '🌙', start: 18, end: 23 },
  { value: 'night', label: 'Madrugada', emoji: '🌜', start: 23, end: 6 },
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

export function AddMedicationScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<MedicationForm>({
    name: '',
    dosage: '',
    administrationRoute: 'Oral',
    timesOfDay: [],
    frequencyType: 'daily',
    frequencyValue: {},
    durationType: 'continuous',
  });

  // Autocomplete state
  const [suggestions, setSuggestions] = useState<MedicationSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState<MedicationSuggestion | null>(null);

  // Search medications when name changes
  useEffect(() => {
    if (form.name.length >= 2 && step === 1) {
      const results = searchMedications(form.name, 8);
      setSuggestions(results);
      setShowSuggestions(results.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [form.name, step]);

  const createMutation = trpc.medication.create.useMutation({
    onSuccess: () => {
      Alert.alert('Sucesso!', 'Medicamento adicionado com sucesso', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    },
    onError: (error) => {
      Alert.alert('Erro', error.message || 'Não foi possível adicionar o medicamento');
    },
  });

  const handleNext = () => {
    if (step === 1) {
      if (!form.name || !form.dosage) {
        Alert.alert('Atenção', 'Preencha todos os campos obrigatórios');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (form.timesOfDay.length === 0) {
        Alert.alert('Atenção', 'Adicione pelo menos um horário');
        return;
      }
      setStep(3);
    }
  };

  const handleAddTime = (period: typeof periods[0], hour: number) => {
    const time = `${hour.toString().padStart(2, '0')}:00`;
    const existingIndex = form.timesOfDay.findIndex((t) => t.time === time && t.period === period.value);

    if (existingIndex >= 0) {
      // Time already selected, remove it (toggle off)
      setForm({
        ...form,
        timesOfDay: form.timesOfDay.filter((_, i) => i !== existingIndex),
      });
    } else {
      // Time not selected, add it (toggle on)
      setForm({
        ...form,
        timesOfDay: [...form.timesOfDay, { time, period: period.value }],
      });
    }
  };

  const handleRemoveTime = (index: number) => {
    setForm({
      ...form,
      timesOfDay: form.timesOfDay.filter((_, i) => i !== index),
    });
  };

  const handleSelectSuggestion = (suggestion: MedicationSuggestion) => {
    // Fill form with suggestion data
    setForm({
      ...form,
      name: suggestion.name,
      dosage: suggestion.commonDosages[0] || '', // Pre-fill first dosage
      specialInstructions: suggestion.instructions || form.specialInstructions,
    });

    setSelectedSuggestion(suggestion);
    setShowSuggestions(false);
    Keyboard.dismiss();

    // Show info about the medication
    if (suggestion.instructions) {
      Alert.alert(
        `💊 ${suggestion.name}`,
        `${suggestion.instructions}\n\nDosagens comuns: ${suggestion.commonDosages.join(', ')}`,
        [{ text: 'OK' }]
      );
    }
  };

  const handleSave = () => {
    createMutation.mutate({
      name: form.name,
      dosage: form.dosage,
      frequencyType: form.frequencyType,
      frequencyValue: form.frequencyValue,
      timesOfDay: form.timesOfDay,
      durationType: form.durationType,
      durationValue: form.durationValue,
      administrationRoute: form.administrationRoute,
      specialInstructions: form.specialInstructions,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Progress Indicator */}
        <View style={styles.progress}>
          {[1, 2, 3].map((s) => (
            <View
              key={s}
              style={[
                styles.progressDot,
                s <= step && styles.progressDotActive,
                s < step && styles.progressDotCompleted,
              ]}
            />
          ))}
        </View>

        {/* Step 1: Basic Info */}
        {step === 1 && (
          <View>
            <Text style={styles.stepTitle}>Informações Básicas</Text>
            <Input
              label="Nome do medicamento"
              placeholder="Ex: Omeprazol, Losartana..."
              value={form.name}
              onChangeText={(text) => setForm({ ...form, name: text })}
              fullWidth
            />

            {/* Autocomplete Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <Card style={styles.suggestionsCard}>
                <Text style={styles.suggestionsTitle}>
                  Sugestões ({suggestions.length})
                </Text>
                <FlatList
                  data={suggestions}
                  keyExtractor={(item) => item.name}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.suggestionItem}
                      onPress={() => handleSelectSuggestion(item)}
                    >
                      <View style={styles.suggestionContent}>
                        <Text style={styles.suggestionName}>{item.name}</Text>
                        <Text style={styles.suggestionCategory}>{item.category}</Text>
                        <Text style={styles.suggestionDosages}>
                          {item.commonDosages.join(', ')}
                        </Text>
                      </View>
                      <Text style={styles.suggestionArrow}>→</Text>
                    </TouchableOpacity>
                  )}
                  scrollEnabled={false}
                />
              </Card>
            )}

            <Input
              label="Dosagem"
              placeholder="Ex: 40mg"
              value={form.dosage}
              onChangeText={(text) => setForm({ ...form, dosage: text })}
              fullWidth
            />

            {/* Show selected medication info */}
            {selectedSuggestion && (
              <View style={styles.selectedMedInfo}>
                <Text style={styles.selectedMedLabel}>💊 {selectedSuggestion.name}</Text>
                <Text style={styles.selectedMedInstructions}>
                  {selectedSuggestion.instructions}
                </Text>
              </View>
            )}
            <View style={styles.selectContainer}>
              <Text style={styles.label}>Via de administração</Text>
              <View style={styles.selectGrid}>
                {administrationRoutes.map((route) => (
                  <TouchableOpacity
                    key={route}
                    style={[
                      styles.selectOption,
                      form.administrationRoute === route && styles.selectOptionActive,
                    ]}
                    onPress={() => setForm({ ...form, administrationRoute: route })}
                  >
                    <Text
                      style={[
                        styles.selectOptionText,
                        form.administrationRoute === route && styles.selectOptionTextActive,
                      ]}
                    >
                      {route}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Step 2: Schedule */}
        {step === 2 && (
          <View>
            <Text style={styles.stepTitle}>Horários</Text>
            <Text style={styles.stepDescription}>
              Quando você toma este medicamento?
            </Text>

            {periods.map((period) => (
              <Card key={period.value} style={styles.periodCard}>
                <Text style={styles.periodTitle}>
                  {period.emoji} {period.label}
                </Text>
                <View style={styles.timeGrid}>
                  {Array.from({ length: period.end - period.start }, (_, i) => {
                    const hour = period.start + i;
                    const time = `${hour.toString().padStart(2, '0')}:00`;
                    const isSelected = form.timesOfDay.some(
                      (t) => t.time === time && t.period === period.value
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
                          {hour}h
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </Card>
            ))}

            {/* Selected Times */}
            {form.timesOfDay.length > 0 && (
              <Card style={styles.selectedTimesCard}>
                <Text style={styles.selectedTimesTitle}>Horários selecionados:</Text>
                <View style={styles.selectedTimesList}>
                  {form.timesOfDay.map((time, index) => (
                    <View key={index} style={styles.selectedTimeItem}>
                      <Text style={styles.selectedTimeText}>
                        {time.time} ({periods.find((p) => p.value === time.period)?.label})
                      </Text>
                      <TouchableOpacity onPress={() => handleRemoveTime(index)}>
                        <Text style={styles.removeTime}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </Card>
            )}
          </View>
        )}

        {/* Step 3: Duration */}
        {step === 3 && (
          <View>
            <Text style={styles.stepTitle}>Duração do Tratamento</Text>
            <View style={styles.durationOptions}>
              <TouchableOpacity
                style={[
                  styles.durationOption,
                  form.durationType === 'continuous' && styles.durationOptionActive,
                ]}
                onPress={() => setForm({ ...form, durationType: 'continuous' })}
              >
                <Text
                  style={[
                    styles.durationOptionText,
                    form.durationType === 'continuous' && styles.durationOptionTextActive,
                  ]}
                >
                  Contínuo
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.durationOption,
                  form.durationType === 'days' && styles.durationOptionActive,
                ]}
                onPress={() => setForm({ ...form, durationType: 'days' })}
              >
                <Text
                  style={[
                    styles.durationOptionText,
                    form.durationType === 'days' && styles.durationOptionTextActive,
                  ]}
                >
                  Por X dias
                </Text>
              </TouchableOpacity>
            </View>

            {form.durationType === 'days' && (
              <Input
                label="Quantos dias?"
                placeholder="Ex: 7"
                value={form.durationValue?.toString() || ''}
                onChangeText={(text) =>
                  setForm({ ...form, durationValue: parseInt(text) || undefined })
                }
                keyboardType="numeric"
                fullWidth
              />
            )}

            <Input
              label="Observações especiais (opcional)"
              placeholder="Ex: Tomar em jejum"
              value={form.specialInstructions || ''}
              onChangeText={(text) => setForm({ ...form, specialInstructions: text })}
              multiline
              fullWidth
            />
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          {step > 1 && (
            <Button
              variant="outline"
              onPress={() => setStep(step - 1)}
              style={styles.actionButton}
            >
              Voltar
            </Button>
          )}
          {step < 3 ? (
            <Button onPress={handleNext} style={styles.actionButton} fullWidth={step === 1}>
              Próximo
            </Button>
          ) : (
            <Button
              onPress={handleSave}
              loading={createMutation.isPending}
              style={styles.actionButton}
              fullWidth={step === 1}
            >
              Salvar Medicamento
            </Button>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.md,
  },
  progress: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xl,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.border,
  },
  progressDotActive: {
    backgroundColor: theme.colors.primary,
  },
  progressDotCompleted: {
    backgroundColor: theme.colors.success,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  stepDescription: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
  },
  selectContainer: {
    marginTop: theme.spacing.md,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  selectGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  selectOption: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  selectOptionActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  selectOptionText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  selectOptionTextActive: {
    color: theme.colors.textInverted,
    fontWeight: '600',
  },
  periodCard: {
    marginBottom: theme.spacing.md,
  },
  periodTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  timeButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  timeButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  timeButtonText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  timeButtonTextActive: {
    color: theme.colors.textInverted,
    fontWeight: '600',
  },
  selectedTimesCard: {
    marginTop: theme.spacing.md,
  },
  selectedTimesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  selectedTimesList: {
    gap: theme.spacing.xs,
  },
  selectedTimeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.sm,
  },
  selectedTimeText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  removeTime: {
    fontSize: 18,
    color: theme.colors.error,
    fontWeight: '600',
  },
  durationOptions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  durationOption: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  durationOptionActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  durationOptionText: {
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: '600',
  },
  durationOptionTextActive: {
    color: theme.colors.primary,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.xl,
  },
  actionButton: {
    flex: 1,
  },
  // Autocomplete styles
  suggestionsCard: {
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.md,
    maxHeight: 300,
  },
  suggestionsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
    textTransform: 'uppercase',
  },
  suggestionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  suggestionContent: {
    flex: 1,
  },
  suggestionName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 2,
  },
  suggestionCategory: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  suggestionDosages: {
    fontSize: 12,
    color: theme.colors.primary,
  },
  suggestionArrow: {
    fontSize: 20,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.sm,
  },
  selectedMedInfo: {
    backgroundColor: theme.colors.primaryLight,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  selectedMedLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: 4,
  },
  selectedMedInstructions: {
    fontSize: 13,
    color: theme.colors.text,
    lineHeight: 18,
  },
});

