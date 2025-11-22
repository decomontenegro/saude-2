/**
 * Test User Personas for PosMedico Competitive Analysis
 *
 * 10 different user profiles to thoroughly test all aspects of the application
 */

export interface TestUser {
  id: string;
  name: string;
  email: string;
  password: string;
  age: number;
  role: 'patient' | 'caregiver' | 'elder' | 'chronic';
  description: string;
  medications: Medication[];
  testScenarios: string[];
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  times: string[];
  instructions?: string;
}

export const testUsers: TestUser[] = [
  {
    id: 'explorer',
    name: 'Ana Exploradora',
    email: 'ana.explorer@test.com',
    password: 'Test123!@#',
    age: 35,
    role: 'patient',
    description: 'Usuária tech-savvy que vai explorar TODA a aplicação sistematicamente',
    medications: [
      {
        name: 'Paracetamol',
        dosage: '500mg',
        frequency: '1x ao dia',
        times: ['08:00'],
      },
    ],
    testScenarios: [
      'Navegar por todas as páginas e seções',
      'Clicar em todos botões e links',
      'Abrir todos modais e drawers',
      'Testar todos campos de formulário',
      'Documentar estrutura completa da navegação',
    ],
  },

  {
    id: 'new-user',
    name: 'Bruno Novato',
    email: 'bruno.new@test.com',
    password: 'Test123!@#',
    age: 28,
    role: 'patient',
    description: 'Primeiro contato com app de medicamentos, testará onboarding completo',
    medications: [],
    testScenarios: [
      'Completar signup do zero',
      'Passar por tutorial/onboarding',
      'Adicionar primeiro medicamento',
      'Configurar primeiro lembrete',
      'Marcar primeira dose',
    ],
  },

  {
    id: 'simple-patient',
    name: 'Carlos Simples',
    email: 'carlos.simple@test.com',
    password: 'Test123!@#',
    age: 42,
    role: 'patient',
    description: 'Paciente com poucos medicamentos, uso diário básico',
    medications: [
      {
        name: 'Losartana',
        dosage: '50mg',
        frequency: '1x ao dia',
        times: ['08:00'],
        instructions: 'Em jejum',
      },
      {
        name: 'Sinvastatina',
        dosage: '20mg',
        frequency: '1x ao dia',
        times: ['22:00'],
        instructions: 'Antes de dormir',
      },
    ],
    testScenarios: [
      'Adicionar 2 medicamentos simples',
      'Configurar horários diários',
      'Marcar doses ao longo de 3 dias',
      'Ver histórico de adesão',
      'Editar medicamento',
    ],
  },

  {
    id: 'complex-patient',
    name: 'Daniela Complexa',
    email: 'daniela.complex@test.com',
    password: 'Test123!@#',
    age: 58,
    role: 'chronic',
    description: 'Paciente crônica com múltiplos medicamentos e horários complexos',
    medications: [
      { name: 'Losartana', dosage: '50mg', frequency: '1x ao dia', times: ['08:00'] },
      { name: 'Metformina', dosage: '850mg', frequency: '2x ao dia', times: ['08:00', '20:00'] },
      { name: 'Levotiroxina', dosage: '100mcg', frequency: '1x ao dia', times: ['07:00'], instructions: 'Em jejum, 30min antes do café' },
      { name: 'Ácido Acetilsalicílico', dosage: '100mg', frequency: '1x ao dia', times: ['08:00'] },
      { name: 'Atorvastatina', dosage: '40mg', frequency: '1x ao dia', times: ['22:00'] },
      { name: 'Omeprazol', dosage: '20mg', frequency: '1x ao dia', times: ['07:30'] },
    ],
    testScenarios: [
      'Adicionar 6+ medicamentos',
      'Configurar múltiplos horários',
      'Testar edição em massa',
      'Verificar alertas de interação medicamentosa',
      'Ver dashboard de múltiplos medicamentos',
    ],
  },

  {
    id: 'ocr-user',
    name: 'Eduardo Scanner',
    email: 'eduardo.ocr@test.com',
    password: 'Test123!@#',
    age: 45,
    role: 'patient',
    description: 'Usuário que quer usar OCR para escanear receita - ESPERAMOS QUE FALHE',
    medications: [],
    testScenarios: [
      'Procurar funcionalidade de scanner/OCR',
      'Tentar fazer upload de receita médica',
      'Documentar mensagens de erro',
      'Identificar se há fallback para entrada manual',
      'Comparar com nosso OCR funcional',
    ],
  },

  {
    id: 'adherence-tracker',
    name: 'Fernanda Disciplinada',
    email: 'fernanda.tracker@test.com',
    password: 'Test123!@#',
    age: 52,
    role: 'patient',
    description: 'Usuária focada em tracking e estatísticas de adesão',
    medications: [
      { name: 'Captopril', dosage: '25mg', frequency: '2x ao dia', times: ['08:00', '20:00'] },
      { name: 'Hidroclorotiazida', dosage: '25mg', frequency: '1x ao dia', times: ['08:00'] },
    ],
    testScenarios: [
      'Marcar doses consistentemente por 7 dias',
      'Ver estatísticas de adesão',
      'Verificar se há streaks/gamificação',
      'Gerar relatórios de histórico',
      'Testar visualizações de dados (gráficos)',
    ],
  },

  {
    id: 'caregiver',
    name: 'Gabriela Cuidadora',
    email: 'gabriela.caregiver@test.com',
    password: 'Test123!@#',
    age: 38,
    role: 'caregiver',
    description: 'Cuidadora que gerencia medicamentos de múltiplas pessoas',
    medications: [],
    testScenarios: [
      'Adicionar perfis de pacientes',
      'Gerenciar medicamentos de outras pessoas',
      'Configurar permissões/compartilhamento',
      'Testar notificações para cuidador',
      'Ver dashboard multi-paciente',
    ],
  },

  {
    id: 'premium-hunter',
    name: 'Henrique Premium',
    email: 'henrique.premium@test.com',
    password: 'Test123!@#',
    age: 33,
    role: 'patient',
    description: 'Usuário que vai testar até bater paywalls e limites',
    medications: [],
    testScenarios: [
      'Identificar features bloqueadas (paywalls)',
      'Tentar adicionar mais medicamentos que o limite free',
      'Ver planos e preços',
      'Documentar diferenças free vs premium',
      'Comparar com nossos planos (Free/Premium/Family)',
    ],
  },

  {
    id: 'data-exporter',
    name: 'Isabela Relatora',
    email: 'isabela.export@test.com',
    password: 'Test123!@#',
    age: 47,
    role: 'patient',
    description: 'Usuária que precisa exportar dados para médico',
    medications: [
      { name: 'Metformina', dosage: '850mg', frequency: '2x ao dia', times: ['08:00', '20:00'] },
      { name: 'Glibenclamida', dosage: '5mg', frequency: '1x ao dia', times: ['08:00'] },
    ],
    testScenarios: [
      'Gerar relatórios PDF',
      'Exportar dados em CSV/Excel',
      'Compartilhar relatório com médico',
      'Testar qualidade dos relatórios',
      'Ver opções de impressão',
    ],
  },

  {
    id: 'mobile-user',
    name: 'João Mobile',
    email: 'joao.mobile@test.com',
    password: 'Test123!@#',
    age: 29,
    role: 'patient',
    description: 'Usuário primariamente mobile, testa responsividade',
    medications: [
      { name: 'Ibuprofeno', dosage: '600mg', frequency: 'Quando necessário', times: [] },
    ],
    testScenarios: [
      'Testar todos fluxos em viewport mobile (375x667)',
      'Verificar gestures touch',
      'Testar PWA/instalação no celular',
      'Verificar adaptação de layout',
      'Comparar com versão desktop',
    ],
  },
];

// Helper para pegar usuário por ID
export function getUserById(id: string): TestUser | undefined {
  return testUsers.find(user => user.id === id);
}

// Helper para pegar todos usuários de um tipo
export function getUsersByRole(role: TestUser['role']): TestUser[] {
  return testUsers.filter(user => user.role === role);
}
