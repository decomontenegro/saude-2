import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import { theme } from '@health-med/ui';

export interface BarChartProps {
  data: Array<{ label: string; value: number; total?: number }>;
  width?: number;
  height?: number;
  showLabels?: boolean;
  color?: string;
  showValues?: boolean;
}

export function BarChart({
  data,
  width = 340,
  height = 200,
  showLabels = true,
  color = theme.colors.primary,
  showValues = true,
}: BarChartProps) {
  if (data.length === 0) {
    return (
      <View style={[styles.container, { width, height }]}>
        <Text style={styles.emptyText}>Sem dados disponíveis</Text>
      </View>
    );
  }

  const padding = { top: 20, right: 20, bottom: 40, left: 40 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Find max value
  const maxValue = Math.max(...data.map((d) => d.value));
  const barWidth = chartWidth / data.length - 10;

  // Y-axis labels
  const yAxisLabels = [maxValue, Math.round(maxValue / 2), 0];

  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height}>
        {/* Grid lines */}
        {yAxisLabels.map((value, index) => {
          const y = padding.top + (index / (yAxisLabels.length - 1)) * chartHeight;
          return (
            <Line
              key={index}
              x1={padding.left}
              y1={y}
              x2={width - padding.right}
              y2={y}
              stroke={theme.colors.border}
              strokeWidth="1"
              strokeDasharray="4,4"
            />
          );
        })}

        {/* Y-axis labels */}
        {yAxisLabels.map((value, index) => {
          const y = padding.top + (index / (yAxisLabels.length - 1)) * chartHeight;
          return (
            <SvgText
              key={index}
              x={padding.left - 10}
              y={y + 5}
              fontSize="10"
              fill={theme.colors.textSecondary}
              textAnchor="end"
            >
              {Math.round(value)}
            </SvgText>
          );
        })}

        {/* Bars */}
        {data.map((item, index) => {
          const barHeight = maxValue > 0 ? (item.value / maxValue) * chartHeight : 0;
          const x = padding.left + index * (chartWidth / data.length) + 5;
          const y = padding.top + chartHeight - barHeight;

          return (
            <React.Fragment key={index}>
              <Rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill={color}
                opacity={0.8}
                rx={4}
              />
              {/* Value on top of bar */}
              {showValues && item.value > 0 && (
                <SvgText
                  x={x + barWidth / 2}
                  y={y - 5}
                  fontSize="10"
                  fill={theme.colors.text}
                  textAnchor="middle"
                  fontWeight="bold"
                >
                  {item.value}
                </SvgText>
              )}
            </React.Fragment>
          );
        })}

        {/* X-axis labels */}
        {showLabels &&
          data.map((item, index) => {
            const x = padding.left + index * (chartWidth / data.length) + barWidth / 2 + 5;
            return (
              <SvgText
                key={index}
                x={x}
                y={height - 15}
                fontSize="9"
                fill={theme.colors.textSecondary}
                textAnchor="middle"
              >
                {item.label}
              </SvgText>
            );
          })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
});
