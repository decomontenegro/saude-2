import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Line, Text as SvgText } from 'react-native-svg';
import { theme } from '@health-med/ui';

export interface LineChartProps {
  data: Array<{ label: string; value: number }>;
  width?: number;
  height?: number;
  showDots?: boolean;
  showLabels?: boolean;
  color?: string;
  fillArea?: boolean;
}

export function LineChart({
  data,
  width = 340,
  height = 200,
  showDots = true,
  showLabels = true,
  color = theme.colors.primary,
  fillArea = true,
}: LineChartProps) {
  if (data.length === 0) {
    return (
      <View style={[styles.container, { width, height }]}>
        <Text style={styles.emptyText}>Sem dados disponíveis</Text>
      </View>
    );
  }

  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Find min and max values
  const values = data.map((d) => d.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const valueRange = maxValue - minValue || 1; // Avoid division by zero

  // Generate points
  const points = data.map((item, index) => {
    const x = padding.left + (index / (data.length - 1 || 1)) * chartWidth;
    const y = padding.top + chartHeight - ((item.value - minValue) / valueRange) * chartHeight;
    return { x, y, label: item.label, value: item.value };
  });

  // Generate line path
  const linePath = points
    .map((point, index) => {
      if (index === 0) {
        return `M ${point.x} ${point.y}`;
      }
      // Use smooth curves (cubic bezier)
      const prevPoint = points[index - 1];
      const controlX = (prevPoint.x + point.x) / 2;
      return `Q ${controlX} ${prevPoint.y}, ${controlX} ${(prevPoint.y + point.y) / 2} Q ${controlX} ${point.y}, ${point.x} ${point.y}`;
    })
    .join(' ');

  // Generate area path (filled under the line)
  const areaPath = fillArea
    ? `${linePath} L ${points[points.length - 1].x} ${padding.top + chartHeight} L ${points[0].x} ${padding.top + chartHeight} Z`
    : '';

  // Y-axis labels
  const yAxisLabels = [maxValue, Math.round((maxValue + minValue) / 2), minValue];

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
              {Math.round(value)}%
            </SvgText>
          );
        })}

        {/* Area fill */}
        {fillArea && (
          <Path
            d={areaPath}
            fill={color}
            fillOpacity="0.15"
          />
        )}

        {/* Line */}
        <Path
          d={linePath}
          stroke={color}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {showDots &&
          points.map((point, index) => (
            <Circle
              key={index}
              cx={point.x}
              cy={point.y}
              r="5"
              fill="#FFFFFF"
              stroke={color}
              strokeWidth="3"
            />
          ))}

        {/* X-axis labels */}
        {showLabels &&
          points.map((point, index) => {
            // Show every other label to avoid crowding
            if (data.length > 10 && index % 2 !== 0) return null;
            return (
              <SvgText
                key={index}
                x={point.x}
                y={height - 10}
                fontSize="9"
                fill={theme.colors.textSecondary}
                textAnchor="middle"
              >
                {point.label}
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
