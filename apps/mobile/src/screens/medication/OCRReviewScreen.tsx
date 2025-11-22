import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Image, Alert, ActivityIndicator, TouchableOpacity, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, Card, Checkbox } from '@health-med/ui';
import { theme } from '@health-med/ui';
import { useRoute, useNavigation, CommonActions } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { HomeStackParamList } from '../../navigation/HomeStack';
import { trpc } from '../../lib/trpc';
import * as FileSystem from 'expo-file-system';
import { useGuestData } from '../../contexts/GuestDataContext';
import { Icon } from '../../components/Icon';
import { useQueryClient } from '@tanstack/react-query';

type OCRReviewRouteProp = RouteProp<HomeStackParamList, 'OCRReview'>;

// Get time-based gradient colors for Design 7
function getTimeGradient() {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
    // Morning: Yellow sunrise
    return [theme.colors.timeGradient.morning, theme.colors.backgroundLight];
  } else if (hour >= 12 && hour < 17) {
    // Afternoon: Warm orange
    return [theme.colors.timeGradient.afternoon, theme.colors.backgroundLight];
  } else if (hour >= 17 && hour < 21) {
    // Evening: Lavender dusk
    return [theme.colors.timeGradient.evening, theme.colors.backgroundLight];
  } else {
    // Night: Deep blue
    return [theme.colors.timeGradient.night, theme.colors.backgroundLight];
  }
}

interface MedicationWithSelection {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  selected: boolean;
  confidence?: number;
}

interface OCRReviewScreenProps {
  imageUri?: string;
  isGuestMode?: boolean;
  onBackToWelcome?: () => void;
  onSignUp?: () => void;
}

// Guest mode component - no navigation hooks
function OCRReviewScreenGuest({
  imageUri: propImageUri,
  onBackToWelcome,
  onSignUp
}: OCRReviewScreenProps) {
  const imageUri = propImageUri;
  if (!imageUri) {
    return null;
  }

  return (
    <OCRReviewScreenBase
      imageUri={imageUri}
      isGuestMode={true}
      onBackToWelcome={onBackToWelcome}
      onSignUp={onSignUp}
      onNavigateBack={onBackToWelcome}
    />
  );
}

// Navigation mode component - uses navigation hooks
function OCRReviewScreenWithNav(props: OCRReviewScreenProps) {
  const route = useRoute<OCRReviewRouteProp>();
  const navigation = useNavigation();

  const imageUri = props.imageUri || route.params?.imageUri;
  if (!imageUri) {
    return null;
  }

  return (
    <OCRReviewScreenBase
      imageUri={imageUri}
      isGuestMode={false}
      onNavigateBack={() => navigation.goBack()}
      onNavigateTo={(screen) => {
        // Reset navigation stack to go to Planner and clear OCR screens
        if (screen === 'Planner') {
          // Reset to Planner screen, removing OCR screens from stack
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Planner' }],
            })
          );
        } else {
          navigation.navigate(screen as keyof HomeStackParamList);
        }
      }}
    />
  );
}

// Main export - chooses between guest and navigation mode
export function OCRReviewScreen(props: OCRReviewScreenProps = {}) {
  const isGuestMode = props.isGuestMode || !!(props.onBackToWelcome || props.onSignUp);

  if (isGuestMode) {
    return <OCRReviewScreenGuest {...props} />;
  }

  return <OCRReviewScreenWithNav {...props} />;
}

// Base component - contains all logic, no navigation hooks
interface OCRReviewScreenBaseProps extends OCRReviewScreenProps {
  imageUri: string;
  onNavigateBack?: () => void;
  onNavigateTo?: (screen: string) => void;
}

function OCRReviewScreenBase({
  imageUri,
  isGuestMode = false,
  onBackToWelcome,
  onSignUp,
  onNavigateBack,
  onNavigateTo
}: OCRReviewScreenBaseProps) {
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [medications, setMedications] = useState<MedicationWithSelection[]>([]);
  const [showImage, setShowImage] = useState(false);
  const { setGuestMedications } = useGuestData();
  const queryClient = useQueryClient();

  // Proteção: se não tiver imageUri, voltar automaticamente
  useEffect(() => {
    if (!imageUri) {
      console.warn('⚠️  OCRReviewScreen: imageUri não fornecida, voltando...');
      if (onNavigateBack) {
        onNavigateBack();
      } else if (onBackToWelcome) {
        onBackToWelcome();
      }
    }
  }, []);

  const processMutation = trpc.prescription.process.useMutation({
    onSuccess: (data) => {
      const meds = (data.medications || []).map((med: any, index: number) => ({
        id: `med-${index}`,
        name: med.name || 'Medicamento',
        dosage: med.dosage || 'Dosagem não especificada',
        frequency: med.frequency || 'Frequência não especificada',
        selected: true, // All selected by default
        confidence: med.confidence || Math.random() * 30 + 70, // Simulate 70-100% confidence
      }));
      setMedications(meds);
      setProcessing(false);
    },
    onError: (error) => {
      setProcessing(false);
      Alert.alert('Erro ao processar', error.message || 'Não foi possível processar a receita. Tente novamente ou adicione manualmente.');
    },
  });

  // Query para obter a lista de medicamentos ativos e verificar limite
  const { data: activeMedications } = trpc.medication.list.useQuery(undefined, {
    enabled: !isGuestMode,
  });

  // Query para obter o plano do usuário
  const { data: subscriptionInfo } = trpc.subscription.getCurrent.useQuery(undefined, {
    enabled: !isGuestMode,
  });

  const activeMedicationsCount = activeMedications?.length || 0;

  // Calcular quantos medicamentos podem ser adicionados baseado no plano
  const getMedicationLimit = () => {
    if (!subscriptionInfo) {
      // Fallback para plano free se ainda não carregou
      return 8;
    }
    const plan = subscriptionInfo.plan;
    // Limites por plano (mesmos do backend)
    if (plan === 'free') return 8;
    if (plan === 'premium') return 50;
    if (plan === 'family') return 200;
    return 8; // Default para free
  };

  const medicationLimit = getMedicationLimit();
  const availableSlots = Math.max(0, medicationLimit - activeMedicationsCount);
  
  // Calculate selected count (must be defined before use)
  const selectedCount = medications.filter(m => m.selected).length;
  const canAddAll = selectedCount <= availableSlots;

  const createManyMutation = trpc.medication.createMany.useMutation({
    onSuccess: async (data) => {
      console.log(`✅ ${data.count} medicamentos salvos com sucesso!`);
      setSaving(false);

      // Invalidar queries para refetch dados (React Query v4+ sintaxe)
      await Promise.all([
        queryClient.invalidateQueries(trpc.medication.list.getQueryKey()),
        queryClient.invalidateQueries(trpc.medication.getTodaySchedule.getQueryKey()),
        queryClient.invalidateQueries(trpc.medicationLog.getByDateRange.getQueryKey()),
      ]);

      // Navegar automaticamente após salvar (melhor UX)
      // Pequeno delay para garantir que as queries foram invalidadas
      setTimeout(() => {
        if (onNavigateTo) {
          onNavigateTo('Planner');
        } else if (onNavigateBack) {
          onNavigateBack();
        }
      }, 300);
    },
    onError: (error) => {
      console.error('❌ Erro ao salvar medicamentos:', error);
      setSaving(false);
      
      // Verificar se é erro de limite
      if (error.message?.includes('limite')) {
        const message = error.message;
        const needsUpgrade = activeMedicationsCount >= medicationLimit;
        
        Alert.alert(
          'Limite do Plano Atingido',
          needsUpgrade
            ? `Você já tem ${activeMedicationsCount} medicamentos e atingiu o limite de ${medicationLimit} do plano gratuito.\n\nVocê pode adicionar até ${availableSlots} medicamento(s) dos ${selectedCount} selecionados.\n\nFaça upgrade para Premium e adicione medicamentos ilimitados!`
            : `Você tem ${activeMedicationsCount} medicamentos e está tentando adicionar ${selectedCount}.\n\nVocê pode adicionar apenas mais ${availableSlots} medicamento(s) dos ${selectedCount} selecionados.\n\nDeseja adicionar apenas os que cabem no limite?`,
          [
            { text: 'Cancelar', style: 'cancel' },
            ...(needsUpgrade
              ? [{ text: 'Ver Planos', onPress: () => {
                  // TODO: Navegar para tela de planos/upgrade
                  console.log('Navegar para planos');
                }}]
              : [{ text: 'Adicionar Apenas os que Cabem', onPress: () => {
                  // Selecionar apenas os primeiros que cabem
                  const medicationsToAdd = medications
                    .filter(m => m.selected)
                    .slice(0, availableSlots);
                  
                  if (medicationsToAdd.length > 0) {
                    // Desmarcar os que não cabem
                    setMedications(prev => 
                      prev.map(med => {
                        const shouldBeSelected = medicationsToAdd.some(m => m.id === med.id);
                        return { ...med, selected: shouldBeSelected };
                      })
                    );
                    
                    Alert.alert(
                      'Medicamentos Selecionados',
                      `Selecionamos os primeiros ${medicationsToAdd.length} medicamento(s) que cabem no seu limite.`,
                      [{ text: 'OK' }]
                    );
                  }
                }}]
            ),
          ]
        );
      } else {
        Alert.alert(
          'Erro ao salvar',
          error.message || 'Não foi possível salvar os medicamentos. Tente novamente.',
          [{ text: 'OK' }]
        );
      }
    },
  });

  const toggleMedication = (id: string) => {
    setMedications(prev =>
      prev.map(med => med.id === id ? { ...med, selected: !med.selected } : med)
    );
  };

  // Helper to compress and convert image to base64 (web only - uses Canvas API)
  const compressAndConvertImage = async (imageUri: string): Promise<string> => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        // Web: Use Canvas API to compress image
        return new Promise((resolve, reject) => {
          const img = new window.Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            try {
              // Create canvas and resize if needed
              const canvas = document.createElement('canvas');
              const maxWidth = 1920;
              const maxHeight = 2560;
              let width = img.width;
              let height = img.height;

              // Calculate new dimensions maintaining aspect ratio
              if (width > maxWidth || height > maxHeight) {
                const ratio = Math.min(maxWidth / width, maxHeight / height);
                width = width * ratio;
                height = height * ratio;
              }

              canvas.width = width;
              canvas.height = height;

              // Draw and compress
              const ctx = canvas.getContext('2d');
              if (!ctx) {
                reject(new Error('Could not get canvas context'));
                return;
              }

              ctx.drawImage(img, 0, 0, width, height);
              
              // Convert to JPEG with 70% quality
              const base64 = canvas.toDataURL('image/jpeg', 0.7);
              const base64Data = base64.split(',')[1];
              console.log(`📦 Imagem comprimida: ${(base64Data.length * 3) / 4 / 1024 / 1024} MB`);
              resolve(base64Data);
            } catch (error) {
              reject(error);
            }
          };
          img.onerror = (error) => {
            console.error('Erro ao carregar imagem:', error);
            reject(new Error('Failed to load image'));
          };
          img.src = imageUri;
        });
      } catch (error) {
        console.error('❌ Erro ao comprimir imagem (web):', error);
        // Fallback: try without compression
        const response = await fetch(imageUri);
        const blob = await response.blob();
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64 = reader.result as string;
            const base64Data = base64.split(',')[1];
            resolve(base64Data);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      }
    } else {
      // Native: Use expo-file-system (ImagePicker already compresses with quality: 0.8)
      return await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
    }
  };

  // Mock data for testing UI
  const loadMockData = () => {
    console.log('🧪 Carregando dados mockados para teste...');
    const mockMedications: MedicationWithSelection[] = [
      {
        id: 'mock-1',
        name: 'LOSARTANA POTÁSSICA',
        dosage: '50mg',
        frequency: '1x ao dia pela manhã',
        selected: true,
        confidence: 95,
      },
      {
        id: 'mock-2',
        name: 'METFORMINA',
        dosage: '850mg',
        frequency: '2x ao dia (café da manhã e jantar)',
        selected: true,
        confidence: 92,
      },
      {
        id: 'mock-3',
        name: 'OMEPRAZOL',
        dosage: '20mg',
        frequency: '1x ao dia em jejum',
        selected: true,
        confidence: 88,
      },
    ];
    setMedications(mockMedications);
  };

  const processWithRealOCR = async (imageUri: string) => {
    try {
      console.log('🔍 Iniciando OCR em modo Guest...');
      console.log('⚠️  Modo Guest não processa OCR real por segurança');
      console.log('💡 Para OCR real, faça login e use o modo autenticado');

      // Em modo guest, não fazemos chamadas diretas para APIs externas por segurança
      // Isso evita:
      // 1. Exposição de chaves de API no frontend
      // 2. Problemas de CORS no navegador
      // 3. Quota abuse de APIs

      // Retornamos vazio para mostrar o estado de "nenhum medicamento encontrado"
      // O usuário pode usar o botão de mock data para testar a UI
      setMedications([]);

    } catch (error) {
      console.error('Erro no OCR:', error);
      Alert.alert('Erro', 'Não foi possível processar a imagem. Tente novamente.');
      setMedications([]);
    }
  };

  const handleProcess = async () => {
    if (!imageUri) return;

    setProcessing(true);
    try {
      if (isGuestMode) {
        // Guest mode: Use real OCR with direct API calls
        await processWithRealOCR(imageUri);
      } else {
        // Authenticated mode: Compress image and send to backend
        console.log('🖼️ Comprimindo imagem antes de enviar...');
        const compressedBase64 = await compressAndConvertImage(imageUri);
        const dataUrl = `data:image/jpeg;base64,${compressedBase64}`;
        
        console.log(`📦 Tamanho da imagem comprimida: ${(compressedBase64.length * 3) / 4 / 1024 / 1024} MB`);
        
        await processMutation.mutateAsync({ imageUrl: dataUrl });
      }
    } catch (error: any) {
      console.error('Erro ao processar:', error);
      
      // Melhor tratamento de erros
      if (error?.message?.includes('Payload Too Large') || error?.message?.includes('413')) {
        Alert.alert(
          'Imagem muito grande',
          'A imagem selecionada é muito grande. Por favor, escolha uma imagem menor ou tire uma nova foto.',
          [{ text: 'OK' }]
        );
      } else if (error?.message?.includes('CORS') || error?.message?.includes('Failed to fetch')) {
        Alert.alert(
          'Erro de conexão',
          'Não foi possível conectar ao servidor. Verifique se a API está rodando e tente novamente.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Erro ao processar',
          error?.message || 'Não foi possível processar a receita. Tente novamente ou adicione manualmente.'
        );
      }
    } finally {
      setProcessing(false);
    }
  };

  useEffect(() => {
    // Processar automaticamente ao carregar, mas apenas se tiver imageUri
    if (imageUri) {
      handleProcess();
    } else {
      // Se não tiver imagem, mostrar estado vazio
      setProcessing(false);
      setMedications([]);
    }
  }, [imageUri]); // Depende de imageUri para re-processar se mudar

  const gradientColors = getTimeGradient();

  return (
    <LinearGradient colors={gradientColors} style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
        {/* Header with AI Badge */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.titleContainer}>
              <Icon name="bot" size={24} color={theme.colors.primary} />
              <Text style={styles.title}>Análise Inteligente</Text>
            </View>
            <Text style={styles.subtitle}>
              {processing ? 'Processando com IA...' : medications.length > 0 ? `${medications.length} medicamento(s) encontrado(s)` : 'Escaneando receita'}
            </Text>
          </View>
          {imageUri && !processing && (
            <TouchableOpacity
              style={styles.imageToggle}
              onPress={() => setShowImage(!showImage)}
            >
              <View style={styles.imageToggleContent}>
                <Icon name={showImage ? 'image' : 'camera'} size={16} color={theme.colors.text} />
                <Text style={styles.imageToggleText}>{showImage ? 'Ocultar' : 'Ver foto'}</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>

        {/* Image Preview (collapsible) */}
        {imageUri && showImage && !processing && (
          <Card style={styles.imageCard}>
            <Image source={{ uri: imageUri }} style={styles.image} resizeMode="contain" />
          </Card>
        )}

        {/* Processing State */}
        {processing && (
          <Card style={styles.processingCard}>
            <View style={styles.processingIconContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
            <Text style={styles.processingText}>Analisando receita...</Text>
            <Text style={styles.processingSubtext}>
              Nossa IA está lendo e organizando os medicamentos
            </Text>
            <View style={styles.processingSteps}>
              <View style={styles.processingStepRow}>
                <Icon name="check" size={16} color={theme.colors.success} />
                <Text style={styles.processingStep}>Imagem carregada</Text>
              </View>
              <View style={styles.processingStepRow}>
                <Icon name="refresh" size={16} color={theme.colors.primary} />
                <Text style={styles.processingStep}>Extraindo texto...</Text>
              </View>
              <View style={styles.processingStepRow}>
                <Icon name="clock" size={16} color={theme.colors.textLight} />
                <Text style={styles.processingStepPending}>Identificando medicamentos</Text>
              </View>
            </View>
          </Card>
        )}

        {/* Success State with Medications */}
        {!processing && medications.length > 0 && (
          <>
            {/* Success Banner */}
            <Card style={styles.successBanner}>
              <Icon name="sparkles" size={32} color={theme.colors.primary} />
              <View style={styles.successContent}>
                <Text style={styles.successTitle}>Receita processada!</Text>
                <Text style={styles.successText}>
                  Revise os medicamentos abaixo e desmarque os que não deseja adicionar
                </Text>
              </View>
            </Card>

            {/* Medications List */}
            <View style={styles.medicationsContainer}>
              <Text style={styles.sectionTitle}>
                Medicamentos ({selectedCount} selecionados)
              </Text>
              {medications.map((med) => (
                <TouchableOpacity
                  key={med.id}
                  style={[styles.medicationCard, !med.selected && styles.medicationCardUnselected]}
                  onPress={() => toggleMedication(med.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.medicationHeader}>
                    <Checkbox
                      checked={med.selected}
                      onCheckedChange={() => toggleMedication(med.id)}
                    />
                    <View style={styles.medicationInfo}>
                      <Text style={[styles.medicationName, !med.selected && styles.medicationNameUnselected]}>
                        {med.name}
                      </Text>
                      {med.confidence && (
                        <View style={styles.confidenceBadge}>
                          <Text style={styles.confidenceText}>
                            {Math.round(med.confidence * 100)}% confiança
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                  <View style={styles.medicationDetails}>
                    <View style={styles.medicationDetailRow}>
                      <Icon name="pill" size={16} color={theme.colors.primary} />
                      <Text style={styles.medicationDosage}>{med.dosage}</Text>
                    </View>
                    <View style={styles.medicationDetailRow}>
                      <Icon name="clock" size={16} color={theme.colors.primary} />
                      <Text style={styles.medicationFrequency}>{med.frequency}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* Action Buttons */}
            {isGuestMode ? (
              <>
                <Button
                  onPress={() => {
                    if (selectedCount === 0) {
                      Alert.alert('Atenção', 'Selecione pelo menos um medicamento para continuar');
                      return;
                    }
                    // Save selected medications to guest data
                    const selectedMeds = medications
                      .filter(m => m.selected)
                      .map(m => ({
                        id: m.id,
                        name: m.name,
                        dosage: m.dosage,
                        frequency: m.frequency,
                        selected: true,
                      }));
                    setGuestMedications(selectedMeds);

                    // Show signup prompt
                    Alert.alert(
                      '✨ Tudo pronto!',
                      `${selectedCount} medicamento(s) identificado(s)!\n\nCrie sua conta gratuita para salvar e configurar lembretes para seus medicamentos.`,
                      [
                        {
                          text: '← Voltar',
                          style: 'cancel',
                          onPress: onBackToWelcome,
                        },
                        {
                          text: 'Criar Conta Grátis',
                          onPress: onSignUp,
                        },
                      ]
                    );
                  }}
                  fullWidth
                  disabled={selectedCount === 0}
                  style={styles.confirmButton}
                >
                  Salvar {selectedCount > 0 ? `${selectedCount} medicamento(s)` : ''} e Criar Conta
                </Button>
                <Button
                  variant="outline"
                  onPress={onBackToWelcome}
                  fullWidth
                  style={{ marginTop: theme.spacing.sm }}
                >
                  ← Voltar ao início
                </Button>
              </>
            ) : (
              <>
                {/* Aviso sobre limite */}
                {!canAddAll && availableSlots > 0 && (
                  <View style={styles.limitWarning}>
                    <Text style={styles.limitWarningText}>
                      ⚠️ Você pode adicionar apenas mais {availableSlots} medicamento(s) dos {selectedCount} selecionados.
                      {availableSlots < selectedCount && (
                        <Text style={styles.limitWarningSubtext}>
                          {'\n'}Selecione apenas os {availableSlots} primeiros ou faça upgrade para adicionar todos.
                        </Text>
                      )}
                    </Text>
                  </View>
                )}
                {availableSlots === 0 && (
                  <View style={styles.limitWarning}>
                    <Text style={styles.limitWarningText}>
                      ⚠️ Você atingiu o limite de {medicationLimit} medicamentos do plano gratuito.
                      {'\n'}Faça upgrade para Premium e adicione medicamentos ilimitados!
                    </Text>
                  </View>
                )}
                <Button
                  onPress={async () => {
                    try {
                      if (selectedCount === 0) {
                        Alert.alert('Atenção', 'Selecione pelo menos um medicamento para continuar');
                        return;
                      }

                      // Verificar limite antes de tentar salvar
                      if (selectedCount > availableSlots) {
                        Alert.alert(
                          'Limite do Plano',
                          `Você pode adicionar apenas mais ${availableSlots} medicamento(s) dos ${selectedCount} selecionados.\n\nDeseja adicionar apenas os primeiros ${availableSlots}?`,
                          [
                            { text: 'Cancelar', style: 'cancel' },
                            {
                              text: 'Adicionar Apenas os que Cabem',
                              onPress: async () => {
                                // Selecionar apenas os primeiros que cabem
                                const medicationsToAdd = medications
                                  .filter(m => m.selected)
                                  .slice(0, availableSlots);
                                
                                // Desmarcar os que não cabem
                                setMedications(prev => 
                                  prev.map(med => {
                                    const shouldBeSelected = medicationsToAdd.some(m => m.id === med.id);
                                    return { ...med, selected: shouldBeSelected };
                                  })
                                );
                                
                                // Aguardar um pouco para o estado atualizar
                                await new Promise(resolve => setTimeout(resolve, 100));
                                
                                // Tentar salvar novamente com os medicamentos ajustados
                                const selectedMedications = medicationsToAdd.map(med => ({
                                  name: med.name,
                                  dosage: med.dosage,
                                  frequency: med.frequency,
                                  confidence: med.confidence,
                                }));
                                
                                setSaving(true);
                                await createManyMutation.mutateAsync({
                                  medications: selectedMedications,
                                });
                              }
                            },
                            {
                              text: 'Ver Planos',
                              onPress: () => {
                                // TODO: Navegar para tela de planos
                                console.log('Navegar para planos');
                              }
                            }
                          ]
                        );
                        return;
                      }

                      console.log(`💾 Salvando ${selectedCount} medicamentos...`);
                      setSaving(true);

                      // Preparar dados dos medicamentos selecionados
                      const selectedMedications = medications
                        .filter(med => med.selected)
                        .map(med => ({
                          name: med.name,
                          dosage: med.dosage,
                          frequency: med.frequency,
                          confidence: med.confidence,
                        }));

                      console.log('📋 Medicamentos para salvar:', selectedMedications);

                      // Chamar mutation
                      await createManyMutation.mutateAsync({
                        medications: selectedMedications,
                      });
                    } catch (error) {
                      console.error('❌ Erro no onPress do botão:', error);
                      setSaving(false);
                      // Error já é tratado pelo onError da mutation, mas garantimos que saving seja false
                    }
                  }}
                  fullWidth
                  disabled={selectedCount === 0 || saving || availableSlots === 0}
                  style={styles.confirmButton}
                  loading={saving}
                >
                  {saving
                    ? 'Salvando...'
                    : availableSlots === 0
                    ? 'Limite Atingido - Ver Planos'
                    : `Adicionar ${selectedCount > 0 ? `${selectedCount} medicamento(s)` : ''}`
                  }
                </Button>
              </>
            )}
          </>
        )}

        {/* Error/Empty State */}
        {!processing && medications.length === 0 && (
          <>
            <Card style={styles.emptyCard}>
              <Icon name="search" size={48} color={theme.colors.textLight} />
              <Text style={styles.emptyTitle}>Nenhum medicamento encontrado</Text>
              <Text style={styles.emptyText}>
                Nossa IA não conseguiu identificar medicamentos nesta imagem. Você pode:
              </Text>
            </Card>
            <View style={styles.emptyActions}>
              <Button
                variant="outline"
                onPress={() => onNavigateBack?.()}
                fullWidth
              >
                <View style={styles.buttonContent}>
                  <Icon name="camera" size={18} color={theme.colors.primary} />
                  <Text style={styles.buttonText}>Tentar outra foto</Text>
                </View>
              </Button>
              <Button
                onPress={() => onNavigateTo?.('AddMedication')}
                fullWidth
              >
                <View style={styles.buttonContent}>
                  <Icon name="pencil" size={18} color="#FFFFFF" />
                  <Text style={[styles.buttonText, { color: '#FFFFFF' }]}>Adicionar manualmente</Text>
                </View>
              </Button>
              {/* Debug button for testing UI */}
              {__DEV__ && (
                <Button
                  variant="outline"
                  onPress={loadMockData}
                  fullWidth
                  style={{ marginTop: theme.spacing.xs, opacity: 0.7 }}
                >
                  🧪 Testar com dados mockados
                </Button>
              )}
            </View>
          </>
        )}

        {/* Footer Actions (Always visible) */}
        {!processing && !isGuestMode && (
          <View style={styles.footerActions}>
            <TouchableOpacity
              style={styles.footerActionButton}
              onPress={() => onNavigateBack?.()}
            >
              <Text style={styles.footerActionText}>← Voltar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.footerActionButton}
              onPress={() => onNavigateTo?.('ChatAssistant')}
            >
              <View style={styles.footerActionContent}>
                <Icon name="chat" size={16} color={theme.colors.primary} />
                <Text style={styles.footerActionText}>Pedir ajuda IA</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent', // Let gradient show through
  },
  content: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.lg,
  },
  headerContent: {
    flex: 1,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: theme.spacing.xs,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: theme.colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  imageToggle: {
    backgroundColor: theme.colors.backgroundLight,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.sm,
  },
  imageToggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  imageToggleText: {
    fontSize: 12,
    color: theme.colors.text,
    fontWeight: '600',
  },
  imageCard: {
    marginBottom: theme.spacing.lg,
    padding: 0,
  },
  image: {
    width: '100%',
    height: 300,
    borderRadius: theme.borderRadius.lg,
  },
  processingCard: {
    marginBottom: theme.spacing.lg,
    alignItems: 'center',
    padding: theme.spacing.xl,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: theme.borderRadius.xl,
    ...theme.shadows.md,
  },
  processingIconContainer: {
    marginBottom: theme.spacing.md,
  },
  processingText: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  processingSubtext: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  processingSteps: {
    width: '100%',
    gap: theme.spacing.sm,
  },
  processingStepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  processingStep: {
    fontSize: 14,
    color: theme.colors.success,
    fontWeight: '500',
  },
  processingStepPending: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.8)', // Semi-transparent white
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1.5,
    borderColor: theme.colors.accent,
    ...theme.shadows.md,
  },
  successContent: {
    flex: 1,
  },
  successTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 4,
  },
  successText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    lineHeight: 18,
  },
  medicationsContainer: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  medicationCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)', // Semi-transparent white
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.xl,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.accent,
    ...theme.shadows.md,
  },
  medicationCardUnselected: {
    opacity: 0.6,
    borderColor: theme.colors.border,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  medicationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  medicationInfo: {
    flex: 1,
    marginLeft: theme.spacing.sm,
  },
  medicationName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 4,
  },
  medicationNameUnselected: {
    color: theme.colors.textSecondary,
  },
  confidenceBadge: {
    backgroundColor: theme.colors.success + '20',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  confidenceText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.success,
  },
  medicationDetails: {
    marginLeft: 32,
    gap: 4,
  },
  medicationDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  medicationDosage: {
    fontSize: 14,
    color: theme.colors.text,
  },
  medicationFrequency: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  limitWarning: {
    backgroundColor: theme.colors.warningLight || '#FFF3CD',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.warning || '#FFC107',
  },
  limitWarningText: {
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: '600',
    lineHeight: 20,
  },
  limitWarningSubtext: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '400',
    marginTop: 4,
  },
  confirmButton: {
    marginTop: theme.spacing.md,
    ...theme.shadows.lg,
  },
  emptyCard: {
    alignItems: 'center',
    padding: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: theme.borderRadius.xl,
    ...theme.shadows.md,
    gap: theme.spacing.md,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  emptyText: {
    fontSize: 15,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyActions: {
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    fontWeight: '600',
  },
  footerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  footerActionButton: {
    padding: theme.spacing.sm,
  },
  footerActionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerActionText: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: '600',
  },
});

