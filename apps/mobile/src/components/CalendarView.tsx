import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { theme } from '@health-med/ui';
import { useThemedStyles } from '../hooks/useThemedStyles';
import { Icon } from './Icon';

interface DayData {
  date: Date;
  adherence: number; // 0-100
  totalDoses: number;
  takenDoses: number;
  missedDoses: number;
  hasData: boolean;
}

interface CalendarViewProps {
  month: Date;
  dayData: Map<string, DayData>;
  onDateSelect: (date: Date) => void;
  selectedDate?: Date;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  month,
  dayData,
  onDateSelect,
  selectedDate,
}) => {
  const themedStyles = useThemedStyles();
  const [currentMonth, setCurrentMonth] = useState(month);

  const getDayKey = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  const getAdherenceColor = (adherence: number) => {
    if (adherence >= 90) return themedStyles.colors.success;
    if (adherence >= 70) return themedStyles.colors.warning;
    if (adherence > 0) return themedStyles.colors.error;
    return themedStyles.colors.textLight;
  };

  // Generate calendar days for the month
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const monthIndex = currentMonth.getMonth();

    // First day of month
    const firstDay = new Date(year, monthIndex, 1);
    const firstDayOfWeek = firstDay.getDay();

    // Last day of month
    const lastDay = new Date(year, monthIndex + 1, 0);
    const daysInMonth = lastDay.getDate();

    // Previous month padding
    const prevMonthLastDay = new Date(year, monthIndex, 0);
    const prevMonthDays = prevMonthLastDay.getDate();

    const days: Array<{ date: Date; isCurrentMonth: boolean }> = [];

    // Add previous month days
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, monthIndex - 1, prevMonthDays - i),
        isCurrentMonth: false,
      });
    }

    // Add current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: new Date(year, monthIndex, i),
        isCurrentMonth: true,
      });
    }

    // Add next month days to fill grid
    const remainingDays = 42 - days.length; // 6 rows * 7 days
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: new Date(year, monthIndex + 1, i),
        isCurrentMonth: false,
      });
    }

    return days;
  }, [currentMonth]);

  const changeMonth = (direction: 'prev' | 'next') => {
    const newMonth = new Date(currentMonth);
    if (direction === 'prev') {
      newMonth.setMonth(newMonth.getMonth() - 1);
    } else {
      newMonth.setMonth(newMonth.getMonth() + 1);
    }
    setCurrentMonth(newMonth);
  };

  const isToday = (date: Date): boolean => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date: Date): boolean => {
    if (!selectedDate) return false;
    return date.toDateString() === selectedDate.toDateString();
  };

  const monthName = currentMonth.toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric'
  });

  const dynamicStyles = {
    monthName: {
      fontSize: themedStyles.typography.h3.fontSize,
      fontWeight: themedStyles.typography.h3.fontWeight,
      color: themedStyles.colors.text,
      textTransform: 'capitalize' as const,
    },
    weekDay: {
      fontSize: themedStyles.typography.caption.fontSize,
      fontWeight: '600' as const,
      color: themedStyles.colors.textSecondary,
      textTransform: 'uppercase' as const,
    },
    dayNumber: {
      fontSize: themedStyles.typography.bodySmall.fontSize,
      fontWeight: '600' as const,
    },
  };

  return (
    <View style={styles.container}>
      {/* Month Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => changeMonth('prev')}
          style={styles.navButton}
        >
          <Icon name="chevronLeft" size={24} color={themedStyles.colors.text} />
        </TouchableOpacity>

        <Text style={dynamicStyles.monthName}>{monthName}</Text>

        <TouchableOpacity
          onPress={() => changeMonth('next')}
          style={styles.navButton}
        >
          <Icon name="chevron-right" size={24} color={themedStyles.colors.text} />
        </TouchableOpacity>
      </View>

      {/* Week Days */}
      <View style={styles.weekDaysRow}>
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((day, index) => (
          <View key={index} style={styles.weekDayCell}>
            <Text style={dynamicStyles.weekDay}>{day}</Text>
          </View>
        ))}
      </View>

      {/* Calendar Grid */}
      <View style={styles.calendarGrid}>
        {calendarDays.map((day, index) => {
          const dayKey = getDayKey(day.date);
          const data = dayData.get(dayKey);
          const adherenceColor = data ? getAdherenceColor(data.adherence) : 'transparent';
          const today = isToday(day.date);
          const selected = isSelected(day.date);

          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayCell,
                !day.isCurrentMonth && styles.dayCellInactive,
                today && { borderColor: themedStyles.colors.primary, borderWidth: 2 },
                selected && { backgroundColor: themedStyles.colors.primary + '20' },
              ]}
              onPress={() => day.isCurrentMonth && onDateSelect(day.date)}
              disabled={!day.isCurrentMonth}
            >
              <Text
                style={[
                  dynamicStyles.dayNumber,
                  {
                    color: day.isCurrentMonth
                      ? themedStyles.colors.text
                      : themedStyles.colors.textLight,
                  },
                  today && { color: themedStyles.colors.primary },
                ]}
              >
                {day.date.getDate()}
              </Text>

              {data && data.hasData && (
                <View style={styles.dotsContainer}>
                  {data.takenDoses > 0 && (
                    <View style={[styles.statusDot, { backgroundColor: themedStyles.colors.success }]} />
                  )}
                  {data.missedDoses > 0 && (
                    <View style={[styles.statusDot, { backgroundColor: themedStyles.colors.error }]} />
                  )}
                </View>
              )}

              {data && data.hasData && (
                <View
                  style={[
                    styles.adherenceBar,
                    { backgroundColor: adherenceColor + '30' }
                  ]}
                >
                  <View
                    style={[
                      styles.adherenceBarFill,
                      {
                        width: `${data.adherence}%`,
                        backgroundColor: adherenceColor,
                      }
                    ]}
                  />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: themedStyles.colors.success }]} />
          <Text style={[styles.legendText, { color: themedStyles.colors.textSecondary }]}>
            Tomadas
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: themedStyles.colors.error }]} />
          <Text style={[styles.legendText, { color: themedStyles.colors.textSecondary }]}>
            Perdidas
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: themedStyles.colors.primary, borderWidth: 2, borderColor: themedStyles.colors.primary }]} />
          <Text style={[styles.legendText, { color: themedStyles.colors.textSecondary }]}>
            Hoje
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  navButton: {
    padding: theme.spacing.xs,
  },
  weekDaysRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing.sm,
  },
  weekDayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: theme.spacing.xs,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.sm,
    marginBottom: 2,
  },
  dayCellInactive: {
    opacity: 0.3,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 2,
  },
  statusDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  adherenceBar: {
    position: 'absolute',
    bottom: 2,
    left: 4,
    right: 4,
    height: 3,
    borderRadius: 1.5,
    overflow: 'hidden',
  },
  adherenceBarFill: {
    height: '100%',
    borderRadius: 1.5,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.lg,
    marginTop: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
  },
});
