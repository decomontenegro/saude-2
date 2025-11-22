/**
 * Paywall Screen
 * Shows subscription plans and allows users to upgrade
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Button } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { subscriptionService, useSubscription } from '../../services/subscriptionService';
import type { PurchasesOffering, PurchasesPackage } from 'react-native-purchases';

interface PaywallScreenProps {
  onClose?: () => void;
  onSuccess?: () => void;
}

export const PaywallScreen: React.FC<PaywallScreenProps> = ({ onClose, onSuccess }) => {
  const { plan: currentPlan, isActive } = useSubscription();
  const [offerings, setOfferings] = useState<PurchasesOffering | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<PurchasesPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    loadOfferings();
  }, []);

  const loadOfferings = async () => {
    try {
      const offers = await subscriptionService.getOfferings();
      setOfferings(offers);

      // Auto-select monthly package if available
      if (offers?.availablePackages.length) {
        setSelectedPackage(offers.availablePackages[0]);
      }
    } catch (error) {
      console.error('Error loading offerings:', error);
      Alert.alert('Erro', 'Não foi possível carregar os planos. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!selectedPackage) {
      Alert.alert('Erro', 'Por favor, selecione um plano');
      return;
    }

    setPurchasing(true);
    try {
      const success = await subscriptionService.purchasePackage(selectedPackage);
      if (success) {
        Alert.alert(
          'Sucesso! 🎉',
          'Bem-vindo ao plano Premium! Aproveite todos os recursos.',
          [
            {
              text: 'OK',
              onPress: () => {
                onSuccess?.();
                onClose?.();
              },
            },
          ]
        );
      }
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Não foi possível completar a compra. Tente novamente.');
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    try {
      const success = await subscriptionService.restorePurchases();
      if (success) {
        Alert.alert('Sucesso', 'Suas compras foram restauradas!');
        onSuccess?.();
      } else {
        Alert.alert('Aviso', 'Nenhuma compra anterior encontrada.');
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível restaurar compras. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Carregando planos...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        {onClose && (
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        )}

        {/* Current plan badge */}
        {isActive && (
          <View style={styles.currentPlanBadge}>
            <Text style={styles.currentPlanText}>
              Plano atual: {currentPlan === 'premium' ? '⭐ Premium' : '👨‍👩‍👧‍👦 Family'}
            </Text>
          </View>
        )}

        {/* Hero section */}
        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>⭐</Text>
          <Text style={styles.heroTitle}>Desbloqueie Todo o Potencial</Text>
          <Text style={styles.heroSubtitle}>
            Aproveite recursos avançados e melhore sua experiência de cuidado com a saúde
          </Text>
        </View>

        {/* Features list */}
        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>O que você ganha:</Text>

          <FeatureItem
            icon="📊"
            title="Análises Avançadas"
            description="Gráficos detalhados de adesão e progresso"
          />
          <FeatureItem
            icon="🤖"
            title="Assistente com IA"
            description="Conversas inteligentes sobre sua saúde"
          />
          <FeatureItem
            icon="📄"
            title="Relatórios em PDF"
            description="Exporte relatórios profissionais para médicos"
          />
          <FeatureItem
            icon="🎨"
            title="Temas Personalizados"
            description="Escolha entre 5 paletas de cores"
          />
          <FeatureItem
            icon="💬"
            title="Suporte Prioritário"
            description="Atendimento rápido e personalizado"
          />
          <FeatureItem
            icon="∞"
            title="Medicamentos Ilimitados"
            description="Sem limite de medicamentos cadastrados"
          />
        </View>

        {/* Packages */}
        {offerings?.availablePackages && offerings.availablePackages.length > 0 ? (
          <View style={styles.packagesContainer}>
            <Text style={styles.packagesTitle}>Escolha seu plano:</Text>

            {offerings.availablePackages.map((pkg) => (
              <PackageCard
                key={pkg.identifier}
                package={pkg}
                selected={selectedPackage?.identifier === pkg.identifier}
                onPress={() => setSelectedPackage(pkg)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.noOffersContainer}>
            <Text style={styles.noOffersText}>
              Não há planos disponíveis no momento. Tente novamente mais tarde.
            </Text>
          </View>
        )}

        {/* CTA */}
        {selectedPackage && (
          <Button
            onPress={handlePurchase}
            loading={purchasing}
            fullWidth
            size="large"
            style={styles.purchaseButton}
          >
            Assinar agora
          </Button>
        )}

        {/* Restore purchases */}
        <TouchableOpacity onPress={handleRestore} style={styles.restoreButton}>
          <Text style={styles.restoreButtonText}>Restaurar compras</Text>
        </TouchableOpacity>

        {/* Terms */}
        <Text style={styles.terms}>
          A assinatura será cobrada na sua conta do {' '}
          {/* Platform-specific text would go here */}
          App Store ou Google Play. Renova automaticamente a menos que cancelada com pelo menos
          24 horas de antecedência. Gerenciar assinaturas nas configurações da conta.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

interface FeatureItemProps {
  icon: string;
  title: string;
  description: string;
}

const FeatureItem: React.FC<FeatureItemProps> = ({ icon, title, description }) => (
  <View style={styles.featureItem}>
    <Text style={styles.featureIcon}>{icon}</Text>
    <View style={styles.featureContent}>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDescription}>{description}</Text>
    </View>
  </View>
);

interface PackageCardProps {
  package: PurchasesPackage;
  selected: boolean;
  onPress: () => void;
}

const PackageCard: React.FC<PackageCardProps> = ({ package: pkg, selected, onPress }) => {
  const isPopular = pkg.packageType === 'MONTHLY' || pkg.identifier.includes('monthly');

  return (
    <TouchableOpacity
      style={[styles.packageCard, selected && styles.packageCardSelected]}
      onPress={onPress}
    >
      {isPopular && (
        <View style={styles.popularBadge}>
          <Text style={styles.popularBadgeText}>MAIS POPULAR</Text>
        </View>
      )}

      <View style={styles.packageHeader}>
        <Text style={styles.packageTitle}>{pkg.product.title}</Text>
        <View style={styles.checkmark}>
          {selected && <Text style={styles.checkmarkText}>✓</Text>}
        </View>
      </View>

      <Text style={styles.packagePrice}>{pkg.product.priceString}</Text>
      <Text style={styles.packagePeriod}>
        {pkg.packageType === 'ANNUAL' ? 'por ano' : 'por mês'}
      </Text>

      {pkg.product.introPrice && (
        <View style={styles.trialBadge}>
          <Text style={styles.trialText}>
            {pkg.product.introPrice.periodNumberOfUnits} {pkg.product.introPrice.periodUnit}{' '}
            grátis
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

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
    marginTop: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  scrollContent: {
    padding: theme.spacing.xl,
  },
  closeButton: {
    alignSelf: 'flex-end',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: theme.colors.text,
  },
  currentPlanBadge: {
    backgroundColor: theme.colors.accent + '20',
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    alignSelf: 'center',
    marginBottom: theme.spacing.md,
  },
  currentPlanText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.accent,
  },
  hero: {
    alignItems: 'center',
    marginBottom: theme.spacing.xxl,
  },
  heroEmoji: {
    fontSize: 64,
    marginBottom: theme.spacing.md,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  heroSubtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  featuresContainer: {
    marginBottom: theme.spacing.xxl,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
  },
  featureItem: {
    flexDirection: 'row',
    marginBottom: theme.spacing.lg,
    alignItems: 'flex-start',
  },
  featureIcon: {
    fontSize: 24,
    marginRight: theme.spacing.md,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  featureDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  packagesContainer: {
    marginBottom: theme.spacing.xl,
  },
  packagesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  packageCard: {
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    position: 'relative',
  },
  packageCardSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    right: theme.spacing.lg,
    backgroundColor: theme.colors.accent,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  popularBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.colors.backgroundLight,
    letterSpacing: 0.5,
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  packageTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    flex: 1,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: '700',
  },
  packagePrice: {
    fontSize: 32,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  packagePeriod: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  trialBadge: {
    marginTop: theme.spacing.md,
    backgroundColor: theme.colors.success + '20',
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
    alignSelf: 'flex-start',
  },
  trialText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.success,
  },
  noOffersContainer: {
    padding: theme.spacing.xl,
    alignItems: 'center',
  },
  noOffersText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  purchaseButton: {
    marginBottom: theme.spacing.md,
  },
  restoreButton: {
    padding: theme.spacing.md,
    alignItems: 'center',
  },
  restoreButtonText: {
    fontSize: 14,
    color: theme.colors.accent,
    fontWeight: '600',
  },
  terms: {
    fontSize: 11,
    color: theme.colors.textLight,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: theme.spacing.lg,
  },
});
