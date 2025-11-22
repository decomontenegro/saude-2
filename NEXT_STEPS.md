# Próximos Passos - Health Medication Manager

Este documento detalha os próximos passos para completar o MVP do Health Medication Manager.

## ✅ O que já foi feito

### Infraestrutura ✓
- [x] Monorepo com Turborepo configurado
- [x] Estrutura de packages (api, db, ui, config)
- [x] TypeScript configurado em todos os packages
- [x] ESLint e Prettier configurados

### Backend ✓
- [x] Prisma schema completo com todas as tabelas
- [x] tRPC configurado com routers
- [x] Context e autenticação estruturados
- [x] Routers: user, medication, medicationLog

### Frontend/Mobile ✓
- [x] App React Native com Expo
- [x] Design system adaptável (3 modos)
- [x] Tema com cores, tipografia, espaçamento
- [x] Componentes base (Button, Input, Card, Checkbox, EmptyState)
- [x] Telas de autenticação (Welcome, SignIn, SignUp)
- [x] Tela de onboarding contextual
- [x] Integração com Supabase Auth
- [x] tRPC client configurado

---

## 🚧 Próximos Passos Imediatos

### 1. Finalizar Autenticação (1-2 dias)

**Tarefas:**
- [ ] Implementar trigger no Supabase para criar perfil de usuário após signup
- [ ] Adicionar validação de email
- [ ] Implementar OAuth com Google
- [ ] Adicionar biometria (Face ID / Touch ID)
- [ ] Testar fluxo completo de auth

**Arquivos a criar/modificar:**
- `packages/db/prisma/migrations/add_user_trigger.sql`
- `apps/mobile/src/hooks/useBiometrics.ts`

### 2. Implementar OCR de Receitas (3-4 dias)

**Tarefas:**
- [ ] Criar tela de câmera para capturar receita
- [ ] Implementar crop e rotate de imagem
- [ ] Integrar Google Vision API
- [ ] Criar parser de texto para estruturar medicamentos
- [ ] Implementar tela de revisão dos medicamentos detectados
- [ ] Adicionar fallback manual se OCR falhar
- [ ] Testar com receitas reais

**Arquivos a criar:**
- `apps/mobile/src/screens/medication/OCRCameraScreen.tsx`
- `apps/mobile/src/screens/medication/OCRReviewScreen.tsx`
- `packages/api/src/services/ocr.ts`
- `packages/api/src/services/gptParser.ts`
- `packages/api/src/routers/prescription.ts`

**Exemplo de implementação OCR:**

```typescript
// packages/api/src/services/ocr.ts
import vision from '@google-cloud/vision';

export async function extractTextFromImage(imageUrl: string) {
  const client = new vision.ImageAnnotatorClient();
  const [result] = await client.textDetection(imageUrl);
  const text = result.fullTextAnnotation?.text || '';
  return text;
}
```

### 3. Cadastro Manual de Medicamentos (2-3 dias)

**Tarefas:**
- [ ] Criar wizard de 3 steps
- [ ] Implementar autocomplete de medicamentos (lista estática inicial)
- [ ] Criar seletor visual de períodos do dia
- [ ] Implementar validação de formulário com Zod
- [ ] Adicionar preview antes de salvar
- [ ] Animação de sucesso ao criar medicamento
- [ ] Conectar com API tRPC

**Arquivos a criar:**
- `apps/mobile/src/screens/medication/AddMedicationWizard.tsx`
- `apps/mobile/src/screens/medication/Step1Basic.tsx`
- `apps/mobile/src/screens/medication/Step2Schedule.tsx`
- `apps/mobile/src/screens/medication/Step3Details.tsx`
- `apps/mobile/src/components/PeriodSelector.tsx`
- `apps/mobile/src/data/medicationsList.ts`

### 4. Assistente IA Conversacional (3-4 dias)

**Tarefas:**
- [ ] Criar interface de chat
- [ ] Integrar OpenAI GPT-4 com structured outputs
- [ ] Implementar parsing de mensagens
- [ ] Criar sistema de confirmação
- [ ] Adicionar histórico de conversas
- [ ] Implementar correção de mal-entendidos
- [ ] Testar com diferentes inputs

**Arquivos a criar:**
- `apps/mobile/src/screens/medication/ChatAssistantScreen.tsx`
- `apps/mobile/src/components/ChatBubble.tsx`
- `apps/mobile/src/components/ChatInput.tsx`
- `packages/api/src/services/aiAssistant.ts`
- `packages/api/src/routers/assistant.ts`

**Exemplo de prompt GPT-4:**

```typescript
const systemPrompt = `
Você é um assistente empático que ajuda pessoas a cadastrar medicamentos.
Extraia informações e retorne JSON estruturado.

Exemplo input: "Tomo Losartana 50mg de manhã"
Exemplo output: {
  "name": "Losartana",
  "dosage": "50mg",
  "times": [{"time": "08:00", "period": "morning"}],
  "frequency": "daily",
  "duration": "continuous"
}
`;
```

### 5. Planner Diário (4-5 dias)

**Tarefas:**
- [ ] Criar tela principal do planner
- [ ] Implementar listagem por períodos (accordion)
- [ ] Criar checkbox animado com microinterações
- [ ] Implementar swipe actions (pular, adiar)
- [ ] Criar micro-modal de humor ao marcar dose
- [ ] Adicionar indicadores visuais de status
- [ ] Implementar cálculo de progresso do dia
- [ ] Conectar com API para salvar logs
- [ ] Adicionar pull-to-refresh

**Arquivos a criar:**
- `apps/mobile/src/screens/home/PlannerScreen.tsx`
- `apps/mobile/src/components/MedicationItem.tsx`
- `apps/mobile/src/components/PeriodSection.tsx`
- `apps/mobile/src/components/MoodModal.tsx`
- `apps/mobile/src/hooks/useDailySchedule.ts`
- `apps/mobile/src/hooks/useMarkDose.ts`

**Features importantes:**
```typescript
// Calcular doses do dia
function generateDailySchedule(medications: Medication[], date: Date) {
  // Gerar lista de doses baseado em horários e frequência
}

// Marcar como tomado
async function markAsTaken(medicationId: string, scheduledTime: Date, mood?: number) {
  // Salvar log + atualizar streak
}
```

### 6. Notificações Push (2-3 dias)

**Tarefas:**
- [ ] Configurar Firebase Cloud Messaging
- [ ] Solicitar permissões de notificação
- [ ] Implementar scheduling local de notificações
- [ ] Criar diferentes tipos de notificação (lembrete, atrasado, streak)
- [ ] Implementar deep linking
- [ ] Adicionar action buttons nas notificações
- [ ] Criar tela de configurações de notificações

**Arquivos a criar:**
- `apps/mobile/src/services/notifications.ts`
- `apps/mobile/src/hooks/useNotifications.ts`
- `apps/mobile/src/screens/settings/NotificationSettings.tsx`

### 7. Histórico e Estatísticas (3-4 dias)

**Tarefas:**
- [ ] Integrar react-native-calendars
- [ ] Criar visualização mensal com cores
- [ ] Implementar bottom sheet de detalhes do dia
- [ ] Calcular estatísticas (taxa de adesão, etc)
- [ ] Criar gráfico simples de linha (recharts ou victory-native)
- [ ] Implementar filtros de período
- [ ] Adicionar loading states

**Arquivos a criar:**
- `apps/mobile/src/screens/history/HistoryScreen.tsx`
- `apps/mobile/src/components/AdherenceCalendar.tsx`
- `apps/mobile/src/components/DayDetails.tsx`
- `apps/mobile/src/components/StatsCard.tsx`
- `apps/mobile/src/hooks/useAdherenceData.ts`

### 8. Navegação Principal (1-2 dias)

**Tarefas:**
- [ ] Configurar React Navigation
- [ ] Criar Bottom Tab Navigator
- [ ] Implementar Stack Navigator para cada tab
- [ ] Adicionar animações de transição
- [ ] Configurar deep linking
- [ ] Testar navegação completa

**Arquivos a criar:**
- `apps/mobile/src/navigation/AppNavigator.tsx`
- `apps/mobile/src/navigation/HomeStack.tsx`
- `apps/mobile/src/navigation/HistoryStack.tsx`
- `apps/mobile/src/navigation/ProfileStack.tsx`

### 9. Perfil e Configurações (2-3 dias)

**Tarefas:**
- [ ] Criar tela de perfil
- [ ] Implementar edição de perfil
- [ ] Adicionar seletor de modo de interface
- [ ] Criar tela de configurações
- [ ] Implementar configurações de notificação
- [ ] Adicionar opção de exportar dados
- [ ] Implementar delete account com confirmação

**Arquivos a criar:**
- `apps/mobile/src/screens/profile/ProfileScreen.tsx`
- `apps/mobile/src/screens/profile/EditProfileScreen.tsx`
- `apps/mobile/src/screens/settings/SettingsScreen.tsx`

---

## 🎯 MVP Completo (Estimativa: 6-8 semanas)

Após completar os passos acima, você terá:

✅ Autenticação completa  
✅ Três formas de adicionar medicamentos (OCR, Chat, Manual)  
✅ Planner diário funcional  
✅ Notificações push  
✅ Histórico com calendário visual  
✅ Perfil e configurações  

---

## 🚀 Fase 2 - Features de Engajamento (4-6 semanas)

### 1. Gamificação Sutil
- Sistema de streaks
- Achievements
- Micro-celebrações
- Mensagens motivacionais

### 2. Modo "Dia Difícil"
- Interface ultra-simplificada
- Botão de emergência no planner
- Notificação para cuidador

### 3. Sistema de Cuidadores
- Convites por link
- Permissões granulares
- Dashboard do cuidador
- Notificações de alertas

### 4. Relatórios PDF
- Geração com react-pdf
- Múltiplos templates
- Filtros de período
- Export e compartilhamento

---

## 💰 Fase 3 - Monetização (2-3 semanas)

### 1. Estrutura de Planos
- Implementar limites do plano free
- Criar lógica de upgrade

### 2. Paywall Strategy
- Soft paywalls em momentos estratégicos
- Tela de comparação de planos
- Trial de 7 dias

### 3. Integração Stripe
- Checkout nativo
- Gerenciamento de assinatura
- Webhooks

---

## 📊 Métricas e Analytics

**Implementar:**
- [ ] Analytics básico (Amplitude ou Mixpanel)
- [ ] Crash reporting (Sentry)
- [ ] Performance monitoring
- [ ] A/B testing framework

---

## 🧪 Testes

**Prioridades de teste:**

1. **Unit Tests** (alta prioridade)
   - Validações e parsers
   - Cálculos de adesão
   - Formatters e utils

2. **Integration Tests** (média prioridade)
   - tRPC routes
   - Database operations
   - Auth flows

3. **E2E Tests** (baixa prioridade inicial)
   - Fluxo de signup
   - Adicionar medicamento
   - Marcar dose

---

## 📱 Deploy

### Expo EAS Build

```bash
# iOS
eas build --platform ios

# Android
eas build --platform android
```

### Submit para Stores

```bash
# iOS App Store
eas submit --platform ios

# Google Play Store
eas submit --platform android
```

---

## 🎨 Design Assets Necessários

- [ ] Logo do app (1024x1024)
- [ ] Ícone do app (múltiplos tamanhos)
- [ ] Splash screen
- [ ] Screenshots para stores (iOS e Android)
- [ ] Feature graphic (Google Play)
- [ ] Promotional materials

---

## 📝 Documentação para Lançamento

- [ ] Privacy Policy
- [ ] Terms of Service
- [ ] FAQ para usuários
- [ ] Tutorial in-app (opcional)
- [ ] Press kit
- [ ] Landing page

---

## 🔐 Checklist de Segurança

- [ ] Audit de dependências
- [ ] Implementar rate limiting
- [ ] Adicionar CORS apropriado
- [ ] Configurar CSP headers
- [ ] Implementar refresh token rotation
- [ ] Audit de logs (não logar dados sensíveis)
- [ ] Penetration testing

---

## 🌍 Preparar para Escala

- [ ] Adicionar caching (Redis)
- [ ] Implementar CDN para assets
- [ ] Otimizar queries do banco
- [ ] Configurar auto-scaling
- [ ] Monitoramento e alertas
- [ ] Backup automático do banco

---

## 📞 Suporte

Após lançamento:
- [ ] Configurar sistema de tickets
- [ ] Email de suporte
- [ ] FAQ atualizado
- [ ] Chat in-app (opcional)
- [ ] Community (Discord/Forum)

---

## 🎯 Métricas de Sucesso do MVP

**Primeiros 3 meses:**
- Retenção D7: > 40%
- Retenção D30: > 25%
- Taxa de adoção OCR: > 60%
- Uso diário: 5+ dias/semana
- Conversão Free → Premium: > 3%
- NPS: > 40

---

## 💡 Ideias para Futuro

- App nativo (React Native ou Swift/Kotlin)
- Integração com farmácias
- Base de interações medicamentosas
- Assistente por voz
- Widget para smartwatch
- Dashboard para médicos (B2B2C)
- Comunidade de suporte
- Biblioteca educativa sobre medicamentos

---

**Lembre-se:** Foco no MVP primeiro. Valide com usuários reais antes de adicionar features complexas!

🚀 **Vamos construir algo incrível!**

