/**
 * Serviço de OCR para extrair texto de receitas médicas
 * Usa OpenAI GPT-4o Vision API (OCR + Parsing em uma única chamada)
 */

import { extractPrescriptionWithVision, type ExtractedMedication } from './openai-vision';

export interface OcrResult {
  confidence: number;
  medications: Array<{
    name: string;
    dosage: string;
    frequency: string;
    detectedText: string;
    confidence: number;
  }>;
  doctorName?: string;
  date?: string;
  rawText: string;
}

/**
 * Converte medicamento do formato Vision para o formato OcrResult
 */
function convertMedicationFormat(med: ExtractedMedication): OcrResult['medications'][0] {
  // Construir o texto detectado a partir das partes do medicamento
  let detectedText = `${med.name} ${med.dosage}`;
  if (med.frequency) detectedText += ` - ${med.frequency}`;
  if (med.duration) detectedText += ` (${med.duration})`;
  if (med.instructions) detectedText += ` - ${med.instructions}`;
  if (med.timeOfDay) detectedText += ` (${med.timeOfDay})`;

  return {
    name: med.name,
    dosage: med.dosage,
    frequency: med.frequency,
    detectedText,
    confidence: 0.95, // Vision API tem alta confiança
  };
}

/**
 * Processa uma receita completa usando OpenAI Vision API
 * Realiza OCR + Parsing em uma única chamada
 */
export async function processPrescription(
  imageUrl: string
): Promise<OcrResult> {
  try {
    console.log('📸 Iniciando processamento de prescrição com OpenAI Vision...');
    console.log('   URL/Tipo:', imageUrl.startsWith('data:') ? 'Base64 Data URL' :
                             imageUrl.startsWith('http') ? 'HTTP URL' : 'Local Path');

    // Converter imagem para base64 se necessário
    let imageBase64: string;

    if (imageUrl.startsWith('data:')) {
      // Já está em base64, extrair apenas a parte do conteúdo
      console.log('   Formato: Data URL (já em base64)');
      imageBase64 = imageUrl.split(',')[1];
    } else if (imageUrl.startsWith('http')) {
      // URL remoto - fazer fetch e converter para base64
      console.log('   Formato: URL remoto - fazendo fetch...');
      const imageResponse = await fetch(imageUrl);

      if (!imageResponse.ok) {
        throw new Error(`Erro ao fazer fetch da imagem: ${imageResponse.statusText}`);
      }

      const imageBuffer = await imageResponse.arrayBuffer();
      imageBase64 = Buffer.from(imageBuffer).toString('base64');
      console.log('   ✅ Imagem baixada e convertida para base64');
    } else {
      // Caminho local não suportado
      throw new Error('Caminhos locais não são suportados. Use uma URL HTTP ou Data URL.');
    }

    // Chamar OpenAI Vision API (OCR + Parsing em uma única chamada)
    console.log('🤖 Chamando OpenAI Vision API...');
    const visionResult = await extractPrescriptionWithVision(imageBase64, {
      detail: 'high', // Usar alta qualidade para prescrições médicas
      model: 'gpt-4o', // Usar o modelo mais avançado
    });

    if (!visionResult.success) {
      throw new Error(visionResult.error || 'Erro ao processar prescrição com Vision API');
    }

    console.log('✅ Prescrição processada com sucesso!');
    console.log(`   Medicamentos encontrados: ${visionResult.medications.length}`);
    console.log(`   Confiança: ${(visionResult.confidence * 100).toFixed(0)}%`);
    console.log(`   Tempo de processamento: ${visionResult.processingTime}ms`);

    // Converter formato para compatibilidade com a interface existente
    const medications = visionResult.medications.map(convertMedicationFormat);

    // Construir rawText a partir dos medicamentos extraídos
    const rawText = visionResult.medications
      .map((med, index) => {
        let text = `${index + 1}. ${med.name} ${med.dosage}`;
        if (med.frequency) text += `\n   Frequência: ${med.frequency}`;
        if (med.duration) text += `\n   Duração: ${med.duration}`;
        if (med.instructions) text += `\n   Instruções: ${med.instructions}`;
        if (med.timeOfDay) text += `\n   Horário: ${med.timeOfDay}`;
        return text;
      })
      .join('\n\n');

    return {
      confidence: visionResult.confidence,
      medications,
      rawText,
      // doctorName e date não são extraídos pelo Vision (foco nos medicamentos)
      // Podem ser adicionados ao prompt do Vision se necessário no futuro
    };
  } catch (error) {
    console.error('❌ Erro ao processar receita:', error);
    throw new Error(
      `Erro ao processar receita: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
    );
  }
}

