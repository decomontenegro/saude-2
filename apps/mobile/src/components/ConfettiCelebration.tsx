import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Modal, Animated, Dimensions } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { Card, Button } from '@health-med/ui';
import { theme } from '@health-med/ui';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export type CelebrationType = 'perfect_day' | 'achievement' | 'milestone' | 'custom';

interface ConfettiCelebrationProps {
  visible: boolean;
  onClose: () => void;
  type?: CelebrationType;
  title?: string;
  message?: string;
  subtitle?: string;
  emoji?: string;
  confettiCount?: number;
  buttonText?: string;
}

const CELEBRATION_CONFIGS: Record<CelebrationType, {
  emoji: string;
  title: string;
  message: string;
  subtitle: string;
  confettiCount: number;
}> = {
  perfect_day: {
    emoji: '🌟',
    title: 'Dia Perfeito!',
    message: 'Você tomou todos os medicamentos hoje!',
    subtitle: 'Continue assim e sua saúde agradece!',
    confettiCount: 150,
  },
  achievement: {
    emoji: '🏆',
    title: 'Conquista Desbloqueada!',
    message: 'Você alcançou uma nova conquista!',
    subtitle: 'Parabéns pelo seu progresso!',
    confettiCount: 200,
  },
  milestone: {
    emoji: '🎯',
    title: 'Marco Alcançado!',
    message: 'Você atingiu um marco importante!',
    subtitle: 'Cada passo conta na sua jornada de saúde!',
    confettiCount: 250,
  },
  custom: {
    emoji: '🎉',
    title: 'Parabéns!',
    message: 'Você merece comemorar!',
    subtitle: 'Continue fazendo um ótimo trabalho!',
    confettiCount: 150,
  },
};

export const ConfettiCelebration: React.FC<ConfettiCelebrationProps> = ({
  visible,
  onClose,
  type = 'custom',
  title,
  message,
  subtitle,
  emoji,
  confettiCount,
  buttonText = 'Continuar',
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const confettiRef = useRef<any>(null);

  useEffect(() => {
    if (visible) {
      // Trigger confetti after a short delay
      setTimeout(() => {
        confettiRef.current?.start();
      }, 300);

      // Animate modal
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0);
      opacityAnim.setValue(0);
    }
  }, [visible]);

  const config = CELEBRATION_CONFIGS[type];
  const displayEmoji = emoji || config.emoji;
  const displayTitle = title || config.title;
  const displayMessage = message || config.message;
  const displaySubtitle = subtitle || config.subtitle;
  const displayConfettiCount = confettiCount || config.confettiCount;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        {/* Confetti Animation */}
        <ConfettiCannon
          ref={confettiRef}
          count={displayConfettiCount}
          origin={{ x: SCREEN_WIDTH / 2, y: SCREEN_HEIGHT / 2 }}
          autoStart={false}
          fadeOut={true}
          fallSpeed={3000}
          explosionSpeed={350}
          colors={[
            theme.colors.primary,
            theme.colors.secondary,
            theme.colors.success,
            '#FBBF24',
            '#60A5FA',
            '#A78BFA',
            '#F87171',
            '#34D399',
          ]}
        />

        <Animated.View
          style={[
            styles.container,
            {
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          <Card style={styles.card}>
            <Text style={styles.emoji}>{displayEmoji}</Text>
            <Text style={styles.title}>{displayTitle}</Text>
            <Text style={styles.message}>{displayMessage}</Text>
            <Text style={styles.subtitle}>{displaySubtitle}</Text>
            <Button onPress={onClose} style={styles.button}>
              {buttonText}
            </Button>
          </Card>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '85%',
    maxWidth: 400,
  },
  card: {
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  emoji: {
    fontSize: 64,
    marginBottom: theme.spacing.md,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  message: {
    fontSize: 18,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
    lineHeight: 26,
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    lineHeight: 20,
  },
  button: {
    minWidth: 150,
  },
});
