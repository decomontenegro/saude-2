import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { Button } from '@health-med/ui';
import { theme } from '@health-med/ui';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onSignIn: () => void;
  onDevLogin?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onGetStarted, onSignIn, onDevLogin }) => {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Decorative timeline dot */}
          <View style={styles.decorativeDot} />

          {/* Header - Narrative style */}
          <View style={styles.header}>
            <Text style={styles.chapter}>Cuidar de quem você ama</Text>
            <Text style={styles.title}>Organize tratamentos em família com tranquilidade</Text>
            <View style={styles.titleDivider} />
          </View>

          {/* Story introduction */}
          <Text style={styles.story}>
            O Health Med guia cuidadores e pacientes em uma jornada simples: centralize receitas,
            confirme doses e compartilhe tranquilidade com toda a família.
          </Text>

          {/* Timeline preview - Visual story */}
          <View style={styles.timelinePreview}>
            <TimelineStep
              number="1"
              title="Digitalize receitas em segundos"
              description="A IA extrai medicamentos e horários automaticamente"
              time="1º passo"
            />
            <TimelineStep
              number="2"
              title="Configure lembretes inteligentes"
              description="Receba alertas para você e para quem você cuida"
              time="Diariamente"
            />
            <TimelineStep
              number="3"
              title="Acompanhe o progresso"
              description="Veja adesão, conquistas e próximos passos"
              time="Jornada"
            />
          </View>

          {/* Key message */}
          <View style={styles.messageCard}>
            <Text style={styles.messageText}>
              Segurança em nuvem, compartilhamento com cuidadores e suporte inteligente para cada
              paciente — tudo em um só painel.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Actions - Narrative CTAs */}
      <View style={styles.actions}>
        <Button
          onPress={onGetStarted}
          size="large"
          fullWidth
          style={styles.primaryButton}
        >
          Criar conta gratuita
        </Button>
        <Button onPress={onSignIn} variant="ghost" size="large" fullWidth>
          Já tenho conta
        </Button>
        {onDevLogin && (
          <Button
            onPress={onDevLogin}
            variant="outline"
            size="large"
            fullWidth
            style={{ marginTop: 12, borderColor: theme.colors.warning, opacity: 0.8 }}
          >
            🔧 Dev Login (Testar OCR)
          </Button>
        )}
      </View>
    </SafeAreaView>
  );
};

interface TimelineStepProps {
  number: string;
  title: string;
  description: string;
  time: string;
}

const TimelineStep: React.FC<TimelineStepProps> = ({ number, title, description, time }) => (
  <View style={styles.timelineStep}>
    <View style={styles.timelineLeft}>
      <View style={styles.timelineNumber}>
        <Text style={styles.timelineNumberText}>{number}</Text>
      </View>
      {number !== "3" && <View style={styles.timelineLine} />}
    </View>
    <View style={styles.timelineRight}>
      <View style={styles.timelineHeader}>
        <Text style={styles.timelineTitle}>{title}</Text>
        <Text style={styles.timelineTime}>{time}</Text>
      </View>
      <Text style={styles.timelineDescription}>{description}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.xxl,
    paddingBottom: theme.spacing.xl,
  },

  // Decorative elements
  decorativeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.accent,
    alignSelf: 'center',
    marginBottom: theme.spacing.lg,
  },

  // Header - Narrative style
  header: {
    marginBottom: theme.spacing.xl,
  },
  chapter: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '600',
    fontFamily: 'Georgia, "Times New Roman", serif',
    color: theme.colors.text,
    textAlign: 'center',
    lineHeight: 42,
    marginBottom: theme.spacing.md,
    letterSpacing: -0.5,
  },
  titleDivider: {
    width: 60,
    height: 2,
    backgroundColor: theme.colors.primary,
    alignSelf: 'center',
  },

  // Story text
  story: {
    fontSize: 17,
    fontFamily: 'Georgia, "Times New Roman", serif',
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: theme.spacing.xxl,
    paddingHorizontal: theme.spacing.sm,
  },

  // Timeline preview
  timelinePreview: {
    width: '100%',
    marginBottom: theme.spacing.xxl,
  },
  timelineStep: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
  },
  timelineLeft: {
    alignItems: 'center',
    marginRight: theme.spacing.lg,
  },
  timelineNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  timelineNumberText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.backgroundLight,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: theme.colors.border,
    minHeight: 40,
  },
  timelineRight: {
    flex: 1,
    paddingTop: 4,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'Georgia, "Times New Roman", serif',
    color: theme.colors.text,
    flex: 1,
  },
  timelineTime: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.accent,
    letterSpacing: 0.5,
  },
  timelineDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },

  // Message card
  messageCard: {
    backgroundColor: theme.colors.secondaryLight,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
  },
  messageText: {
    fontSize: 15,
    fontFamily: 'Georgia, "Times New Roman", serif',
    color: theme.colors.text,
    lineHeight: 24,
    fontStyle: 'italic',
  },

  // Actions
  actions: {
    paddingHorizontal: theme.spacing.xl,
    paddingBottom: theme.spacing.xl,
    paddingTop: theme.spacing.md,
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.background,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  primaryButton: {
    backgroundColor: theme.colors.primary,
  },
});

