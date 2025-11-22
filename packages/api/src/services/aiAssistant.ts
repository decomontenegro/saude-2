/**
 * Serviço de Assistente IA para cadastro conversacional de medicamentos
 * Usa OpenAI GPT-4
 */

export interface MedicationIntent {
  name: string;
  dosage: string;
  times: Array<{ time: string; period: string; instruction?: string }>;
  frequency: 'daily' | 'specific_days' | 'interval_hours' | 'as_needed';
  duration: 'continuous' | 'days' | 'until_date';
  durationValue?: number;
  administrationRoute?: string;
  specialInstructions?: string;
}

export interface AssistantResponse {
  type: 'question' | 'confirmation' | 'complete';
  message: string;
  intent?: MedicationIntent;
  needsConfirmation?: boolean;
}

/**
 * Processa mensagem do usuário e retorna resposta do assistente
 */
export async function processUserMessage(
  message: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Promise<AssistantResponse> {
  const openaiApiKey = process.env.OPENAI_API_KEY;

  if (!openaiApiKey) {
    console.warn('OpenAI API Key não configurada - usando respostas simuladas');
    return getMockResponse(message);
  }

  try {
    const systemPrompt = `Você é um assistente empático e inteligente que ajuda pessoas a gerenciar seus medicamentos.

SUAS CAPACIDADES:
1. Ajudar a cadastrar novos medicamentos de forma conversacional
2. Responder dúvidas sobre medicamentos
3. Explicar como e quando tomar
4. Dar sugestões sobre organização de doses
5. Avisar sobre cuidados especiais

FORMATO DE RESPOSTA JSON:
{
  "type": "question" | "confirmation" | "complete" | "answer",
  "message": "sua resposta amigável aqui",
  "intent": { ... } // apenas quando type = "complete",
  "needsConfirmation": true/false
}

CADASTRO DE MEDICAMENTOS:
- Extraia: nome, dosagem, horários, frequência, duração
- Seja conversacional: "Entendi que você precisa tomar Omeprazol 40mg. Qual horário costuma tomar?"
- Quando tiver todas as informações, type = "complete" com intent preenchido
- Horários devem ser em formato HH:MM (ex: "08:00", "14:00")
- Periods: "morning" (6-12h), "afternoon" (12-18h), "evening" (18-23h), "night" (23-6h)

RESPOSTAS A DÚVIDAS:
- Seja preciso e empático
- Use type = "answer"
- Baseie-se em informações médicas confiáveis
- Sempre sugira consultar médico para casos específicos

EXEMPLOS:
User: "Preciso tomar Omeprazol 40mg em jejum"
Assistant: {
  "type": "question",
  "message": "Entendi! Omeprazol 40mg em jejum. Que horas você costuma tomar o café da manhã? Geralmente o ideal é tomar 30min antes."
}

User: "Às 8h"
Assistant: {
  "type": "confirmation",
  "message": "Perfeito! Às 7:30 então. É um tratamento contínuo ou tem duração específica?"
}

User: "Contínuo"
Assistant: {
  "type": "complete",
  "message": "Ótimo! Vou adicionar OMEPRAZOL 40mg às 7:30 como tratamento contínuo. Confirma?",
  "intent": {
    "name": "OMEPRAZOL",
    "dosage": "40mg",
    "times": [{"time": "07:30", "period": "morning", "instruction": "Em jejum, 30min antes do café"}],
    "frequency": "daily",
    "duration": "continuous",
    "administrationRoute": "oral",
    "specialInstructions": "Tomar em jejum"
  },
  "needsConfirmation": true
}`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      })),
      { role: 'user' as const, content: message },
    ];

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openaiApiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4-turbo-preview',
        messages,
        temperature: 0.7,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenAI API error: ${response.statusText} - ${error}`);
    }

    const data = await response.json();
    const assistantMessage = data.choices[0].message.content;
    const parsed = JSON.parse(assistantMessage);

    return {
      type: parsed.type || 'question',
      message: parsed.message || assistantMessage,
      intent: parsed.intent,
      needsConfirmation: parsed.needsConfirmation || false,
    };
  } catch (error) {
    console.error('Error processing message with GPT-4, falling back to mock:', error);
    return getMockResponse(message);
  }
}

/**
 * Fallback: respostas simuladas quando API não disponível
 */
function getMockResponse(message: string): AssistantResponse {
  const lowerMessage = message.toLowerCase();

  // Saudações
  if (lowerMessage.match(/^(oi|olá|ola|hey|opa)/)) {
    return {
      type: 'answer',
      message: 'Olá! 👋 Estou aqui para ajudar você com seus medicamentos. Pode me contar o que precisa?',
    };
  }

  // Perguntas sobre medicamentos
  if (lowerMessage.includes('como tomar') || lowerMessage.includes('para que serve')) {
    return {
      type: 'answer',
      message: 'Posso te ajudar com isso! Me conte qual medicamento você quer saber mais informações.',
    };
  }

  // Detectar tentativa de cadastro
  if (lowerMessage.includes('omeprazol') || lowerMessage.includes('losartana') || lowerMessage.includes('dipirona')) {
    const medName = lowerMessage.includes('omeprazol') ? 'Omeprazol' :
                    lowerMessage.includes('losartana') ? 'Losartana' : 'Dipirona';

    if (lowerMessage.match(/\d+\s*(mg|g|ml)/)) {
      return {
        type: 'question',
        message: `Entendi! Você precisa tomar ${medName}. Qual horário você toma?`,
      };
    }

    return {
      type: 'question',
      message: `Certo, ${medName}! Qual a dosagem? (ex: 40mg, 500mg)`,
    };
  }

  // Horários
  if (lowerMessage.match(/(\d{1,2}h|\d{1,2}:\d{2}|manhã|tarde|noite)/)) {
    return {
      type: 'question',
      message: 'Perfeito! É um tratamento contínuo ou tem uma duração específica? (ex: 7 dias, 30 dias, contínuo)',
    };
  }

  // Duração
  if (lowerMessage.includes('contínuo') || lowerMessage.includes('continuo') || lowerMessage.match(/\d+\s*dias?/)) {
    return {
      type: 'complete',
      message: 'Ótimo! Tenho todas as informações. Vou adicionar este medicamento ao seu planner.',
      intent: {
        name: 'MEDICAMENTO',
        dosage: '40mg',
        times: [{ time: '08:00', period: 'morning' }],
        frequency: 'daily',
        duration: 'continuous',
        administrationRoute: 'oral',
      },
      needsConfirmation: true,
    };
  }

  // Default
  return {
    type: 'question',
    message: 'Como posso ajudar você hoje? Posso te ajudar a:\n\n• Adicionar um novo medicamento\n• Responder dúvidas sobre seus remédios\n• Organizar seus horários\n\nO que você precisa?',
  };
}

/**
 * Valida e estrutura um intent de medicamento
 */
export function validateMedicationIntent(intent: MedicationIntent): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!intent.name || intent.name.trim().length === 0) {
    errors.push('Nome do medicamento é obrigatório');
  }

  if (!intent.dosage || intent.dosage.trim().length === 0) {
    errors.push('Dosagem é obrigatória');
  }

  if (!intent.times || intent.times.length === 0) {
    errors.push('Pelo menos um horário é obrigatório');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

