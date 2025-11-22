/**
 * Lista de medicamentos comuns no Brasil
 * Fonte: Lista de medicamentos mais vendidos pela ANVISA e IMS Health
 */

export interface MedicationSuggestion {
  name: string;
  commonDosages: string[];
  category: string;
  instructions?: string;
  commonTimes?: string[];
}

export const COMMON_MEDICATIONS: MedicationSuggestion[] = [
  // Cardiovasculares
  {
    name: 'LOSARTANA',
    commonDosages: ['25mg', '50mg', '100mg'],
    category: 'Cardiovascular',
    instructions: 'Tomar 1x ao dia, preferencialmente pela manhã',
    commonTimes: ['08:00'],
  },
  {
    name: 'ENALAPRIL',
    commonDosages: ['5mg', '10mg', '20mg'],
    category: 'Cardiovascular',
    instructions: 'Tomar 1 ou 2x ao dia',
    commonTimes: ['08:00', '20:00'],
  },
  {
    name: 'HIDROCLOROTIAZIDA',
    commonDosages: ['25mg', '50mg'],
    category: 'Cardiovascular',
    instructions: 'Tomar pela manhã',
    commonTimes: ['08:00'],
  },
  {
    name: 'ATENOLOL',
    commonDosages: ['25mg', '50mg', '100mg'],
    category: 'Cardiovascular',
    instructions: 'Tomar 1x ao dia',
    commonTimes: ['08:00'],
  },
  {
    name: 'SINVASTATINA',
    commonDosages: ['10mg', '20mg', '40mg', '80mg'],
    category: 'Cardiovascular',
    instructions: 'Tomar à noite',
    commonTimes: ['22:00'],
  },
  {
    name: 'ATORVASTATINA',
    commonDosages: ['10mg', '20mg', '40mg', '80mg'],
    category: 'Cardiovascular',
    instructions: 'Tomar à noite',
    commonTimes: ['22:00'],
  },
  {
    name: 'AAS',
    commonDosages: ['100mg', '300mg', '500mg'],
    category: 'Cardiovascular',
    instructions: 'Tomar após refeição',
    commonTimes: ['12:00'],
  },
  {
    name: 'PROPRANOLOL',
    commonDosages: ['10mg', '40mg', '80mg'],
    category: 'Cardiovascular',
    instructions: 'Tomar 2 ou 3x ao dia',
    commonTimes: ['08:00', '14:00', '20:00'],
  },

  // Diabetes
  {
    name: 'METFORMINA',
    commonDosages: ['500mg', '850mg', '1000mg'],
    category: 'Diabetes',
    instructions: 'Tomar durante ou após refeições',
    commonTimes: ['08:00', '19:00'],
  },
  {
    name: 'GLIBENCLAMIDA',
    commonDosages: ['5mg'],
    category: 'Diabetes',
    instructions: 'Tomar antes das refeições',
    commonTimes: ['07:30', '18:30'],
  },
  {
    name: 'INSULINA NPH',
    commonDosages: ['100UI/mL'],
    category: 'Diabetes',
    instructions: 'Aplicar subcutâneo conforme prescrição',
    commonTimes: ['07:00', '22:00'],
  },
  {
    name: 'INSULINA REGULAR',
    commonDosages: ['100UI/mL'],
    category: 'Diabetes',
    instructions: 'Aplicar antes das refeições',
    commonTimes: ['07:00', '12:00', '19:00'],
  },

  // Gastrointestinais
  {
    name: 'OMEPRAZOL',
    commonDosages: ['20mg', '40mg'],
    category: 'Gastrointestinal',
    instructions: 'Tomar em jejum, 30min antes do café',
    commonTimes: ['07:30'],
  },
  {
    name: 'PANTOPRAZOL',
    commonDosages: ['20mg', '40mg'],
    category: 'Gastrointestinal',
    instructions: 'Tomar em jejum',
    commonTimes: ['07:30'],
  },
  {
    name: 'ESOMEPRAZOL',
    commonDosages: ['20mg', '40mg'],
    category: 'Gastrointestinal',
    instructions: 'Tomar em jejum',
    commonTimes: ['07:30'],
  },
  {
    name: 'RANITIDINA',
    commonDosages: ['150mg', '300mg'],
    category: 'Gastrointestinal',
    instructions: 'Tomar 2x ao dia',
    commonTimes: ['08:00', '20:00'],
  },
  {
    name: 'DOMPERIDONA',
    commonDosages: ['10mg'],
    category: 'Gastrointestinal',
    instructions: 'Tomar 30min antes das refeições',
    commonTimes: ['07:30', '11:30', '18:30'],
  },
  {
    name: 'BROMOPRIDA',
    commonDosages: ['10mg'],
    category: 'Gastrointestinal',
    instructions: 'Tomar 30min antes das refeições',
    commonTimes: ['07:30', '11:30', '18:30'],
  },

  // Analgésicos e Anti-inflamatórios
  {
    name: 'DIPIRONA',
    commonDosages: ['500mg', '1g'],
    category: 'Analgésico',
    instructions: 'Tomar até 4x ao dia se necessário',
    commonTimes: ['08:00', '14:00', '20:00'],
  },
  {
    name: 'PARACETAMOL',
    commonDosages: ['500mg', '750mg', '1g'],
    category: 'Analgésico',
    instructions: 'Tomar até 4x ao dia',
    commonTimes: ['08:00', '14:00', '20:00'],
  },
  {
    name: 'IBUPROFENO',
    commonDosages: ['300mg', '400mg', '600mg'],
    category: 'Anti-inflamatório',
    instructions: 'Tomar após refeições',
    commonTimes: ['08:00', '14:00', '20:00'],
  },
  {
    name: 'DICLOFENACO',
    commonDosages: ['50mg', '75mg', '100mg'],
    category: 'Anti-inflamatório',
    instructions: 'Tomar após refeições',
    commonTimes: ['08:00', '20:00'],
  },
  {
    name: 'NIMESULIDA',
    commonDosages: ['100mg'],
    category: 'Anti-inflamatório',
    instructions: 'Tomar após refeições, 2x ao dia',
    commonTimes: ['08:00', '20:00'],
  },
  {
    name: 'TRAMADOL',
    commonDosages: ['50mg', '100mg'],
    category: 'Analgésico',
    instructions: 'Tomar conforme prescrição médica',
    commonTimes: ['08:00', '20:00'],
  },
  {
    name: 'CODEÍNA',
    commonDosages: ['30mg', '60mg'],
    category: 'Analgésico',
    instructions: 'Tomar conforme prescrição médica',
    commonTimes: ['08:00', '14:00', '20:00'],
  },

  // Antibióticos
  {
    name: 'AMOXICILINA',
    commonDosages: ['500mg', '875mg'],
    category: 'Antibiótico',
    instructions: 'Tomar de 8 em 8 horas',
    commonTimes: ['08:00', '16:00', '24:00'],
  },
  {
    name: 'AZITROMICINA',
    commonDosages: ['500mg'],
    category: 'Antibiótico',
    instructions: 'Tomar 1x ao dia, em jejum',
    commonTimes: ['08:00'],
  },
  {
    name: 'CEFALEXINA',
    commonDosages: ['500mg'],
    category: 'Antibiótico',
    instructions: 'Tomar de 6 em 6 horas',
    commonTimes: ['06:00', '12:00', '18:00', '24:00'],
  },
  {
    name: 'CIPROFLOXACINO',
    commonDosages: ['500mg', '750mg'],
    category: 'Antibiótico',
    instructions: 'Tomar de 12 em 12 horas',
    commonTimes: ['08:00', '20:00'],
  },
  {
    name: 'LEVOFLOXACINO',
    commonDosages: ['500mg', '750mg'],
    category: 'Antibiótico',
    instructions: 'Tomar 1x ao dia',
    commonTimes: ['08:00'],
  },

  // Antidepressivos e Ansiolíticos
  {
    name: 'FLUOXETINA',
    commonDosages: ['20mg', '40mg', '60mg'],
    category: 'Antidepressivo',
    instructions: 'Tomar pela manhã',
    commonTimes: ['08:00'],
  },
  {
    name: 'SERTRALINA',
    commonDosages: ['25mg', '50mg', '100mg'],
    category: 'Antidepressivo',
    instructions: 'Tomar pela manhã ou noite',
    commonTimes: ['08:00'],
  },
  {
    name: 'ESCITALOPRAM',
    commonDosages: ['10mg', '20mg'],
    category: 'Antidepressivo',
    instructions: 'Tomar pela manhã ou noite',
    commonTimes: ['08:00'],
  },
  {
    name: 'VENLAFAXINA',
    commonDosages: ['37,5mg', '75mg', '150mg'],
    category: 'Antidepressivo',
    instructions: 'Tomar durante refeição',
    commonTimes: ['08:00'],
  },
  {
    name: 'CLONAZEPAM',
    commonDosages: ['0,5mg', '2mg'],
    category: 'Ansiolítico',
    instructions: 'Tomar conforme prescrição',
    commonTimes: ['22:00'],
  },
  {
    name: 'ALPRAZOLAM',
    commonDosages: ['0,25mg', '0,5mg', '1mg'],
    category: 'Ansiolítico',
    instructions: 'Tomar conforme prescrição',
    commonTimes: ['08:00', '14:00', '22:00'],
  },
  {
    name: 'DIAZEPAM',
    commonDosages: ['5mg', '10mg'],
    category: 'Ansiolítico',
    instructions: 'Tomar conforme prescrição',
    commonTimes: ['22:00'],
  },

  // Tireoide
  {
    name: 'LEVOTIROXINA',
    commonDosages: ['25mcg', '50mcg', '75mcg', '88mcg', '100mcg', '125mcg', '150mcg'],
    category: 'Hormônio tireoidiano',
    instructions: 'Tomar em jejum, 30-60min antes do café',
    commonTimes: ['07:00'],
  },
  {
    name: 'PURAN T4',
    commonDosages: ['25mcg', '50mcg', '75mcg', '88mcg', '100mcg', '125mcg', '150mcg'],
    category: 'Hormônio tireoidiano',
    instructions: 'Tomar em jejum, 30-60min antes do café',
    commonTimes: ['07:00'],
  },

  // Respiratórios
  {
    name: 'PREDNIS ONA',
    commonDosages: ['5mg', '20mg'],
    category: 'Corticoide',
    instructions: 'Tomar pela manhã com alimento',
    commonTimes: ['08:00'],
  },
  {
    name: 'MONTELUCASTE',
    commonDosages: ['4mg', '5mg', '10mg'],
    category: 'Respiratório',
    instructions: 'Tomar à noite',
    commonTimes: ['22:00'],
  },
  {
    name: 'SALBUTAMOL',
    commonDosages: ['100mcg/dose', '200mcg/dose'],
    category: 'Broncodilatador',
    instructions: 'Usar quando necessário ou conforme prescrição',
    commonTimes: ['08:00', '20:00'],
  },

  // Outros comuns
  {
    name: 'VITAMINA D',
    commonDosages: ['1000UI', '2000UI', '5000UI', '7000UI', '10000UI'],
    category: 'Vitamina',
    instructions: 'Tomar 1x ao dia, com refeição',
    commonTimes: ['12:00'],
  },
  {
    name: 'ÁCIDO FÓLICO',
    commonDosages: ['5mg'],
    category: 'Vitamina',
    instructions: 'Tomar 1x ao dia',
    commonTimes: ['08:00'],
  },
  {
    name: 'COMPLEXO B',
    commonDosages: ['1 comprimido'],
    category: 'Vitamina',
    instructions: 'Tomar 1x ao dia',
    commonTimes: ['08:00'],
  },
  {
    name: 'SULFATO FERROSO',
    commonDosages: ['40mg'],
    category: 'Suplemento',
    instructions: 'Tomar em jejum ou antes das refeições',
    commonTimes: ['07:30'],
  },
  {
    name: 'CARBONATO DE CÁLCIO',
    commonDosages: ['500mg', '600mg'],
    category: 'Suplemento',
    instructions: 'Tomar com refeição',
    commonTimes: ['12:00', '19:00'],
  },
];

/**
 * Busca medicamentos por nome (case-insensitive, fuzzy)
 */
export function searchMedications(query: string, limit: number = 10): MedicationSuggestion[] {
  if (!query || query.length < 2) {
    return COMMON_MEDICATIONS.slice(0, limit);
  }

  const normalizedQuery = query.toLowerCase().trim();

  // Exact match first
  const exactMatches = COMMON_MEDICATIONS.filter(med =>
    med.name.toLowerCase() === normalizedQuery
  );

  // Starts with
  const startsWithMatches = COMMON_MEDICATIONS.filter(med =>
    med.name.toLowerCase().startsWith(normalizedQuery) &&
    !exactMatches.includes(med)
  );

  // Contains
  const containsMatches = COMMON_MEDICATIONS.filter(med =>
    med.name.toLowerCase().includes(normalizedQuery) &&
    !exactMatches.includes(med) &&
    !startsWithMatches.includes(med)
  );

  const results = [
    ...exactMatches,
    ...startsWithMatches,
    ...containsMatches,
  ];

  return results.slice(0, limit);
}

/**
 * Obtém medicamento por nome exato
 */
export function getMedicationByName(name: string): MedicationSuggestion | undefined {
  return COMMON_MEDICATIONS.find(
    med => med.name.toLowerCase() === name.toLowerCase()
  );
}

/**
 * Obtém medicamentos por categoria
 */
export function getMedicationsByCategory(category: string): MedicationSuggestion[] {
  return COMMON_MEDICATIONS.filter(
    med => med.category.toLowerCase() === category.toLowerCase()
  );
}

/**
 * Lista todas as categorias únicas
 */
export function getAllCategories(): string[] {
  const categories = new Set(COMMON_MEDICATIONS.map(med => med.category));
  return Array.from(categories).sort();
}
