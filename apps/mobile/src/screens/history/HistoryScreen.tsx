import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { theme } from '@health-med/ui';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { CalendarView } from '../../components/CalendarView';
import { MedicationTimeline, TimelineEvent } from '../../components/MedicationTimeline';
import { Card } from '@health-med/ui';
import { Icon } from '../../components/Icon';
import { trpc } from '../../lib/trpc';

type ViewMode = 'calendar' | 'timeline' | 'list';
type FilterStatus = 'all' | 'taken' | 'skipped' | 'delayed';

export function HistoryScreen() {
  const themedStyles = useThemedStyles();
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Mock data - in real app, fetch from tRPC
  const mockDayData = useMemo(() => {
    const data = new Map();
    const today = new Date();

    // Generate mock data for last 30 days
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const key = date.toISOString().split('T')[0];

      const adherence = 70 + Math.random() * 30;
      data.set(key, {
        date,
        adherence,
        totalDoses: 4,
        takenDoses: Math.floor((adherence / 100) * 4),
        missedDoses: 4 - Math.floor((adherence / 100) * 4),
        hasData: true,
      });
    }
    return data;
  }, []);

  const mockTimelineEvents: TimelineEvent[] = useMemo(() => {
    return [
      {
        id: '1',
        medicationName: 'Losartana',
        dosage: '50mg',
        time: '08:00',
        status: 'taken',
        scheduledTime: '08:00',
        takenTime: '08:15',
        mood: 1,
        notes: 'Tomado com café da manhã',
      },
      {
        id: '2',
        medicationName: 'Metformina',
        dosage: '850mg',
        time: '12:00',
        status: 'delayed',
        scheduledTime: '12:00',
        takenTime: '13:30',
        mood: 2,
      },
      {
        id: '3',
        medicationName: 'Atorvastatina',
        dosage: '20mg',
        time: '20:00',
        status: 'skipped',
        scheduledTime: '20:00',
        skipReason: 'Esqueci',
      },
      {
        id: '4',
        medicationName: 'Metformina',
        dosage: '850mg',
        time: '20:00',
        status: 'taken',
        scheduledTime: '20:00',
        takenTime: '20:05',
        mood: 1,
      },
    ];
  }, []);

  const filteredEvents = useMemo(() => {
    let filtered = mockTimelineEvents;

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(e => e.status === filterStatus);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(e =>
        e.medicationName.toLowerCase().includes(query) ||
        e.dosage.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [mockTimelineEvents, filterStatus, searchQuery]);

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
    searchInput: {
      fontSize: themedStyles.typography.body.fontSize,
      color: themedStyles.colors.text,
    },
  };

  const renderViewModeToggle = () => (
    <View style={styles.viewModeToggle}>
      <TouchableOpacity
        style={[
          styles.viewModeButton,
          viewMode === 'calendar' && { backgroundColor: themedStyles.colors.primary }
        ]}
        onPress={() => setViewMode('calendar')}
      >
        <Icon
          name="calendar"
          size={20}
          color={viewMode === 'calendar' ? '#FFFFFF' : themedStyles.colors.textSecondary}
        />
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.viewModeButton,
          viewMode === 'timeline' && { backgroundColor: themedStyles.colors.primary }
        ]}
        onPress={() => setViewMode('timeline')}
      >
        <Icon
          name="list"
          size={20}
          color={viewMode === 'timeline' ? '#FFFFFF' : themedStyles.colors.textSecondary}
        />
      </TouchableOpacity>
    </View>
  );

  const renderFilterChips = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filtersContainer}
    >
      {[
        { id: 'all', label: 'Todos', icon: 'list' },
        { id: 'taken', label: 'Tomados', icon: 'check' },
        { id: 'skipped', label: 'Pulados', icon: 'x' },
        { id: 'delayed', label: 'Atrasados', icon: 'clock' },
      ].map((filter) => (
        <TouchableOpacity
          key={filter.id}
          style={[
            styles.filterChip,
            {
              backgroundColor: filterStatus === filter.id
                ? themedStyles.colors.primary
                : themedStyles.colors.backgroundLight
            }
          ]}
          onPress={() => setFilterStatus(filter.id as FilterStatus)}
        >
          <Icon
            name={filter.icon}
            size={16}
            color={filterStatus === filter.id ? '#FFFFFF' : themedStyles.colors.textSecondary}
          />
          <Text
            style={[
              styles.filterChipText,
              {
                color: filterStatus === filter.id ? '#FFFFFF' : themedStyles.colors.textSecondary
              }
            ]}
          >
            {filter.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderStats = () => {
    const selectedDayKey = selectedDate.toISOString().split('T')[0];
    const dayData = mockDayData.get(selectedDayKey);

    if (!dayData) return null;

    return (
      <Card style={styles.statsCard}>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: themedStyles.colors.success }]}>
              {dayData.takenDoses}
            </Text>
            <Text style={[styles.statLabel, { color: themedStyles.colors.textSecondary }]}>
              Tomadas
            </Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: themedStyles.colors.error }]}>
              {dayData.missedDoses}
            </Text>
            <Text style={[styles.statLabel, { color: themedStyles.colors.textSecondary }]}>
              Perdidas
            </Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Text
              style={[
                styles.statValue,
                {
                  color: dayData.adherence >= 90
                    ? themedStyles.colors.success
                    : dayData.adherence >= 70
                    ? themedStyles.colors.warning
                    : themedStyles.colors.error
                }
              ]}
            >
              {dayData.adherence.toFixed(0)}%
            </Text>
            <Text style={[styles.statLabel, { color: themedStyles.colors.textSecondary }]}>
              Adesão
            </Text>
          </View>
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themedStyles.colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={dynamicStyles.title}>Histórico</Text>
            <Text style={dynamicStyles.subtitle}>
              Acompanhe seu progresso e adesão
            </Text>
          </View>
          {renderViewModeToggle()}
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={[styles.searchBar, { backgroundColor: themedStyles.colors.backgroundLight }]}>
            <Icon name="search" size={20} color={themedStyles.colors.textSecondary} />
            <TextInput
              style={[styles.searchInput, dynamicStyles.searchInput]}
              placeholder="Buscar medicamento..."
              placeholderTextColor={themedStyles.colors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Icon name="x" size={20} color={themedStyles.colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Filters */}
        {renderFilterChips()}

        {/* Content based on view mode */}
        {viewMode === 'calendar' && (
          <>
            <Card style={styles.calendarCard}>
              <CalendarView
                month={currentMonth}
                dayData={mockDayData}
                onDateSelect={setSelectedDate}
                selectedDate={selectedDate}
              />
            </Card>

            {renderStats()}

            {/* Selected Day Timeline */}
            <View style={styles.timelineSection}>
              <Text style={[styles.sectionTitle, { color: themedStyles.colors.text }]}>
                Eventos do Dia
              </Text>
              <Card style={styles.timelineCard}>
                <MedicationTimeline
                  events={filteredEvents}
                  date={selectedDate}
                />
              </Card>
            </View>
          </>
        )}

        {viewMode === 'timeline' && (
          <View style={styles.timelineSection}>
            <Card style={styles.timelineCard}>
              <MedicationTimeline
                events={filteredEvents}
                date={selectedDate}
              />
            </Card>
          </View>
        )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  headerText: {
    flex: 1,
  },
  viewModeToggle: {
    flexDirection: 'row',
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.borderRadius.md,
    padding: 2,
  },
  viewModeButton: {
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
  },
  searchContainer: {
    paddingHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 4,
  },
  filtersContainer: {
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  calendarCard: {
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  statsCard: {
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    padding: theme.spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    backgroundColor: theme.colors.border,
  },
  timelineSection: {
    paddingHorizontal: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: theme.spacing.md,
  },
  timelineCard: {
    minHeight: 200,
  },
});
