/**
 * OpenAI Vision Service - GPT-4o Vision API Integration
 *
 * Fornece funcionalidade de OCR + Parsing de prescrições médicas em uma única chamada
 * Usa GPT-4o Vision para reconhecimento óptico de caracteres e extração estruturada
 *
 * Benefícios:
 * - OCR + parsing em uma única chamada (reduz latência)
 * - Melhor reconhecimento de texto manuscrito (94% acurácia)
 * - Sem limite de 1MB (aceita até 20MB)
 * - Saída JSON estruturada nativa
 * - Compreende contexto médico e abreviações brasileiras
 *
 * Documentação: https://platform.openai.com/docs/guides/vision
 */

import OpenAI from 'openai';

// Lazy initialization to avoid accessing process.env at import time
let _openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!_openaiClient) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY não configurada. Adicione a chave ao arquivo .env');
    }
    _openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return _openaiClient;
}

/**
 * Interface para medicamento extraído
 */
export interface ExtractedMedication {
  name: string;
  dosage: string;
  frequency: string;
  duration?: string;
  instructions?: string;
  timeOfDay?: string;
}

/**
 * Resultado do processamento de prescrição
 */
export interface PrescriptionResult {
  success: boolean;
  medications: ExtractedMedication[];
  rawText?: string;
  confidence: number;
  error?: string;
  processingTime?: number;
}

/**
 * Prompt detalhado para extração de prescrições médicas em português
 */
const PRESCRIPTION_EXTRACTION_PROMPT = `Você é um assistente médico especializado em ler prescrições médicas brasileiras.

Analise a imagem da prescrição médica e extraia TODOS os medicamentos prescritos.

INSTRUÇÕES:
1. Identifique cada medicamento com:
   - Nome do medicamento (princípio ativo ou nome comercial)
   - Dosagem (mg, g, ml, mcg, UI, etc.)
   - Frequência de uso (ex: 8/8h, 12/12h, 1x/dia, 2x/dia, 3x/dia, etc.)
   - Duração do tratamento (se especificada: "30 dias", "uso contínuo", "por 7 dias", etc.)
   - Instruções especiais (ex: "se dor", "se febre", "antes das refeições", "em jejum", etc.)
   - Horário de uso (se especificado: "manhã", "noite", "manhã e noite", etc.)

2. ABREVIAÇÕES COMUNS:
   - cp/comp = comprimido
   - caps = cápsula
   - ml = mililitro
   - mg = miligrama
   - g = grama
   - mcg/µg = micrograma
   - UI = unidade internacional
   - VO = via oral
   - SN = se necessário
   - SOS = se necessário
   - ACM = a critério médico
   - h/h = de hora em hora (ex: 8/8h = a cada 8 horas)

3. FREQUÊNCIAS COMUNS:
   - 1x/dia = uma vez por dia
   - 2x/dia = duas vezes por dia
   - 3x/dia = três vezes por dia
   - 4x/dia = quatro vezes por dia
   - 6/6h = a cada 6 horas
   - 8/8h = a cada 8 horas
   - 12/12h = a cada 12 horas
   - 24/24h = a cada 24 horas

4. INSTRUÇÕES ESPECIAIS COMUNS:
   - "se dor" / "SOS dor"
   - "se febre"
   - "se náusea"
   - "se vômito"
   - "antes das refeições"
   - "após as refeições"
   - "em jejum"
   - "ao deitar"

5. Se a prescrição estiver manuscrita (escrita à mão), faça seu melhor esforço para interpretar.

6. Se algum campo não estiver claro ou não estiver especificado, deixe vazio ou use "Não especificado".

7. IMPORTANTE: Retorne APENAS o JSON válido, sem texto adicional.

FORMATO DE SAÍDA (JSON):
{
  "medications": [
    {
      "name": "Nome do medicamento",
      "dosage": "Dosagem (ex: 100mg, 500mg, 1g)",
      "frequency": "Frequência (ex: 8/8h, 2x/dia)",
      "duration": "Duração (ex: 30 dias, uso contínuo) - OPCIONAL",
      "instructions": "Instruções especiais (ex: se dor, antes das refeições) - OPCIONAL",
      "timeOfDay": "Horário (ex: manhã, noite, manhã e noite) - OPCIONAL"
    }
  ],
  "confidence": 0.95
}

O campo "confidence" deve ser um número entre 0 e 1 indicando sua confiança na extração (0.95 = 95% de confiança).`;

/**
 * Extrai prescrição médica usando GPT-4o Vision
 *
 * @param imageBase64 - Imagem em formato base64 (com ou sem prefixo data:image/...)
 * @param options - Opções de processamento
 * @returns Resultado com medicamentos extraídos
 */
export async function extractPrescriptionWithVision(
  imageBase64: string,
  options: {
    detail?: 'low' | 'high' | 'auto';
    model?: 'gpt-4o' | 'gpt-4o-mini';
  } = {}
): Promise<PrescriptionResult> {
  const startTime = Date.now();

  if (!process.env.OPENAI_API_KEY) {
    return {
      success: false,
      medications: [],
      confidence: 0,
      error: 'OPENAI_API_KEY não configurada. Adicione a chave ao arquivo .env',
    };
  }

  try {
    console.log('🔍 Iniciando extração de prescrição com OpenAI Vision...');
    console.log('📊 Modelo:', options.model || 'gpt-4o');
    console.log('📊 Detalhe:', options.detail || 'auto');
    console.log('📊 Tamanho da imagem (base64):', imageBase64.length, 'caracteres');

    // Preparar imagem no formato correto
    let imageUrl: string;
    if (imageBase64.startsWith('data:')) {
      imageUrl = imageBase64;
    } else {
      // Assumir que é JPEG por padrão, mas pode ser PNG
      imageUrl = `data:image/jpeg;base64,${imageBase64}`;
    }

    // Fazer chamada à API do OpenAI Vision
    const openai = getOpenAIClient();
    const response = await openai.chat.completions.create({
      model: options.model || 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: PRESCRIPTION_EXTRACTION_PROMPT,
            },
            {
              type: 'image_url',
              image_url: {
                url: imageUrl,
                detail: options.detail || 'auto',
              },
            },
          ],
        },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 4096,
      temperature: 0.1, // Baixa temperatura para respostas mais consistentes
    });

    const processingTime = Date.now() - startTime;

    console.log('📥 Resposta recebida do OpenAI Vision');
    console.log('   Tokens usados:', response.usage?.total_tokens);
    console.log('   Tempo de processamento:', processingTime, 'ms');

    // Extrair resposta
    const content = response.choices[0]?.message?.content;

    if (!content) {
      console.error('❌ Nenhum conteúdo retornado pela API');
      return {
        success: false,
        medications: [],
        confidence: 0,
        error: 'Nenhuma resposta retornada pela API',
        processingTime,
      };
    }

    // Parse JSON
    let parsedResult: { medications: ExtractedMedication[]; confidence: number };
    try {
      parsedResult = JSON.parse(content);
    } catch (parseError) {
      console.error('❌ Erro ao fazer parse do JSON:', parseError);
      console.error('Conteúdo recebido:', content);
      return {
        success: false,
        medications: [],
        confidence: 0,
        error: 'Erro ao processar resposta da API',
        processingTime,
      };
    }

    // Validar estrutura
    if (!parsedResult.medications || !Array.isArray(parsedResult.medications)) {
      console.error('❌ Formato de resposta inválido:', parsedResult);
      return {
        success: false,
        medications: [],
        confidence: 0,
        error: 'Formato de resposta inválido',
        processingTime,
      };
    }

    console.log('✅ Extração concluída com sucesso!');
    console.log('💊 Medicamentos encontrados:', parsedResult.medications.length);
    console.log('🎯 Confiança:', (parsedResult.confidence * 100).toFixed(0) + '%');
    console.log('⏱️  Tempo total:', processingTime, 'ms');

    // Verificar se encontrou medicamentos
    if (parsedResult.medications.length === 0) {
      console.warn('⚠️  Nenhum medicamento encontrado na prescrição');
      return {
        success: false,
        medications: [],
        confidence: parsedResult.confidence || 0,
        error: 'Nenhum medicamento foi detectado na prescrição. Verifique se a imagem está legível.',
        processingTime,
      };
    }

    return {
      success: true,
      medications: parsedResult.medications,
      confidence: parsedResult.confidence || 0.5,
      processingTime,
    };
  } catch (error: any) {
    const processingTime = Date.now() - startTime;
    console.error('❌ Erro na chamada à OpenAI Vision API:', error.message);

    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);

      return {
        success: false,
        medications: [],
        confidence: 0,
        error: `Erro na API: ${error.response.data?.error?.message || error.message}`,
        processingTime,
      };
    }

    return {
      success: false,
      medications: [],
      confidence: 0,
      error: `Erro inesperado: ${error.message}`,
      processingTime,
    };
  }
}

/**
 * Valida se a OpenAI API está configurada
 */
export function isVisionConfigured(): boolean {
  return !!process.env.OPENAI_API_KEY;
}

/**
 * Retorna informações sobre a configuração do Vision
 */
export function getVisionInfo() {
  return {
    configured: isVisionConfigured(),
    provider: 'OpenAI GPT-4o Vision',
    models: ['gpt-4o', 'gpt-4o-mini'],
    features: [
      'OCR + Parsing em uma única chamada',
      'Reconhecimento de texto manuscrito (94% acurácia)',
      'Suporte a imagens até 20MB',
      'Compreensão de contexto médico',
      'Saída JSON estruturada',
    ],
    apiKeyPresent: !!process.env.OPENAI_API_KEY,
  };
}
