import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Button, Card, Input, theme } from '@health-med/ui';
import { Icon } from '../../components/Icon';
import { useOnboarding } from '../../contexts/OnboardingContext';
import { useInterfaceMode } from '../../contexts/InterfaceModeContext';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type WizardStep = 'profile' | 'patient' | 'interface' | 'medication';

const STEPS: { id: WizardStep; title: string; description: string }[] = [
  {
    id: 'profile',
    title: 'Quem está usando o Health Med?',
    description: 'Conte para nós se você é cuidador, paciente ou os dois. Isso personaliza toda a experiência.',
  },
  {
    id: 'patient',
    title: 'Quem você acompanha',
    description:
      'Com poucos campos registramos a pessoa principal, vínculo e janela de lembretes preferida para começar.',
  },
  {
    id: 'interface',
    title: 'Personalize a interface',
    description: 'Escolha o modo visual e o canal de lembrete que faça mais sentido para sua rotina.',
  },
  {
    id: 'medication',
    title: 'Adicione o primeiro medicamento',
    description: 'Defina como você prefere começar. Recomendamos o scanner com IA para ganhar tempo.',
  },
];

const PROFILE_OPTIONS = [
  { id: 'caregiver', title: 'Cuido de alguém', subtitle: 'Organizo horários, lembretes e histórico', icon: 'heart' },
  { id: 'patient', title: 'Cuido de mim', subtitle: 'Quero lembrar de todos os medicamentos', icon: 'user' },
  { id: 'both', title: 'Faço ambos', subtitle: 'Sou paciente e também apoio a família', icon: 'users' },
] as const;

const REMINDER_WINDOWS = [
  { id: 'manha', label: 'Manhã', hint: 'Antes das 10h' },
  { id: 'tarde', label: 'Tarde', hint: 'Entre 12h e 18h' },
  { id: 'noite', label: 'Noite', hint: 'Depois das 20h' },
  { id: 'personalizado', label: 'Personalizado', hint: 'Defino depois' },
] as const;

const REMINDER_CHANNELS = [
  { id: 'push', label: 'Notificações', description: 'Alertas no navegador' },
  { id: 'email', label: 'E-mail', description: 'Resumo diário e alertas' },
  { id: 'whatsapp', label: 'WhatsApp', description: 'Mensagens diretas (em breve)' },
] as const;

const INTERFACE_MODES = [
  {
    id: 'default',
    title: 'Modo Padrão',
    description: 'Visual completo com gráficos e histórico detalhado.',
  },
  {
    id: 'simple',
    title: 'Modo Simples',
    description: 'Textos maiores e foco no que precisa ser feito agora.',
  },
  {
    id: 'caregiver',
    title: 'Modo Cuidador',
    description: 'Gerencie múltiplos pacientes e compartilhe progresso.',
  },
] as const;

const MEDICATION_METHODS = [
  {
    id: 'ocr',
    title: 'Escanear receita (recomendado)',
    description: 'Use a câmera para extrair medicamentos via IA.',
    icon: 'camera',
  },
  {
    id: 'manual',
    title: 'Adicionar manualmente',
    description: 'Preencha um formulário rápido para um medicamento.',
    icon: 'pencil',
  },
  {
    id: 'chat',
    title: 'Conversar com IA',
    description: 'Conte para o assistente e deixe que ele organize tudo.',
    icon: 'bot',
  },
] as const;

type RootStackNavigation = NativeStackNavigationProp<Record<string, object | undefined>>;

export function OnboardingScreen() {
  const navigation = useNavigation<RootStackNavigation>();
  const { wizardState, updateWizardState, completeWizard } = useOnboarding();
  const { interfaceMode, setInterfaceMode } = useInterfaceMode();
  const [stepIndex, setStepIndex] = useState(0);
  const [profileRole, setProfileRole] = useState(wizardState.profileRole || 'caregiver');
  const [householdSize, setHouseholdSize] = useState(
    wizardState.householdSize ? String(wizardState.householdSize) : '1'
  );
  const [patientName, setPatientName] = useState(wizardState.patientName || '');
  const [patientRelation, setPatientRelation] = useState(wizardState.patientRelation || '');
  const [reminderWindow, setReminderWindow] = useState(wizardState.reminderWindow || 'manha');
  const [reminderChannel, setReminderChannel] = useState(wizardState.reminderChannel || 'push');
  const [selectedMode, setSelectedMode] = useState(wizardState.interfaceMode || interfaceMode);
  const [medicationMethod, setMedicationMethod] = useState(wizardState.medicationMethod || 'ocr');

  const currentStep = STEPS[stepIndex];

  const progress = useMemo(() => ((stepIndex + 1) / STEPS.length) * 100, [stepIndex]);

  const canGoNext = useMemo(() => {
    if (currentStep.id === 'patient') {
      return patientName.trim().length > 0;
    }
    return true;
  }, [currentStep.id, patientName]);

  const persistStep = (targetStep: WizardStep) => {
    if (targetStep === 'patient') {
      updateWizardState({
        profileRole,
        householdSize: Number(householdSize) || 1,
      });
    }
    if (targetStep === 'interface') {
      updateWizardState({
        patientName,
        patientRelation,
        reminderWindow,
      });
    }
    if (targetStep === 'medication') {
      updateWizardState({
        reminderChannel,
        interfaceMode: selectedMode,
      });
    }
  };

  const handleNext = () => {
    const nextIndex = Math.min(stepIndex + 1, STEPS.length - 1);
    persistStep(STEPS[nextIndex].id);
    if (STEPS[nextIndex].id === 'interface') {
      setInterfaceMode(selectedMode as typeof interfaceMode);
    }
    setStepIndex(nextIndex);
  };

  const handlePrevious = () => {
    const prevIndex = Math.max(stepIndex - 1, 0);
    setStepIndex(prevIndex);
  };

  const handleFinish = () => {
    updateWizardState({
      profileRole,
      householdSize: Number(householdSize) || 1,
      patientName,
      patientRelation,
      reminderWindow,
      reminderChannel,
      interfaceMode: selectedMode,
      medicationMethod,
    });
    completeWizard();

    navigation.reset({
      index: 0,
      routes: [{ name: 'MainTabs' }],
    });

    const target =
      medicationMethod === 'ocr' ? 'OCRCamera' : medicationMethod === 'chat' ? 'ChatAssistant' : 'AddMedication';

    setTimeout(() => {
      navigation.navigate('MainTabs', {
        screen: 'Home',
        params: { screen: target },
      } as never);
    }, 100);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 32 : 0}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View style={styles.progressWrapper}>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
              </View>
              <Text style={styles.progressText}>
                Etapa {stepIndex + 1} de {STEPS.length}
              </Text>
            </View>
            <Text style={styles.stepTitle}>{currentStep.title}</Text>
            <Text style={styles.stepDescription}>{currentStep.description}</Text>
          </View>

          {currentStep.id === 'profile' && (
            <View style={styles.optionsGrid}>
              {PROFILE_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.cardOption,
                    profileRole === option.id && styles.cardOptionActive,
                  ]}
                  onPress={() => setProfileRole(option.id)}
                >
                  <Icon name={option.icon} size={28} color={theme.colors.primary} />
                  <Text style={styles.cardOptionTitle}>{option.title}</Text>
                  <Text style={styles.cardOptionSubtitle}>{option.subtitle}</Text>
                </TouchableOpacity>
              ))}
              <Input
                label="Quantas pessoas você acompanha?"
                keyboardType="numeric"
                value={householdSize}
                onChangeText={setHouseholdSize}
                fullWidth
              />
            </View>
          )}

          {currentStep.id === 'patient' && (
            <View style={styles.formGroup}>
              <Input
                label="Nome do paciente (ou seu nome)"
                placeholder="Ex.: Dona Lúcia"
                value={patientName}
                onChangeText={setPatientName}
                fullWidth
              />
              <Input
                label="Vínculo"
                placeholder="Mãe, pai, paciente, eu mesmo..."
                value={patientRelation}
                onChangeText={setPatientRelation}
                fullWidth
              />
              <Text style={styles.groupLabel}>Quando os lembretes ajudam mais?</Text>
              <View style={styles.chipRow}>
                {REMINDER_WINDOWS.map((window) => (
                  <TouchableOpacity
                    key={window.id}
                    style={[
                      styles.chip,
                      reminderWindow === window.id && styles.chipActive,
                    ]}
                    onPress={() => setReminderWindow(window.id as typeof reminderWindow)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        reminderWindow === window.id && styles.chipTextActive,
                      ]}
                    >
                      {window.label}
                    </Text>
                    <Text style={styles.chipHint}>{window.hint}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {currentStep.id === 'interface' && (
            <>
              <Text style={styles.groupLabel}>Escolha o canal preferido:</Text>
              <View style={styles.cardList}>
                {REMINDER_CHANNELS.map((channel) => (
                  <TouchableOpacity
                    key={channel.id}
                    style={[
                      styles.reminderCard,
                      reminderChannel === channel.id && styles.reminderCardActive,
                    ]}
                    onPress={() => setReminderChannel(channel.id as typeof reminderChannel)}
                  >
                    <View style={styles.reminderCardHeader}>
                      <Text style={styles.reminderCardTitle}>{channel.label}</Text>
                      {channel.id === 'whatsapp' && (
                        <Text style={styles.badge}>Beta</Text>
                      )}
                    </View>
                    <Text style={styles.reminderDescription}>{channel.description}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.groupLabel}>Modo de interface:</Text>
              <View style={styles.cardList}>
                {INTERFACE_MODES.map((mode) => (
                  <TouchableOpacity
                    key={mode.id}
                    style={[
                      styles.modeCard,
                      selectedMode === mode.id && styles.modeCardActive,
                    ]}
                    onPress={() => {
                      setSelectedMode(mode.id as typeof selectedMode);
                      setInterfaceMode(mode.id as typeof interfaceMode);
                    }}
                  >
                    <View style={styles.modeHeader}>
                      <Text style={styles.modeTitle}>{mode.title}</Text>
                      {selectedMode === mode.id && (
                        <Icon name="check" size={18} color={theme.colors.primary} />
                      )}
                    </View>
                    <Text style={styles.modeDescription}>{mode.description}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {currentStep.id === 'medication' && (
            <>
              <View style={styles.cardList}>
                {MEDICATION_METHODS.map((method) => (
                  <TouchableOpacity
                    key={method.id}
                    style={[
                      styles.methodCard,
                      medicationMethod === method.id && styles.methodCardActive,
                    ]}
                    onPress={() => setMedicationMethod(method.id as typeof medicationMethod)}
                  >
                    <View style={styles.methodHeader}>
                      <Icon name={method.icon} size={20} color={theme.colors.primary} />
                      <Text style={styles.methodTitle}>{method.title}</Text>
                    </View>
                    <Text style={styles.methodDescription}>{method.description}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Card style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>Antes de continuar</Text>
                <Text style={styles.summaryText}>
                  Vamos abrir o fluxo escolhido. Assim que adicionar o primeiro medicamento
                  voltaremos ao Planner com um checklist para finalizar.
                </Text>
              </Card>
            </>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {stepIndex > 0 ? (
            <Button variant="ghost" onPress={handlePrevious}>
              Voltar
            </Button>
          ) : (
            <View />
          )}
          {currentStep.id === 'medication' ? (
            <Button onPress={handleFinish} style={styles.primaryButton}>
              Ir para o scanner
            </Button>
          ) : (
            <Button onPress={handleNext} disabled={!canGoNext} style={styles.primaryButton}>
              Continuar
            </Button>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
  },
  header: {
    gap: theme.spacing.sm,
  },
  progressWrapper: {
    gap: theme.spacing.xs,
  },
  progressTrack: {
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 999,
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 999,
  },
  progressText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
  },
  stepDescription: {
    fontSize: 15,
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
  optionsGrid: {
    gap: theme.spacing.md,
  },
  cardOption: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.backgroundLight,
    gap: theme.spacing.sm,
  },
  cardOptionActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '12',
  },
  cardOptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  cardOptionSubtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  formGroup: {
    gap: theme.spacing.md,
  },
  groupLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  chip: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    minWidth: '45%',
  },
  chipActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
  chipTextActive: {
    color: theme.colors.primary,
  },
  chipHint: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  cardList: {
    gap: theme.spacing.md,
  },
  reminderCard: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.xs,
  },
  reminderCardActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '12',
  },
  reminderCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reminderCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  reminderDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  badge: {
    backgroundColor: theme.colors.warning + '33',
    borderRadius: 999,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
  },
  modeCard: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  modeCardActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '12',
  },
  modeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  modeDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  methodCard: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  methodCardActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '12',
  },
  methodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  methodTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  methodDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  summaryCard: {
    gap: theme.spacing.sm,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  summaryText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.xl,
    gap: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  primaryButton: {
    flex: 1,
  },
});
