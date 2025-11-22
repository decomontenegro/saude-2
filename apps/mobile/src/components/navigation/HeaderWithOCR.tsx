import React from 'react';
import { TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Icon } from '../Icon';
import { theme } from '@health-med/ui';
import type { HomeStackParamList } from '../../navigation/HomeStack';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

interface HeaderWithOCRProps {
  /**
   * Se true, oculta o botão OCR (útil para telas de OCR)
   */
  hideOCR?: boolean;
}

/**
 * Componente de botão OCR para usar no headerRight das telas
 * 
 * @example
 * <Stack.Screen
 *   name="Planner"
 *   component={PlannerScreen}
 *   options={{
 *     title: 'Meus Medicamentos',
 *     headerRight: () => <HeaderWithOCR />,
 *   }}
 * />
 */
export function HeaderWithOCR({ hideOCR = false }: HeaderWithOCRProps) {
  const navigation = useNavigation<NavigationProp>();

  if (hideOCR) {
    return null;
  }

  const handlePress = () => {
    navigation.navigate('OCRCamera');
  };

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={handlePress}
      activeOpacity={0.7}
      accessibilityLabel="Escanear receita médica"
      accessibilityHint="Abre a câmera para escanear uma receita médica"
    >
      <Icon name="camera" size={24} color={theme.colors.primary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    marginRight: Platform.OS === 'ios' ? 0 : 8,
    padding: 8,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 44,
    minHeight: 44,
  },
});


