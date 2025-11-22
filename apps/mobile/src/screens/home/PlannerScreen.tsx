import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDailySchedule, ScheduledDose } from '../../hooks/useDailySchedule';
import { useMarkDose } from '../../hooks/useMarkDose';
import { Button, Card } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigation } from '@react-navigation/native';
import type { HomeStackParamList } from '../../navigation/HomeStack';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Icon, IconName } from '../../components/Icon';
import { ConfettiCelebration } from '../../components/ConfettiCelebration';
import { useOnboarding } from '../../contexts/OnboardingContext';
import { OnboardingProgressCard } from '../../components/onboarding/OnboardingProgressCard';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

const { width } = Dimensions.get('window');

// Get time-based gradient colors
function getTimeGradient() {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
    // Morning: Yellow sunrise
    return [theme.colors.timeGradient.morning, theme.colors.timeGradient.afternoon];
  } else if (hour >= 12 && hour < 17) {
    // Afternoon: Warm orange
    return [theme.colors.timeGradient.afternoon, theme.colors.timeGradient.evening];
  } else if (hour >= 17 && hour < 21) {
    // Evening: Lavender dusk
    return [theme.colors.timeGradient.evening, theme.colors.timeGradient.night];
  } else {
    // Night: Deep blue
    return [theme.colors.timeGradient.night, theme.colors.background];
  }
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

function formatTimelineMoment(hour: number, minute: number) {
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
}

interface TimelineEventProps {
  time: string;
  title: string;
  subtitle?: string;
  status: 'pending' | 'taken' | 'skipped' | 'delayed';
  isLast?: boolean;
  onPress?: () => void;
}

function TimelineEvent({ time, title, subtitle, status, isLast, onPress }: TimelineEventProps) {
  const dotColor =
    status === 'taken'
      ? theme.colors.timeline.dotCompleted
      : status === 'skipped'
      ? theme.colors.timeline.dotMissed
      : theme.colors.timeline.dot;

  const bgColor =
    status === 'taken'
      ? theme.colors.medication.taken
      : status === 'skipped'
      ? theme.colors.medication.skipped
      : theme.colors.backgroundLight;

  return (
    <View style={styles.timelineEvent}>
      {/* Timeline Left: Time and Dot */}
      <View style={styles.timelineLeft}>
        <Text style={styles.timelineTime}>{time}</Text>
        <View style={[styles.timelineDot, { backgroundColor: dotColor }]}>
          {status === 'taken' && <Icon name="check" size={12} color="#FFFFFF" />}
          {status === 'skipped' && <Icon name="x" size={12} color="#FFFFFF" />}
        </View>
        {!isLast && <View style={styles.timelineLine} />}
      </View>

      {/* Timeline Right: Content Card */}
      <TouchableOpacity
        style={[styles.timelineCard, { backgroundColor: bgColor }]}
        onPress={onPress}
        disabled={!onPress}
        activeOpacity={0.7}
      >
        <View style={styles.timelineCardHeader}>
          <Text style={styles.timelineEventTitle}>{title}</Text>
          {status === 'pending' && (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingText}>Pendente</Text>
            </View>
          )}
          {status === 'taken' && (
            <View style={styles.takenBadge}>
              <Text style={styles.takenText}>Tomado</Text>
            </View>
          )}
        </View>
        {subtitle && <Text style={styles.timelineEventSubtitle}>{subtitle}</Text>}

        {status === 'pending' && (
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.quickActionBtn}>
              <View style={styles.quickActionContent}>
                <Icon name="check" size={16} color="#FFFFFF" />
                <Text style={styles.quickActionText}>Tomei</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickActionBtnOutline}>
              <View style={styles.quickActionContent}>
                <Icon name="play" size={14} color={theme.colors.primary} />
                <Text style={styles.quickActionTextOutline}>Pular</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

interface JourneyMomentProps {
  icon: IconName;
  title: string;
  description: string;
  date?: string;
}

function JourneyMoment({ icon, title, description, date }: JourneyMomentProps) {
  return (
    <Card style={styles.journeyCard}>
      <Icon name={icon} size={32} color={theme.colors.primary} />
      <Text style={styles.journeyTitle}>{title}</Text>
      <Text style={styles.journeyDescription}>{description}</Text>
      {date && <Text style={styles.journeyDate}>{date}</Text>}
    </Card>
  );
}

type DayFilter = 'all' | 'weekdays' | 'weekends';

export function PlannerScreen() {
  const { user } = useAuth();
  const navigation = useNavigation<NavigationProp>();
  const { schedule, totalDoses, completedDoses, progress, isLoading } = useDailySchedule();
  const { markAsTaken, markAsSkipped } = useMarkDose();
  const {
    wizardState,
    shouldShowProgressCard,
    markMedicationConfirmed,
  } = useOnboarding();
  const [refreshing, setRefreshing] = useState(false);
  const [gradientColors, setGradientColors] = useState(getTimeGradient());
  const [showPerfectDayCelebration, setShowPerfectDayCelebration] = useState(false);
  const [previousProgress, setPreviousProgress] = useState(0);
  const [dayFilter, setDayFilter] = useState<DayFilter>('all');

  // Update gradient every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setGradientColors(getTimeGradient());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  // Trigger perfect day celebration when progress reaches 100%
  useEffect(() => {
    if (progress === 100 && previousProgress < 100 && totalDoses > 0) {
      // Delay to let the last dose animation complete
      setTimeout(() => {
        setShowPerfectDayCelebration(true);
      }, 500);
    }
    setPreviousProgress(progress);
  }, [progress, totalDoses]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const greeting = getGreeting();
  const today = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const hasNoMedications = schedule.length === 0;

  // Filter schedule based on day filter
  const currentDay = new Date().getDay(); // 0 = Sunday, 6 = Saturday
  const isWeekend = currentDay === 0 || currentDay === 6;

  const filteredSchedule = schedule.filter((dose) => {
    if (dayFilter === 'all') return true;
    if (dayFilter === 'weekdays' && !isWeekend) return true;
    if (dayFilter === 'weekends' && isWeekend) return true;
    return false;
  });

  const shouldShowDayFilter = schedule.length > 0 && (isWeekend || dayFilter !== 'all');

  // Convert schedule to timeline events
  const timelineEvents: TimelineEventProps[] = filteredSchedule.map((dose) => {
    const scheduledTime = dose.scheduledTime instanceof Date 
      ? dose.scheduledTime 
      : new Date(dose.scheduledTime);
    
    // Validate date
    const isValidDate = !isNaN(scheduledTime.getTime());
    const hours = isValidDate ? scheduledTime.getHours() : 0;
    const minutes = isValidDate ? scheduledTime.getMinutes() : 0;
    const time = formatTimelineMoment(hours, minutes);
    
    return {
      time,
      title: dose.medicationName || 'Medicamento',
      subtitle: dose.dosage || '',
      status: dose.status || 'pending',
      onPress: dose.medicationId
        ? () => {
            navigation.navigate('MedicationDetail', { medicationId: dose.medicationId });
          }
        : undefined,
    };
  });

  useEffect(() => {
    if (!hasNoMedications && !wizardState.medicationConfirmed) {
      markMedicationConfirmed();
    }
  }, [hasNoMedications, wizardState.medicationConfirmed, markMedicationConfirmed]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Perfect Day Confetti Celebration */}
      <ConfettiCelebration
        visible={showPerfectDayCelebration}
        onClose={() => setShowPerfectDayCelebration(false)}
        type="perfect_day"
      />

      {/* Gradient Background */}
      <LinearGradient
        colors={[...gradientColors, theme.colors.background]}
        style={styles.gradientBackground}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header - Narrative */}
        <View style={styles.header}>
          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.userName}>{user?.user_metadata?.name || 'Visitante'}</Text>
          <Text style={styles.date}>{today}</Text>
          <View style={styles.divider} />
        </View>

        {shouldShowProgressCard && (
          <OnboardingProgressCard
            patientName={wizardState.patientName}
            medicationMethod={wizardState.medicationMethod}
            steps={[
              { id: 'profile', label: 'Perfil configurado', done: !!wizardState.profileRole },
              {
                id: 'patient',
                label: wizardState.patientName
                  ? `Paciente principal: ${wizardState.patientName}`
                  : 'Paciente principal preenchido',
                done: !!wizardState.patientName,
              },
              {
                id: 'interface',
                label: 'Interface personalizada',
                done: !!wizardState.interfaceMode,
              },
              {
                id: 'medication',
                label: 'Primeiro medicamento adicionado',
                done: wizardState.medicationConfirmed || !hasNoMedications,
              },
            ]}
            onOpenScanner={() => navigation.navigate('OCRCamera')}
            onAddManual={() => navigation.navigate('AddMedication')}
            onOpenChat={() => navigation.navigate('ChatAssistant')}
          />
        )}

        {/* Progress Summary */}
        {!hasNoMedications && (
          <Card style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <View>
                <Text style={styles.progressTitle}>Sua Jornada Hoje</Text>
                <Text style={styles.progressSubtitle}>
                  {completedDoses} de {totalDoses} doses tomadas
                </Text>
              </View>
              <View style={styles.progressCircle}>
                <Text style={styles.progressPercent}>{Math.round(progress)}%</Text>
              </View>
            </View>
            {progress === 100 && (
              <View style={styles.celebrationBanner}>
                <Icon name="sparkles" size={20} color={theme.colors.primary} />
                <Text style={styles.celebrationText}>
                  Parabéns! Todas as doses de hoje foram tomadas!
                </Text>
              </View>
            )}
          </Card>
        )}

        {/* Day Filter */}
        {shouldShowDayFilter && (
          <View style={styles.filterContainer}>
            <TouchableOpacity
              style={[styles.filterButton, dayFilter === 'all' && styles.filterButtonActive]}
              onPress={() => setDayFilter('all')}
            >
              <Text style={[styles.filterButtonText, dayFilter === 'all' && styles.filterButtonTextActive]}>
                Todos
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, dayFilter === 'weekdays' && styles.filterButtonActive]}
              onPress={() => setDayFilter('weekdays')}
            >
              <Text style={[styles.filterButtonText, dayFilter === 'weekdays' && styles.filterButtonTextActive]}>
                Dias úteis
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, dayFilter === 'weekends' && styles.filterButtonActive]}
              onPress={() => setDayFilter('weekends')}
            >
              <Text style={[styles.filterButtonText, dayFilter === 'weekends' && styles.filterButtonTextActive]}>
                Fins de semana
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Timeline Section */}
        <View style={styles.timelineSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Linha do Tempo</Text>
            {filteredSchedule.length !== schedule.length && (
              <Text style={styles.sectionSubtitle}>
                {filteredSchedule.length} de {schedule.length} itens
              </Text>
            )}
          </View>

          {hasNoMedications ? (
            <Card style={styles.emptyCard}>
              <Icon name="file" size={48} color={theme.colors.textLight} />
              <Text style={styles.emptyTitle}>Comece Sua Jornada</Text>
              <Text style={styles.emptyText}>
                Adicione suas primeiras medicações para começar a acompanhar sua rotina de
                saúde
              </Text>
              <View style={styles.emptyActions}>
                <Button
                  onPress={() => navigation.navigate('OCRCamera')}
                  fullWidth
                  style={styles.emptyButton}
                >
                  <View style={styles.buttonContent}>
                    <Icon name="camera" size={18} color="#FFFFFF" />
                    <Text style={styles.buttonText}>Escanear Receita</Text>
                  </View>
                </Button>
                <Button
                  onPress={() => navigation.navigate('AddMedication')}
                  variant="outline"
                  fullWidth
                >
                  <View style={styles.buttonContent}>
                    <Icon name="pencil" size={18} color={theme.colors.primary} />
                    <Text style={[styles.buttonText, { color: theme.colors.primary }]}>Adicionar Manualmente</Text>
                  </View>
                </Button>
              </View>
            </Card>
          ) : (
            <View style={styles.timeline}>
              {timelineEvents.map((event, index) => (
                <TimelineEvent
                  key={index}
                  {...event}
                  isLast={index === timelineEvents.length - 1}
                />
              ))}
            </View>
          )}
        </View>

        {/* Journey Moments - Important milestones */}
        {!hasNoMedications && (
          <View style={styles.journeySection}>
            <Text style={styles.sectionTitle}>Momentos da Sua Jornada</Text>
            <JourneyMoment
              icon="sparkles"
              title="Você começou sua jornada"
              description="Parabéns por dar o primeiro passo no cuidado com sua saúde!"
              date="Há 3 dias"
            />
            <JourneyMoment
              icon="flame"
              title="Streak de 3 dias"
              description="Você não perdeu nenhuma dose nos últimos 3 dias. Continue assim!"
            />
          </View>
        )}

        {/* Bottom Spacing */}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Floating Action Button */}
      {!hasNoMedications && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('AddMedication')}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  gradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 400,
    opacity: 0.3,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },

  // Header
  header: {
    paddingTop: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
  },
  greeting: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: theme.spacing.xs,
  },
  userName: {
    fontSize: 28,
    fontWeight: '600',
    fontFamily: 'Georgia, "Times New Roman", serif',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    letterSpacing: -0.3,
  },
  date: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textTransform: 'capitalize',
  },
  divider: {
    width: 60,
    height: 2,
    backgroundColor: theme.colors.primary,
    marginTop: theme.spacing.md,
  },

  // Progress Card
  progressCard: {
    marginBottom: theme.spacing.xl,
    padding: theme.spacing.lg,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Georgia, "Times New Roman", serif',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  progressSubtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  progressCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: theme.colors.primary,
  },
  progressPercent: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  celebrationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.success + '20',
    borderRadius: theme.borderRadius.md,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.success,
  },
  celebrationText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text,
    fontStyle: 'italic',
  },

  // Timeline Section
  timelineSection: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    fontFamily: 'Georgia, "Times New Roman", serif',
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
    letterSpacing: -0.3,
  },
  timeline: {
    paddingLeft: theme.spacing.sm,
  },
  timelineEvent: {
    flexDirection: 'row',
    marginBottom: theme.spacing.lg,
  },
  timelineLeft: {
    alignItems: 'center',
    marginRight: theme.spacing.lg,
    width: 60,
  },
  timelineTime: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.accent,
    letterSpacing: 0.5,
    marginBottom: theme.spacing.sm,
  },
  timelineDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
    borderWidth: 3,
    borderColor: theme.colors.background,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: theme.colors.timeline.line,
    minHeight: 40,
  },
  timelineCard: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  timelineCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  timelineEventTitle: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'Georgia, "Times New Roman", serif',
    color: theme.colors.text,
    flex: 1,
  },
  timelineEventSubtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  pendingBadge: {
    backgroundColor: theme.colors.warning + '20',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
  },
  pendingText: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.warning,
    textTransform: 'uppercase',
  },
  takenBadge: {
    backgroundColor: theme.colors.success + '20',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
  },
  takenText: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.success,
    textTransform: 'uppercase',
  },
  quickActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  quickActionBtn: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  quickActionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.backgroundLight,
  },
  quickActionBtnOutline: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  quickActionTextOutline: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },

  // Empty State
  emptyCard: {
    padding: theme.spacing.xxl,
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '600',
    fontFamily: 'Georgia, "Times New Roman", serif',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 15,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: theme.spacing.xl,
  },
  emptyActions: {
    width: '100%',
    gap: theme.spacing.md,
  },
  emptyButton: {
    backgroundColor: theme.colors.primary,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  // Journey Moments
  journeySection: {
    marginBottom: theme.spacing.xl,
  },
  journeyCard: {
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.accent,
    gap: theme.spacing.sm,
  },
  journeyTitle: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Georgia, "Times New Roman", serif',
    color: theme.colors.text,
  },
  journeyDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 22,
    marginBottom: theme.spacing.xs,
  },
  journeyDate: {
    fontSize: 12,
    color: theme.colors.textLight,
    fontStyle: 'italic',
  },

  // Day Filter
  filterContainer: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.md,
    padding: 4,
  },
  filterButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.sm,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },

  // Floating Action Button
  fab: {
    position: 'absolute',
    right: theme.spacing.lg,
    bottom: theme.spacing.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    fontSize: 32,
    color: theme.colors.backgroundLight,
    fontWeight: '300',
  },
});
