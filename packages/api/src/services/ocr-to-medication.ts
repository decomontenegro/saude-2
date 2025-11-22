/**
 * OCR to Medication Transformation Service
 *
 * Converts simplified OCR medication data into complete Medication schema format
 * for database persistence.
 */

interface OcrMedication {
  name: string;
  dosage: string;
  frequency: string;
  confidence?: number;
}

interface MedicationInput {
  name: string;
  dosage: string;
  frequencyType: 'daily' | 'specific_days' | 'interval_hours' | 'as_needed';
  frequencyValue: Record<string, any>;
  timesOfDay: Array<{
    period: 'morning' | 'afternoon' | 'evening' | 'night';
    time?: string;
    instructions?: string;
  }>;
  durationType: 'continuous' | 'days' | 'until_date';
  durationValue?: number | null;
  durationEndDate?: Date;
  administrationRoute: string;
  specialInstructions?: string;
  functionDescription?: string;
  stockQuantity?: number;
  stockAlertThreshold?: number;
}

/**
 * Parse frequency string to determine frequency type
 * Examples:
 * - "1x ao dia" → daily
 * - "2x ao dia" → daily
 * - "8 em 8 horas" → interval_hours
 * - "Quando necessário" → as_needed
 */
function parseFrequencyType(frequency: string): 'daily' | 'specific_days' | 'interval_hours' | 'as_needed' {
  const lower = frequency.toLowerCase();

  if (lower.includes('quando necessário') || lower.includes('se necessário') || lower.includes('s/n')) {
    return 'as_needed';
  }

  if (lower.match(/\d+\s*(em|a cada)\s*\d+\s*horas?/)) {
    return 'interval_hours';
  }

  // Default to daily for most prescriptions
  return 'daily';
}

/**
 * Parse frequency string to extract frequency value
 */
function parseFrequencyValue(frequency: string, type: string): Record<string, any> {
  const lower = frequency.toLowerCase();

  if (type === 'interval_hours') {
    const match = lower.match(/(\d+)\s*(em|a cada)\s*(\d+)\s*horas?/);
    if (match) {
      return { hours: parseInt(match[3]) };
    }
  }

  if (type === 'daily') {
    const timesMatch = lower.match(/(\d+)\s*x/);
    if (timesMatch) {
      return { times: parseInt(timesMatch[1]) };
    }
    return { times: 1 }; // Default 1x ao dia
  }

  return {};
}

/**
 * Extract times of day from frequency string with default times
 * Examples:
 * - "1x ao dia pela manhã" → [{period: 'morning', time: '08:00'}]
 * - "2x ao dia (café da manhã e jantar)" → [{period: 'morning', time: '08:00'}, {period: 'evening', time: '19:00'}]
 * - "Após o almoço" → [{period: 'afternoon', time: '13:00', instructions: 'Após o almoço'}]
 */
function parseTimesOfDay(frequency: string): Array<{
  period: 'morning' | 'afternoon' | 'evening' | 'night';
  time?: string;
  instructions?: string;
}> {
  const lower = frequency.toLowerCase();
  const times: Array<{
    period: 'morning' | 'afternoon' | 'evening' | 'night';
    time?: string;
    instructions?: string;
  }> = [];

  // Default times for each period
  const defaultTimes = {
    morning: '08:00',
    afternoon: '13:00',
    evening: '19:00',
    night: '22:00',
  };

  // Detectar períodos específicos
  if (lower.includes('manhã') || lower.includes('café da manhã')) {
    times.push({ period: 'morning', time: defaultTimes.morning, instructions: frequency });
  }

  if (lower.includes('almoço') || lower.includes('tarde')) {
    times.push({ period: 'afternoon', time: defaultTimes.afternoon, instructions: frequency });
  }

  if (lower.includes('jantar') || lower.includes('noite')) {
    times.push({ period: 'evening', time: defaultTimes.evening, instructions: frequency });
  }

  if (lower.includes('dormir') || lower.includes('deitar')) {
    times.push({ period: 'night', time: defaultTimes.night, instructions: frequency });
  }

  // Se não encontrou períodos específicos, usar o número de vezes ao dia
  if (times.length === 0) {
    const timesMatch = lower.match(/(\d+)\s*x/);
    const numTimes = timesMatch ? parseInt(timesMatch[1]) : 1;

    // Distribuir ao longo do dia com horários padrão
    const periods: Array<'morning' | 'afternoon' | 'evening' | 'night'> = ['morning', 'afternoon', 'evening', 'night'];
    for (let i = 0; i < Math.min(numTimes, 4); i++) {
      times.push({
        period: periods[i],
        time: defaultTimes[periods[i]],
        instructions: frequency
      });
    }
  }

  return times;
}

/**
 * Determine administration route from medication name and dosage
 */
function determineAdministrationRoute(name: string, dosage: string): string {
  const combined = `${name} ${dosage}`.toLowerCase();

  if (combined.includes('comp') || combined.includes('cápsula') || combined.includes('mg')) {
    return 'oral';
  }
  if (combined.includes('injetável') || combined.includes('ampola')) {
    return 'injetável';
  }
  if (combined.includes('pomada') || combined.includes('creme')) {
    return 'tópica';
  }
  if (combined.includes('colírio') || combined.includes('gotas')) {
    return 'oftálmica';
  }

  return 'oral'; // Default
}

/**
 * Transform OCR medication data to complete Medication schema
 */
export function transformOcrToMedication(
  ocrMed: OcrMedication,
  userId: string
): MedicationInput & { userId: string } {
  const frequencyType = parseFrequencyType(ocrMed.frequency);
  const frequencyValue = parseFrequencyValue(ocrMed.frequency, frequencyType);
  const timesOfDay = parseTimesOfDay(ocrMed.frequency);
  const administrationRoute = determineAdministrationRoute(ocrMed.name, ocrMed.dosage);

  return {
    userId,
    name: ocrMed.name,
    dosage: ocrMed.dosage,
    frequencyType,
    frequencyValue,
    timesOfDay,
    durationType: 'continuous', // Assume continuous unless specified
    durationValue: null, // null for continuous, number for specific duration
    administrationRoute,
    specialInstructions: ocrMed.frequency, // Store original frequency string as instructions
  };
}

/**
 * Transform array of OCR medications
 */
export function transformOcrMedications(
  ocrMedications: OcrMedication[],
  userId: string
): Array<MedicationInput & { userId: string }> {
  return ocrMedications.map(med => transformOcrToMedication(med, userId));
}
