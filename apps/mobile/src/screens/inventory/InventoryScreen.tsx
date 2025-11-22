import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { theme } from '@health-med/ui';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { trpc } from '../../lib/trpc';
import { Card } from '@health-med/ui';
import { Icon } from '../../components/Icon';

type InventoryTab = 'all' | 'low-stock' | 'expiring';

export function InventoryScreen() {
  const themedStyles = useThemedStyles();
  const [activeTab, setActiveTab] = useState<InventoryTab>('all');
  const [refreshing, setRefreshing] = useState(false);

  // Fetch inventory data
  const { data: overview, refetch: refetchOverview } = trpc.inventory.getOverview.useQuery();
  const { data: lowStock } = trpc.inventory.getLowStock.useQuery();
  const { data: expiring } = trpc.inventory.getExpiring.useQuery({ days: 30 });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetchOverview();
    setRefreshing(false);
  };

  const getStatusColor = (isExpired: boolean, isExpiringSoon: boolean, isLowStock: boolean) => {
    if (isExpired) return themedStyles.colors.error;
    if (isExpiringSoon || isLowStock) return themedStyles.colors.warning;
    return themedStyles.colors.success;
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const getDaysUntilExpiration = (date: Date | null) => {
    if (!date) return null;
    const today = new Date();
    const expDate = new Date(date);
    const diffTime = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const dynamicStyles = {
    title: {
      fontSize: themedStyles.typography.h2.fontSize,
      fontWeight: themedStyles.typography.h2.fontWeight,
      color: themedStyles.colors.text,
    },
    subtitle: {
      fontSize: themedStyles.typography.bodySmall.fontSize,
      color: themedStyles.colors.textSecondary,
      marginTop: 4,
    },
    tabText: {
      fontSize: themedStyles.typography.bodySmall.fontSize,
      fontWeight: '600' as const,
    },
    medicationName: {
      fontSize: themedStyles.typography.body.fontSize,
      fontWeight: '600' as const,
      color: themedStyles.colors.text,
    },
    medicationDosage: {
      fontSize: themedStyles.typography.bodySmall.fontSize,
      color: themedStyles.colors.textSecondary,
      marginTop: 2,
    },
    stockNumber: {
      fontSize: themedStyles.typography.h3.fontSize,
      fontWeight: '700' as const,
    },
    stockLabel: {
      fontSize: themedStyles.typography.caption.fontSize,
      color: themedStyles.colors.textSecondary,
      marginTop: 2,
    },
  };

  const renderMedicationCard = (item: any) => {
    const daysLeft = getDaysUntilExpiration(item.expirationDate);
    const statusColor = getStatusColor(item.isExpired, item.isExpiringSoon, item.isLowStock);

    return (
      <Card key={item.medicationId} style={styles.medicationCard}>
        {/* Header */}
        <View style={styles.cardHeader}>
          <View style={styles.medicationInfo}>
            <Text style={dynamicStyles.medicationName}>{item.medicationName}</Text>
            <Text style={dynamicStyles.medicationDosage}>{item.dosage}</Text>
          </View>

          {/* Status Indicator */}
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
        </View>

        {/* Stock Info */}
        <View style={styles.stockRow}>
          <View style={styles.stockItem}>
            <Text style={[dynamicStyles.stockNumber, { color: statusColor }]}>
              {item.stockQuantity || 0}
            </Text>
            <Text style={dynamicStyles.stockLabel}>Em estoque</Text>
          </View>

          {item.stockAlertThreshold && (
            <View style={styles.stockItem}>
              <Text style={[dynamicStyles.stockNumber, { color: themedStyles.colors.textSecondary }]}>
                {item.stockAlertThreshold}
              </Text>
              <Text style={dynamicStyles.stockLabel}>Alerta</Text>
            </View>
          )}

          {item.batchCount > 0 && (
            <View style={styles.stockItem}>
              <Text style={[dynamicStyles.stockNumber, { color: themedStyles.colors.primary }]}>
                {item.batchCount}
              </Text>
              <Text style={dynamicStyles.stockLabel}>Lotes</Text>
            </View>
          )}
        </View>

        {/* Expiration Info */}
        {item.expirationDate && (
          <View style={styles.expirationRow}>
            <Icon name="calendar" size={16} color={themedStyles.colors.textSecondary} />
            <Text style={[styles.expirationText, { color: themedStyles.colors.textSecondary }]}>
              Validade: {formatDate(item.expirationDate)}
            </Text>
            {daysLeft !== null && daysLeft <= 30 && (
              <View style={[styles.daysBadge, { backgroundColor: statusColor + '20' }]}>
                <Text style={[styles.daysText, { color: statusColor }]}>
                  {daysLeft <= 0 ? 'Vencido' : `${daysLeft}d`}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Alerts */}
        {(item.isLowStock || item.isExpired || item.isExpiringSoon) && (
          <View style={styles.alertsRow}>
            {item.isExpired && (
              <View style={[styles.alertBadge, { backgroundColor: themedStyles.colors.error + '15' }]}>
                <Icon name="alert" size={14} color={themedStyles.colors.error} />
                <Text style={[styles.alertText, { color: themedStyles.colors.error }]}>Vencido</Text>
              </View>
            )}
            {item.isExpiringSoon && !item.isExpired && (
              <View style={[styles.alertBadge, { backgroundColor: themedStyles.colors.warning + '15' }]}>
                <Icon name="clock" size={14} color={themedStyles.colors.warning} />
                <Text style={[styles.alertText, { color: themedStyles.colors.warning }]}>Vence em breve</Text>
              </View>
            )}
            {item.isLowStock && (
              <View style={[styles.alertBadge, { backgroundColor: themedStyles.colors.warning + '15' }]}>
                <Icon name="alert" size={14} color={themedStyles.colors.warning} />
                <Text style={[styles.alertText, { color: themedStyles.colors.warning }]}>Estoque baixo</Text>
              </View>
            )}
          </View>
        )}
      </Card>
    );
  };

  const getFilteredMedications = () => {
    if (!overview) return [];

    switch (activeTab) {
      case 'low-stock':
        return overview.medications.filter(m => m.isLowStock);
      case 'expiring':
        return overview.medications.filter(m => m.isExpiringSoon || m.isExpired);
      default:
        return overview.medications;
    }
  };

  const filteredMedications = getFilteredMedications();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themedStyles.colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={dynamicStyles.title}>Inventário</Text>
          <Text style={dynamicStyles.subtitle}>
            Gerencie o estoque dos seus medicamentos
          </Text>
        </View>

        {/* Alert Summary */}
        {overview && overview.alerts.total > 0 && (
          <View style={styles.alertSummaryContainer}>
            <Card style={[styles.alertSummaryCard, { backgroundColor: themedStyles.colors.warning + '10' }]}>
              <View style={styles.alertSummaryRow}>
                <Icon name="alert" size={24} color={themedStyles.colors.warning} />
                <View style={styles.alertSummaryText}>
                  <Text style={[styles.alertSummaryTitle, { color: themedStyles.colors.text }]}>
                    {overview.alerts.total} alerta{overview.alerts.total > 1 ? 's' : ''}
                  </Text>
                  <Text style={[styles.alertSummarySubtitle, { color: themedStyles.colors.textSecondary }]}>
                    {overview.alerts.lowStock > 0 && `${overview.alerts.lowStock} estoque baixo`}
                    {overview.alerts.lowStock > 0 && overview.alerts.expiringSoon > 0 && ' • '}
                    {overview.alerts.expiringSoon > 0 && `${overview.alerts.expiringSoon} vencendo`}
                    {(overview.alerts.lowStock > 0 || overview.alerts.expiringSoon > 0) && overview.alerts.expired > 0 && ' • '}
                    {overview.alerts.expired > 0 && `${overview.alerts.expired} vencido${overview.alerts.expired > 1 ? 's' : ''}`}
                  </Text>
                </View>
              </View>
            </Card>
          </View>
        )}

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'all' && { backgroundColor: themedStyles.colors.primary },
            ]}
            onPress={() => setActiveTab('all')}
          >
            <Text
              style={[
                dynamicStyles.tabText,
                { color: activeTab === 'all' ? '#FFFFFF' : themedStyles.colors.textSecondary },
              ]}
            >
              Todos ({overview?.medications.length || 0})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'low-stock' && { backgroundColor: themedStyles.colors.warning },
            ]}
            onPress={() => setActiveTab('low-stock')}
          >
            <Text
              style={[
                dynamicStyles.tabText,
                { color: activeTab === 'low-stock' ? '#FFFFFF' : themedStyles.colors.textSecondary },
              ]}
            >
              Baixo ({overview?.alerts.lowStock || 0})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'expiring' && { backgroundColor: themedStyles.colors.error },
            ]}
            onPress={() => setActiveTab('expiring')}
          >
            <Text
              style={[
                dynamicStyles.tabText,
                { color: activeTab === 'expiring' ? '#FFFFFF' : themedStyles.colors.textSecondary },
              ]}
            >
              Vencendo ({(overview?.alerts.expiringSoon || 0) + (overview?.alerts.expired || 0)})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Medication List */}
        <View style={styles.medicationList}>
          {filteredMedications.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Icon name="check" size={48} color={themedStyles.colors.success} />
              <Text style={[styles.emptyTitle, { color: themedStyles.colors.text }]}>
                {activeTab === 'all' ? 'Nenhum medicamento' : 'Tudo certo!'}
              </Text>
              <Text style={[styles.emptySubtitle, { color: themedStyles.colors.textSecondary }]}>
                {activeTab === 'low-stock' && 'Nenhum medicamento com estoque baixo'}
                {activeTab === 'expiring' && 'Nenhum medicamento vencendo'}
                {activeTab === 'all' && 'Adicione medicamentos para começar'}
              </Text>
            </Card>
          ) : (
            filteredMedications.map(renderMedicationCard)
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: theme.spacing.xl,
  },
  header: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  alertSummaryContainer: {
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  alertSummaryCard: {
    padding: theme.spacing.md,
  },
  alertSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  alertSummaryText: {
    flex: 1,
  },
  alertSummaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  alertSummarySubtitle: {
    fontSize: 13,
  },
  tabs: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.backgroundLight,
    alignItems: 'center',
  },
  medicationList: {
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  medicationCard: {
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  medicationInfo: {
    flex: 1,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  stockRow: {
    flexDirection: 'row',
    gap: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: theme.colors.border,
  },
  stockItem: {
    alignItems: 'center',
  },
  expirationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.sm,
  },
  expirationText: {
    flex: 1,
    fontSize: 13,
  },
  daysBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
  },
  daysText: {
    fontSize: 12,
    fontWeight: '600',
  },
  alertsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.sm,
  },
  alertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
  },
  alertText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyCard: {
    padding: theme.spacing.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
});
