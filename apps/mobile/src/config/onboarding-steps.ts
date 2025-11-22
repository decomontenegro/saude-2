import { OnboardingStep } from '../components/OnboardingTour';
import { IconName } from '../components/Icon';

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'Bem-vindo ao Health Med!',
    description: 'Seu assistente pessoal para nunca mais esquecer seus medicamentos. Vamos te guiar pelas principais funcionalidades.',
    icon: 'sparkles' as IconName,
    tips: [
      'Mantenha notificações ativadas para receber lembretes',
      'Use o app diariamente para construir seu hábito',
      'Seus dados ficam seguros e privados',
    ],
  },
  {
    id: 'ocr-scanner',
    title: 'Escaneie Receitas com OCR',
    description: 'Use sua câmera para escanear receitas médicas. Nossa IA extrai automaticamente os medicamentos, dosagens e horários.',
    icon: 'camera' as IconName,
    tips: [
      'Tire foto com boa iluminação',
      'Mantenha a receita reta e legível',
      'Revise os dados extraídos antes de salvar',
      'Precisão de 95% em receitas bem fotografadas',
    ],
  },
  {
    id: 'daily-planner',
    title: 'Planejador Diário',
    description: 'Veja sua linha do tempo com todos os medicamentos do dia. Marque doses como tomadas ou puladas em tempo real.',
    icon: 'calendar' as IconName,
    tips: [
      'Linha do tempo mostra medicamentos por horário',
      'Cores indicam status (tomado, pendente, pulado)',
      'Toque em uma dose para marcar como tomada',
      'Celebre quando completar 100% do dia!',
    ],
  },
  {
    id: 'calendar-history',
    title: 'Calendário e Histórico',
    description: 'Acompanhe sua adesão ao longo do tempo. Veja padrões, identifique dias difíceis e comemore seus sucessos.',
    icon: 'calendar' as IconName,
    tips: [
      'Cores no calendário indicam adesão diária',
      'Verde = 100%, Amarelo = 50-99%, Vermelho = <50%',
      'Toque em um dia para ver detalhes',
      'Use filtros para focar em períodos específicos',
    ],
  },
  {
    id: 'insights',
    title: 'Insights e Estatísticas',
    description: 'Entenda seus padrões de adesão com gráficos avançados. Veja tendências, períodos problemáticos e distribuição de medicamentos.',
    icon: 'chart' as IconName,
    tips: [
      'Gráfico de Tendências mostra sua evolução',
      'Heatmap identifica horários mais esquecidos',
      'Distribuição mostra como seus meds estão organizados',
      'Altere o período para ver diferentes análises',
    ],
  },
  {
    id: 'gamification',
    title: 'Gamificação e Conquistas',
    description: 'Ganhe sequências, desbloqueie conquistas e receba celebrações quando cumprir suas metas. Saúde pode ser divertida!',
    icon: 'sparkles' as IconName,
    tips: [
      'Mantenha sequências diárias para ganhar recompensas',
      'Confetes aparecem quando você tem um dia perfeito',
      'Conquistas desbloqueiam à medida que você progride',
      'Compartilhe seu progresso com cuidadores',
    ],
  },
  {
    id: 'interface-modes',
    title: 'Modos de Interface',
    description: 'Escolha entre 3 modos de interface: Padrão, Simples (para idosos) ou Cuidador (múltiplos pacientes).',
    icon: 'settings' as IconName,
    tips: [
      'Modo Simples: textos maiores e interface simplificada',
      'Modo Cuidador: gerencie vários pacientes',
      'Altere a qualquer momento nas configurações',
      'Cada modo adapta cores e tamanhos',
    ],
  },
  {
    id: 'ready',
    title: 'Tudo Pronto!',
    description: 'Você está pronto para começar sua jornada de saúde. Comece adicionando seu primeiro medicamento!',
    icon: 'check' as IconName,
    tips: [
      'Use OCR para adicionar múltiplos medicamentos rapidamente',
      'Configure lembretes para nunca esquecer',
      'Volte aqui sempre que precisar de ajuda',
    ],
  },
];

export const FEATURE_TOURS: Record<string, OnboardingStep[]> = {
  // Quick tour for OCR feature
  ocr: [
    {
      id: 'ocr-intro',
      title: 'Escaneamento OCR',
      description: 'Vamos te mostrar como usar o scanner de receitas.',
      icon: 'camera' as IconName,
      tips: [
        'Posicione a receita em uma superfície plana',
        'Use luz natural ou boa iluminação',
        'Evite sombras e reflexos',
      ],
    },
    {
      id: 'ocr-review',
      title: 'Revisar Resultados',
      description: 'Após o escaneamento, você pode revisar e editar os medicamentos detectados antes de salvar.',
      icon: 'eye' as IconName,
      tips: [
        'Confira se nome e dosagem estão corretos',
        'Ajuste horários conforme necessário',
        'Desmarque medicamentos que não quer adicionar',
      ],
    },
  ],

  // Quick tour for Calendar
  calendar: [
    {
      id: 'calendar-intro',
      title: 'Calendário de Adesão',
      description: 'Visualize seu histórico de adesão mensal. Cores diferentes indicam diferentes níveis de adesão.',
      icon: 'calendar' as IconName,
      tips: [
        'Verde = Dia perfeito (100%)',
        'Amarelo = Adesão parcial (50-99%)',
        'Vermelho = Baixa adesão (<50%)',
        'Cinza = Dias futuros',
      ],
    },
  ],

  // Quick tour for Charts
  charts: [
    {
      id: 'charts-intro',
      title: 'Gráficos Avançados',
      description: 'Três tipos de gráficos para entender seus padrões de adesão.',
      icon: 'chart' as IconName,
      tips: [
        'Tendências: evolução ao longo do tempo',
        'Heatmap: horários mais problemáticos',
        'Distribuição: organização dos medicamentos',
      ],
    },
  ],
};
