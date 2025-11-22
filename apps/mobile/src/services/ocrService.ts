/**
 * OCR Service
 * Handles prescription scanning and text extraction using OpenAI Vision API
 */

import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY || '';
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export interface MedicationExtraction {
  name: string;
  dosage: string;
  frequency?: string;
  duration?: string;
  instructions?: string;
  confidence: number;
}

export interface OCRResult {
  medications: MedicationExtraction[];
  doctorName?: string;
  date?: string;
  rawText: string;
  confidence: number;
  processingTime: number;
}

/**
 * OCR Service
 */
export const ocrService = {
  /**
   * Process prescription image and extract medication information
   */
  async processPrescription(imageUri: string): Promise<OCRResult> {
    const startTime = Date.now();

    try {
      // Validate image exists
      const fileInfo = await FileSystem.getInfoAsync(imageUri);
      if (!fileInfo.exists) {
        throw new Error('Imagem não encontrada');
      }

      // Convert image to base64
      const base64Image = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Determine image MIME type
      const mimeType = this.getMimeType(imageUri);

      // Call OpenAI Vision API
      const result = await this.callOpenAIVision(base64Image, mimeType);

      const processingTime = Date.now() - startTime;

      return {
        ...result,
        processingTime,
      };
    } catch (error) {
      console.error('OCR processing error:', error);
      throw this.handleOCRError(error);
    }
  },

  /**
   * Call OpenAI Vision API for OCR
   */
  async callOpenAIVision(base64Image: string, mimeType: string): Promise<Omit<OCRResult, 'processingTime'>> {
    if (!OPENAI_API_KEY || OPENAI_API_KEY.includes('placeholder')) {
      throw new Error('OpenAI API key não configurada');
    }

    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o', // GPT-4 with vision
        messages: [
          {
            role: 'system',
            content: `Você é um assistente especializado em extrair informações de receitas médicas.
            Analise a imagem e extraia TODAS as informações de medicamentos prescritos.

            Para cada medicamento, extraia:
            - Nome do medicamento
            - Dosagem (ex: 50mg, 5ml, etc)
            - Frequência (ex: 2x ao dia, a cada 8 horas, etc)
            - Duração (ex: por 7 dias, contínuo, etc)
            - Instruções especiais (ex: em jejum, após refeições, etc)

            Também extraia:
            - Nome do médico (se visível)
            - Data da receita (se visível)

            Seja o mais preciso possível. Se algo não estiver claro, use null.
            Retorne APENAS um JSON válido no formato especificado, sem texto adicional.`,
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Extraia todas as informações de medicamentos desta receita médica.
                Retorne no formato JSON:
                {
                  "medications": [
                    {
                      "name": "Nome do medicamento",
                      "dosage": "Dosagem",
                      "frequency": "Frequência de uso",
                      "duration": "Duração do tratamento",
                      "instructions": "Instruções especiais",
                      "confidence": 0.95
                    }
                  ],
                  "doctorName": "Nome do médico",
                  "date": "Data da receita (ISO format)",
                  "rawText": "Texto completo extraído",
                  "confidence": 0.9
                }`,
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:${mimeType};base64,${base64Image}`,
                  detail: 'high', // Use high detail for better accuracy
                },
              },
            ],
          },
        ],
        max_tokens: 1500,
        temperature: 0.1, // Low temperature for more consistent results
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Erro ao processar receita com OpenAI');
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('Nenhum conteúdo retornado da API');
    }

    // Parse JSON response
    try {
      // Remove markdown code blocks if present
      const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleanContent);

      // Validate result structure
      if (!parsed.medications || !Array.isArray(parsed.medications)) {
        throw new Error('Formato de resposta inválido');
      }

      return {
        medications: parsed.medications.map((med: any) => ({
          name: med.name || '',
          dosage: med.dosage || '',
          frequency: med.frequency || undefined,
          duration: med.duration || undefined,
          instructions: med.instructions || undefined,
          confidence: med.confidence || 0.8,
        })),
        doctorName: parsed.doctorName || undefined,
        date: parsed.date || undefined,
        rawText: parsed.rawText || '',
        confidence: parsed.confidence || 0.8,
      };
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.error('Content received:', content);

      // Fallback: return raw text
      return {
        medications: [],
        rawText: content,
        confidence: 0.5,
      };
    }
  },

  /**
   * Retry OCR with different settings
   */
  async retryWithEnhancement(imageUri: string): Promise<OCRResult> {
    try {
      // Could implement image enhancement here (contrast, brightness, etc.)
      // For now, just retry with same logic
      return await this.processPrescription(imageUri);
    } catch (error) {
      throw this.handleOCRError(error);
    }
  },

  /**
   * Validate extracted medication data
   */
  validateMedication(medication: MedicationExtraction): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!medication.name || medication.name.length < 2) {
      errors.push('Nome do medicamento inválido ou muito curto');
    }

    if (!medication.dosage) {
      errors.push('Dosagem não especificada');
    }

    if (medication.confidence < 0.6) {
      errors.push('Confiança baixa na extração (< 60%)');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  },

  /**
   * Get MIME type from file URI
   */
  getMimeType(uri: string): string {
    const extension = uri.split('.').pop()?.toLowerCase();

    switch (extension) {
      case 'jpg':
      case 'jpeg':
        return 'image/jpeg';
      case 'png':
        return 'image/png';
      case 'gif':
        return 'image/gif';
      case 'webp':
        return 'image/webp';
      default:
        return 'image/jpeg'; // Default fallback
    }
  },

  /**
   * Handle OCR errors with user-friendly messages
   */
  handleOCRError(error: any): Error {
    if (error.message?.includes('API key')) {
      return new Error('Chave da API OpenAI não configurada. Entre em contato com o suporte.');
    }

    if (error.message?.includes('rate limit')) {
      return new Error('Limite de requisições atingido. Tente novamente em alguns minutos.');
    }

    if (error.message?.includes('network') || error.message?.includes('fetch')) {
      return new Error('Erro de conexão. Verifique sua internet e tente novamente.');
    }

    if (error.message?.includes('file') || error.message?.includes('image')) {
      return new Error('Erro ao processar a imagem. Tente capturar novamente.');
    }

    return new Error(error.message || 'Erro ao processar receita. Tente novamente.');
  },

  /**
   * Get OCR confidence level description
   */
  getConfidenceDescription(confidence: number): {
    level: 'high' | 'medium' | 'low';
    message: string;
  } {
    if (confidence >= 0.9) {
      return {
        level: 'high',
        message: 'Alta confiança - informações extraídas com precisão',
      };
    } else if (confidence >= 0.7) {
      return {
        level: 'medium',
        message: 'Confiança média - revise as informações antes de salvar',
      };
    } else {
      return {
        level: 'low',
        message: 'Confiança baixa - verifique cuidadosamente os dados extraídos',
      };
    }
  },

  /**
   * Save prescription to backend
   */
  async savePrescription(params: {
    imageUri: string;
    ocrResult: OCRResult;
    userId: string;
  }): Promise<string> {
    const { imageUri, ocrResult, userId } = params;

    try {
      // Upload image to Supabase Storage
      const imageUrl = await this.uploadPrescriptionImage(imageUri, userId);

      // Create prescription record via tRPC
      // This would be called from the component using trpc.prescription.create.useMutation()
      return imageUrl;
    } catch (error) {
      console.error('Error saving prescription:', error);
      throw new Error('Erro ao salvar receita. Tente novamente.');
    }
  },

  /**
   * Upload prescription image to Supabase Storage
   */
  async uploadPrescriptionImage(imageUri: string, userId: string): Promise<string> {
    // This is a placeholder - actual implementation would use Supabase client
    // or tRPC mutation to upload the file

    const filename = `prescription_${Date.now()}.jpg`;
    const storagePath = `prescriptions/${userId}/${filename}`;

    // In real implementation:
    // 1. Convert image to blob/base64
    // 2. Upload to Supabase Storage bucket
    // 3. Get public URL
    // 4. Return URL

    return storagePath; // Placeholder
  },
};

/**
 * Hook for using OCR in components
 */
export function useOCR() {
  const [processing, setProcessing] = React.useState(false);
  const [result, setResult] = React.useState<OCRResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const processImage = async (imageUri: string) => {
    setProcessing(true);
    setError(null);
    setResult(null);

    try {
      const ocrResult = await ocrService.processPrescription(imageUri);
      setResult(ocrResult);
      return ocrResult;
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao processar imagem';
      setError(errorMessage);
      throw err;
    } finally {
      setProcessing(false);
    }
  };

  const retry = async (imageUri: string) => {
    setProcessing(true);
    setError(null);

    try {
      const ocrResult = await ocrService.retryWithEnhancement(imageUri);
      setResult(ocrResult);
      return ocrResult;
    } catch (err: any) {
      const errorMessage = err.message || 'Erro ao processar imagem';
      setError(errorMessage);
      throw err;
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setProcessing(false);
    setResult(null);
    setError(null);
  };

  return {
    processImage,
    retry,
    reset,
    processing,
    result,
    error,
  };
}

import React from 'react';
