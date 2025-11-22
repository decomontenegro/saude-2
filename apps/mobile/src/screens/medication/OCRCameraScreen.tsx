import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
// Note: Camera implementation will be completed when expo-camera is properly configured
// For now, using ImagePicker as fallback
import { Card } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { useNavigation } from '@react-navigation/native';
import { Icon } from '../../components/Icon';
import type { HomeStackParamList } from '../../navigation/HomeStack';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

interface OCRCameraScreenProps {
  onBack?: () => void;
  onCapture?: (uri: string) => void;
}

// Base component - no navigation hooks
function OCRCameraScreenBase({
  onBack,
  onCapture,
  loading,
  handlePickFromGallery,
  handleTakePhoto,
  handleBack
}: OCRCameraScreenProps & {
  loading: boolean;
  handlePickFromGallery: () => void;
  handleTakePhoto: () => void;
  handleBack: () => void;
}) {

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Back button */}
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backText}>← Voltar</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Escanear Receita Médica</Text>
        <Text style={styles.subtitle}>
          Escolha uma foto da sua receita para extrair os medicamentos automaticamente
        </Text>

        <View style={styles.options}>
          <TouchableOpacity
            style={styles.optionCard}
            onPress={handleTakePhoto}
            disabled={loading}
          >
            <View style={styles.iconContainer}>
              <Icon name="camera" size={48} color={theme.colors.primary} />
            </View>
            <Text style={styles.optionTitle}>Tirar Foto</Text>
            <Text style={styles.optionDescription}>
              Use a câmera do seu dispositivo
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionCard}
            onPress={handlePickFromGallery}
            disabled={loading}
          >
            <View style={styles.iconContainer}>
              <Icon name="image" size={48} color={theme.colors.primary} />
            </View>
            <Text style={styles.optionTitle}>Escolher da Galeria</Text>
            <Text style={styles.optionDescription}>
              Selecione uma foto já salva
            </Text>
          </TouchableOpacity>
        </View>

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Processando...</Text>
          </View>
        )}

        <Card style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Icon name="info" size={20} color={theme.colors.primary} />
            <Text style={styles.infoTitle}>Dica</Text>
          </View>
          <Text style={styles.infoText}>
            Para melhores resultados:{'\n'}
            • Certifique-se de que a receita está bem iluminada{'\n'}
            • Mantenha a câmera paralela à receita{'\n'}
            • Evite sombras e reflexos
          </Text>
        </Card>
      </View>
    </SafeAreaView>
  );
}

// Guest mode wrapper - no navigation hooks, handles logic internally
function OCRCameraScreenGuest(props: OCRCameraScreenProps) {
  const [loading, setLoading] = useState(false);

  const handlePickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setLoading(true); // Only show loading after image is selected
        const uri = result.assets[0].uri;

        // Small delay to show loading state
        await new Promise(resolve => setTimeout(resolve, 100));

        if (props.onCapture) {
          props.onCapture(uri);
        }
        setLoading(false);
      }
      // If canceled, do nothing - no loading state shown
    } catch (error) {
      setLoading(false);
      Alert.alert('Erro', 'Não foi possível acessar a galeria');
    }
  };

  const handleTakePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setLoading(true); // Only show loading after photo is taken
        const uri = result.assets[0].uri;

        // Small delay to show loading state
        await new Promise(resolve => setTimeout(resolve, 100));

        if (props.onCapture) {
          props.onCapture(uri);
        }
        setLoading(false);
      }
      // If canceled, do nothing - no loading state shown
    } catch (error) {
      setLoading(false);
      Alert.alert(
        'Erro',
        'Não foi possível acessar a câmera. Tente selecionar uma foto da galeria.'
      );
    }
  };

  const handleBack = () => {
    if (props.onBack) {
      props.onBack();
    }
  };

  return (
    <OCRCameraScreenBase
      {...props}
      loading={loading}
      handlePickFromGallery={handlePickFromGallery}
      handleTakePhoto={handleTakePhoto}
      handleBack={handleBack}
    />
  );
}

// Navigation wrapper - uses navigation hooks
function OCRCameraScreenWithNav(props: OCRCameraScreenProps) {
  const navigation = useNavigation<NavigationProp>();
  const [loading, setLoading] = useState(false);

  const handlePickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setLoading(true); // Only show loading after image is selected
        const uri = result.assets[0].uri;

        // Small delay to show loading state before navigation
        await new Promise(resolve => setTimeout(resolve, 100));

        if (props.onCapture) {
          props.onCapture(uri);
        } else {
          navigation.navigate('OCRReview', { imageUri: uri });
        }
        setLoading(false);
      }
      // If canceled, do nothing - no loading state shown
    } catch (error) {
      setLoading(false);
      Alert.alert('Erro', 'Não foi possível acessar a galeria');
    }
  };

  const handleTakePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setLoading(true); // Only show loading after photo is taken
        const uri = result.assets[0].uri;

        // Small delay to show loading state before navigation
        await new Promise(resolve => setTimeout(resolve, 100));

        if (props.onCapture) {
          props.onCapture(uri);
        } else {
          navigation.navigate('OCRReview', { imageUri: uri });
        }
        setLoading(false);
      }
      // If canceled, do nothing - no loading state shown
    } catch (error) {
      setLoading(false);
      Alert.alert(
        'Erro',
        'Não foi possível acessar a câmera. Tente selecionar uma foto da galeria.'
      );
    }
  };

  const handleBack = () => {
    if (props.onBack) {
      props.onBack();
    } else {
      navigation.goBack();
    }
  };

  return (
    <OCRCameraScreenBase
      {...props}
      loading={loading}
      handlePickFromGallery={handlePickFromGallery}
      handleTakePhoto={handleTakePhoto}
      handleBack={handleBack}
    />
  );
}

// Main export - works in both modes
export function OCRCameraScreen(props: OCRCameraScreenProps = {}) {
  const isGuestMode = !!(props.onBack || props.onCapture);

  if (isGuestMode) {
    return <OCRCameraScreenGuest {...props} />;
  }

  return <OCRCameraScreenWithNav {...props} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    padding: theme.spacing.md,
  },
  backButton: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  backText: {
    fontSize: 16,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    lineHeight: 24,
  },
  options: {
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  optionCard: {
    backgroundColor: theme.colors.backgroundLight,
    padding: theme.spacing.xl,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    ...theme.shadows.md,
  },
  iconContainer: {
    marginBottom: theme.spacing.md,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  optionDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    marginVertical: theme.spacing.xl,
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  infoCard: {
    marginTop: theme.spacing.lg,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: theme.spacing.sm,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  infoText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
});

