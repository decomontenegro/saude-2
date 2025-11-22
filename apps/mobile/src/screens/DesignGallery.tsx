import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width > 600 ? 300 : width - 40;

interface DesignMockupProps {
  title: string;
  subtitle: string;
  colors: {
    bg: string;
    primary: string;
    secondary: string;
    text: string;
    accent?: string;
  };
  style: 'clean' | 'warm' | 'minimal' | 'gamified' | 'senior' | 'dashboard' | 'timeline' | 'card' | 'chat' | 'nordic';
}

const DesignMockup: React.FC<DesignMockupProps> = ({ title, subtitle, colors, style }) => {
  return (
    <View style={[styles.mockupCard, { backgroundColor: colors.bg }]}>
      {/* Header */}
      <View style={[styles.mockupHeader, { borderBottomColor: colors.primary + '20' }]}>
        <Text style={[styles.mockupTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.mockupSubtitle, { color: colors.text + '80' }]}>{subtitle}</Text>
      </View>

      {/* Content Preview based on style */}
      <View style={styles.mockupContent}>
        {style === 'clean' && (
          <>
            <View style={[styles.cleanCard, { backgroundColor: '#FFFFFF', borderColor: colors.primary }]}>
              <View style={[styles.iconCircle, { backgroundColor: colors.primary }]}>
                <Text style={styles.iconText}>💊</Text>
              </View>
              <Text style={[styles.medName, { color: colors.text }]}>Losartana 50mg</Text>
              <Text style={[styles.medTime, { color: colors.text + '80' }]}>08:00 • Diário</Text>
            </View>
            <View style={[styles.cleanButton, { backgroundColor: colors.primary }]}>
              <Text style={styles.cleanButtonText}>Registrar Dose</Text>
            </View>
          </>
        )}

        {style === 'warm' && (
          <>
            <View style={[styles.warmCard, {
              backgroundColor: colors.secondary,
              shadowColor: colors.primary,
            }]}>
              <Text style={styles.warmEmoji}>🤗</Text>
              <Text style={[styles.warmText, { color: colors.text }]}>Hora do seu remédio!</Text>
              <Text style={[styles.warmSubtext, { color: colors.text + '90' }]}>
                Você está indo muito bem ✨
              </Text>
            </View>
            <View style={[styles.warmButton, { backgroundColor: colors.primary }]}>
              <Text style={styles.warmButtonText}>💕 Tomei!</Text>
            </View>
          </>
        )}

        {style === 'minimal' && (
          <>
            <View style={styles.minimalContainer}>
              <Text style={[styles.minimalLarge, { color: colors.text }]}>08:00</Text>
              <View style={[styles.minimalDivider, { backgroundColor: colors.primary }]} />
              <Text style={[styles.minimalMed, { color: colors.text }]}>Losartana</Text>
              <Text style={[styles.minimalDose, { color: colors.text + '60' }]}>50mg</Text>
            </View>
            <View style={[styles.minimalButton, { borderColor: colors.primary }]}>
              <Text style={[styles.minimalButtonText, { color: colors.primary }]}>✓</Text>
            </View>
          </>
        )}

        {style === 'gamified' && (
          <>
            <View style={[styles.gamifiedHeader, { backgroundColor: colors.accent }]}>
              <Text style={styles.gamifiedPoints}>⚡ 1,250 XP</Text>
              <Text style={styles.gamifiedStreak}>🔥 7 dias</Text>
            </View>
            <View style={[styles.gamifiedCard, {
              backgroundColor: colors.secondary,
              borderColor: colors.primary
            }]}>
              <Text style={styles.gamifiedEmoji}>🎯</Text>
              <Text style={[styles.gamifiedTitle, { color: colors.text }]}>Missão Diária</Text>
              <View style={[styles.gamifiedProgress, { backgroundColor: colors.primary + '30' }]}>
                <View style={[styles.gamifiedProgressBar, {
                  backgroundColor: colors.primary,
                  width: '70%'
                }]} />
              </View>
              <Text style={[styles.gamifiedText, { color: colors.text + '90' }]}>7 de 10 doses</Text>
            </View>
          </>
        )}

        {style === 'senior' && (
          <>
            <View style={[styles.seniorCard, {
              backgroundColor: '#FFFFFF',
              borderColor: '#000000',
              borderWidth: 3
            }]}>
              <Text style={styles.seniorEmoji}>💊</Text>
              <Text style={styles.seniorMed}>Losartana</Text>
              <Text style={styles.seniorDose}>50mg</Text>
            </View>
            <TouchableOpacity style={[styles.seniorButton, { backgroundColor: '#00AA00' }]}>
              <Text style={styles.seniorButtonText}>TOMEI</Text>
            </TouchableOpacity>
          </>
        )}

        {style === 'dashboard' && (
          <>
            <View style={[styles.dashboardGrid]}>
              <View style={[styles.dashboardCard, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.dashboardLabel, { color: colors.text + '80' }]}>Adesão</Text>
                <Text style={[styles.dashboardValue, { color: colors.primary }]}>94%</Text>
              </View>
              <View style={[styles.dashboardCard, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.dashboardLabel, { color: colors.text + '80' }]}>Streak</Text>
                <Text style={[styles.dashboardValue, { color: colors.primary }]}>7d</Text>
              </View>
            </View>
            <View style={[styles.dashboardChart, { backgroundColor: colors.secondary }]}>
              <View style={[styles.chartBar, { backgroundColor: colors.primary, height: '60%' }]} />
              <View style={[styles.chartBar, { backgroundColor: colors.primary, height: '80%' }]} />
              <View style={[styles.chartBar, { backgroundColor: colors.primary, height: '90%' }]} />
              <View style={[styles.chartBar, { backgroundColor: colors.accent, height: '100%' }]} />
            </View>
          </>
        )}

        {style === 'timeline' && (
          <>
            <View style={styles.timelineContainer}>
              <View style={[styles.timelineLine, { backgroundColor: colors.primary }]} />
              <View style={styles.timelineEvents}>
                <View style={styles.timelineEvent}>
                  <View style={[styles.timelineDot, { backgroundColor: colors.primary }]} />
                  <View style={[styles.timelineCard, { backgroundColor: colors.secondary }]}>
                    <Text style={[styles.timelineTime, { color: colors.text + '80' }]}>08:00</Text>
                    <Text style={[styles.timelineText, { color: colors.text }]}>Losartana</Text>
                  </View>
                </View>
                <View style={styles.timelineEvent}>
                  <View style={[styles.timelineDot, { backgroundColor: colors.accent }]} />
                  <View style={[styles.timelineCard, { backgroundColor: colors.secondary }]}>
                    <Text style={[styles.timelineTime, { color: colors.text + '80' }]}>14:00</Text>
                    <Text style={[styles.timelineText, { color: colors.text }]}>Metformina</Text>
                  </View>
                </View>
              </View>
            </View>
          </>
        )}

        {style === 'card' && (
          <>
            <View style={[styles.swipeCard, {
              backgroundColor: colors.primary,
              transform: [{ rotate: '-2deg' }]
            }]}>
              <Text style={styles.swipeEmoji}>💊</Text>
              <Text style={styles.swipeMed}>Losartana 50mg</Text>
              <Text style={styles.swipeTime}>08:00 AM</Text>
              <View style={styles.swipeHints}>
                <Text style={styles.swipeHint}>← Pular</Text>
                <Text style={styles.swipeHint}>Tomei →</Text>
              </View>
            </View>
          </>
        )}

        {style === 'chat' && (
          <>
            <View style={styles.chatContainer}>
              <View style={[styles.chatBubbleBot, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.chatText, { color: colors.text }]}>
                  Bom dia! Hora do Losartana 💊
                </Text>
              </View>
              <View style={[styles.chatBubbleUser, { backgroundColor: colors.primary }]}>
                <Text style={styles.chatTextUser}>Tomei agora!</Text>
              </View>
              <View style={[styles.chatBubbleBot, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.chatText, { color: colors.text }]}>
                  Ótimo! 🎉 Streak de 7 dias
                </Text>
              </View>
            </View>
            <View style={[styles.chatInput, { borderColor: colors.primary }]}>
              <Text style={[styles.chatInputPlaceholder, { color: colors.text + '60' }]}>
                Digite ou use voz...
              </Text>
            </View>
          </>
        )}

        {style === 'nordic' && (
          <>
            <View style={[styles.nordicCard, { backgroundColor: '#FEFEFE' }]}>
              <Text style={styles.nordicEmoji}>🌿</Text>
              <Text style={[styles.nordicTitle, { color: colors.text }]}>Momento de Cuidado</Text>
              <Text style={[styles.nordicSubtitle, { color: colors.text + '70' }]}>
                Losartana 50mg
              </Text>
              <View style={styles.nordicDivider} />
              <Text style={[styles.nordicTime, { color: colors.primary }]}>08:00</Text>
            </View>
            <View style={[styles.nordicButton, { backgroundColor: colors.primary }]}>
              <Text style={styles.nordicButtonText}>Concluir</Text>
            </View>
          </>
        )}
      </View>

      {/* Footer with style name */}
      <View style={styles.mockupFooter}>
        <Text style={[styles.styleLabel, { color: colors.text + '60' }]}>
          Estilo: {style.toUpperCase()}
        </Text>
      </View>
    </View>
  );
};

export default function DesignGallery() {
  const [selected, setSelected] = useState<number | null>(null);

  const designs: DesignMockupProps[] = [
    {
      title: '1. Medical Professional',
      subtitle: 'Confiança e credibilidade',
      colors: { bg: '#FFFFFF', primary: '#0066CC', secondary: '#E8F4FF', text: '#1A1A1A' },
      style: 'clean',
    },
    {
      title: '2. Warm Care',
      subtitle: 'Acolhedor e empático',
      colors: { bg: '#FFF9F5', primary: '#FF9B7A', secondary: '#FFE8DF', text: '#4A3F35' },
      style: 'warm',
    },
    {
      title: '3. Modern Minimalist',
      subtitle: 'Menos é mais, premium',
      colors: { bg: '#F8F8F8', primary: '#000000', secondary: '#EEEEEE', text: '#000000' },
      style: 'minimal',
    },
    {
      title: '4. Gamified',
      subtitle: 'Streaks, achievements, XP',
      colors: { bg: '#1A1A2E', primary: '#9D4EDD', secondary: '#16213E', text: '#FFFFFF', accent: '#FFD60A' },
      style: 'gamified',
    },
    {
      title: '5. Senior-Optimized',
      subtitle: 'Ultra-legível, acessível',
      colors: { bg: '#FFFFFF', primary: '#000000', secondary: '#F0F0F0', text: '#000000' },
      style: 'senior',
    },
    {
      title: '6. Dashboard-First',
      subtitle: 'Dados, gráficos, insights',
      colors: { bg: '#1E1E1E', primary: '#4ECDC4', secondary: '#2D2D2D', text: '#FFFFFF', accent: '#FF6B6B' },
      style: 'dashboard',
    },
    {
      title: '7. Timeline & Narrative',
      subtitle: 'História da jornada',
      colors: { bg: '#F5F5F0', primary: '#6B7AA1', secondary: '#E8E8E0', text: '#2C3E50', accent: '#E8A87C' },
      style: 'timeline',
    },
    {
      title: '8. Card-Based',
      subtitle: 'Swipe como Tinder',
      colors: { bg: '#F0F4FF', primary: '#5B8DEE', secondary: '#D6E4FF', text: '#FFFFFF' },
      style: 'card',
    },
    {
      title: '9. Chat-First',
      subtitle: 'IA conversacional',
      colors: { bg: '#FFFFFF', primary: '#0084FF', secondary: '#F0F0F0', text: '#1C1E21' },
      style: 'chat',
    },
    {
      title: '10. Nordic/Calm',
      subtitle: 'Zen, nature, mindfulness',
      colors: { bg: '#F8F8F6', primary: '#7BA591', secondary: '#E8EDE8', text: '#3A4A3D' },
      style: 'nordic',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Escolha um Design</Text>
        <Text style={styles.headerSubtitle}>
          10 conceitos visuais para o app de medicamentos
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.gallery}
        showsVerticalScrollIndicator={false}
      >
        {designs.map((design, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => setSelected(index)}
            style={[
              styles.mockupContainer,
              selected === index && styles.mockupSelected
            ]}
          >
            <DesignMockup {...design} />
            {selected === index && (
              <View style={styles.selectedBadge}>
                <Text style={styles.selectedBadgeText}>✓ Selecionado</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {selected !== null && (
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Design {selected + 1} selecionado: {designs[selected].title}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666666',
  },
  gallery: {
    padding: 20,
    gap: 24,
  },
  mockupContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  mockupSelected: {
    borderColor: '#0066CC',
    shadowColor: '#0066CC',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  mockupCard: {
    width: CARD_WIDTH,
    minHeight: 400,
    borderRadius: 16,
    padding: 20,
  },
  mockupHeader: {
    borderBottomWidth: 1,
    paddingBottom: 12,
    marginBottom: 20,
  },
  mockupTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  mockupSubtitle: {
    fontSize: 12,
  },
  mockupContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mockupFooter: {
    marginTop: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#00000010',
  },
  styleLabel: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },

  // Style 1: Clean
  cleanCard: {
    width: '100%',
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    marginBottom: 16,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconText: {
    fontSize: 32,
  },
  medName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  medTime: {
    fontSize: 14,
  },
  cleanButton: {
    width: '100%',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cleanButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  // Style 2: Warm
  warmCard: {
    width: '100%',
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  warmEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  warmText: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  warmSubtext: {
    fontSize: 14,
  },
  warmButton: {
    width: '100%',
    padding: 18,
    borderRadius: 30,
    alignItems: 'center',
  },
  warmButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },

  // Style 3: Minimal
  minimalContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  minimalLarge: {
    fontSize: 48,
    fontWeight: '300',
    marginBottom: 12,
  },
  minimalDivider: {
    width: 40,
    height: 2,
    marginVertical: 12,
  },
  minimalMed: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  minimalDose: {
    fontSize: 16,
  },
  minimalButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  minimalButtonText: {
    fontSize: 36,
    fontWeight: '300',
  },

  // Style 4: Gamified
  gamifiedHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  gamifiedPoints: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  gamifiedStreak: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  gamifiedCard: {
    width: '100%',
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
  },
  gamifiedEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  gamifiedTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  gamifiedProgress: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  gamifiedProgressBar: {
    height: '100%',
    borderRadius: 4,
  },
  gamifiedText: {
    fontSize: 14,
  },

  // Style 5: Senior
  seniorCard: {
    width: '100%',
    padding: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  seniorEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  seniorMed: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  seniorDose: {
    fontSize: 24,
    color: '#000000',
  },
  seniorButton: {
    width: '100%',
    padding: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  seniorButtonText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Style 6: Dashboard
  dashboardGrid: {
    width: '100%',
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  dashboardCard: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
  },
  dashboardLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  dashboardValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  dashboardChart: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    padding: 12,
  },
  chartBar: {
    width: 40,
    borderRadius: 4,
  },

  // Style 7: Timeline
  timelineContainer: {
    width: '100%',
    position: 'relative',
  },
  timelineLine: {
    position: 'absolute',
    left: 15,
    top: 0,
    bottom: 0,
    width: 2,
  },
  timelineEvents: {
    gap: 16,
  },
  timelineEvent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 16,
  },
  timelineCard: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
  },
  timelineTime: {
    fontSize: 11,
    marginBottom: 4,
  },
  timelineText: {
    fontSize: 16,
    fontWeight: '600',
  },

  // Style 8: Card
  swipeCard: {
    width: '100%',
    padding: 32,
    borderRadius: 20,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
  },
  swipeEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  swipeMed: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  swipeTime: {
    fontSize: 18,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 24,
  },
  swipeHints: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  swipeHint: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.7,
  },

  // Style 9: Chat
  chatContainer: {
    width: '100%',
    gap: 12,
    marginBottom: 16,
  },
  chatBubbleBot: {
    alignSelf: 'flex-start',
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
  },
  chatBubbleUser: {
    alignSelf: 'flex-end',
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    borderBottomRightRadius: 4,
  },
  chatText: {
    fontSize: 14,
  },
  chatTextUser: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  chatInput: {
    width: '100%',
    padding: 12,
    borderRadius: 24,
    borderWidth: 1,
  },
  chatInputPlaceholder: {
    fontSize: 14,
  },

  // Style 10: Nordic
  nordicCard: {
    width: '100%',
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  nordicEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  nordicTitle: {
    fontSize: 20,
    fontWeight: '500',
    marginBottom: 8,
  },
  nordicSubtitle: {
    fontSize: 16,
    marginBottom: 16,
  },
  nordicDivider: {
    width: 40,
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 12,
  },
  nordicTime: {
    fontSize: 18,
    fontWeight: '600',
  },
  nordicButton: {
    width: '100%',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  nordicButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },

  selectedBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#0066CC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  selectedBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  footer: {
    padding: 20,
    backgroundColor: '#0066CC',
  },
  footerText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
