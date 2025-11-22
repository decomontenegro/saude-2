import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Text as SvgText, G } from 'react-native-svg';
import { theme } from '@health-med/ui';

export interface PieChartDataItem {
  label: string;
  value: number;
  percentage: number;
  color: string;
}

export interface PieChartProps {
  data: PieChartDataItem[];
  width?: number;
  height?: number;
  showLabels?: boolean;
  showLegend?: boolean;
}

export function PieChart({
  data,
  width = 340,
  height = 280,
  showLabels = true,
  showLegend = true,
}: PieChartProps) {
  if (data.length === 0) {
    return (
      <View style={[styles.container, { width, height }]}>
        <Text style={styles.emptyText}>Sem dados disponíveis</Text>
      </View>
    );
  }

  const chartSize = Math.min(width, height - (showLegend ? 80 : 20));
  const radius = chartSize / 2 - 20;
  const centerX = width / 2;
  const centerY = chartSize / 2 + 10;

  // Calculate total
  const total = data.reduce((sum, item) => sum + item.value, 0);
  if (total === 0) {
    return (
      <View style={[styles.container, { width, height }]}>
        <Text style={styles.emptyText}>Sem dados disponíveis</Text>
      </View>
    );
  }

  // Generate pie slices
  let currentAngle = -90; // Start from top
  const slices = data.map((item) => {
    const sliceAngle = (item.value / total) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sliceAngle;

    // Calculate path
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    const x1 = centerX + radius * Math.cos(startRad);
    const y1 = centerY + radius * Math.sin(startRad);
    const x2 = centerX + radius * Math.cos(endRad);
    const y2 = centerY + radius * Math.sin(endRad);

    const largeArcFlag = sliceAngle > 180 ? 1 : 0;

    const pathData = [
      `M ${centerX} ${centerY}`,
      `L ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      'Z',
    ].join(' ');

    // Calculate label position (middle of slice)
    const labelAngle = (startAngle + endAngle) / 2;
    const labelRad = (labelAngle * Math.PI) / 180;
    const labelRadius = radius * 0.7;
    const labelX = centerX + labelRadius * Math.cos(labelRad);
    const labelY = centerY + labelRadius * Math.sin(labelRad);

    currentAngle = endAngle;

    return {
      path: pathData,
      color: item.color,
      percentage: item.percentage,
      labelX,
      labelY,
      label: item.label,
    };
  });

  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height}>
        {/* Pie slices */}
        {slices.map((slice, index) => (
          <G key={index}>
            <Path d={slice.path} fill={slice.color} opacity={0.9} />
            {/* Percentage label inside slice */}
            {showLabels && slice.percentage >= 5 && (
              <SvgText
                x={slice.labelX}
                y={slice.labelY}
                fontSize="12"
                fill="#FFFFFF"
                textAnchor="middle"
                fontWeight="bold"
              >
                {slice.percentage}%
              </SvgText>
            )}
          </G>
        ))}

        {/* Center circle for donut effect (optional) */}
        <Circle cx={centerX} cy={centerY} r={radius * 0.5} fill="#FFFFFF" />
        <SvgText
          x={centerX}
          y={centerY}
          fontSize="16"
          fill={theme.colors.text}
          textAnchor="middle"
          fontWeight="bold"
        >
          {total}
        </SvgText>
        <SvgText
          x={centerX}
          y={centerY + 18}
          fontSize="10"
          fill={theme.colors.textSecondary}
          textAnchor="middle"
        >
          Total
        </SvgText>
      </Svg>

      {/* Legend */}
      {showLegend && (
        <View style={styles.legend}>
          {data.map((item, index) => (
            <View key={index} style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: item.color }]} />
              <Text style={styles.legendText}>
                {item.label}: {item.value} ({item.percentage}%)
              </Text>
            </View>
          ))}
        </View>
      )}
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
  legend: {
    marginTop: 20,
    width: '100%',
    paddingHorizontal: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    color: theme.colors.text,
  },
});
