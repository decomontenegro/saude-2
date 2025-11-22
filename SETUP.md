# Guia de Setup - Health Medication Manager

Este guia te ajudará a configurar o ambiente de desenvolvimento do Health Medication Manager.

## 📋 Pré-requisitos

- Node.js 18+ instalado
- npm 10+ instalado
- Expo CLI instalado globalmente: `npm install -g expo-cli`
- Conta no Supabase (https://supabase.com)
- Conta no Google Cloud (para OCR)
- Conta no OpenAI (para assistente IA)

## 🚀 Instalação

### 1. Instalar dependências

```bash
# Na raiz do projeto
npm install
```

### 2. Configurar Supabase

1. Crie um projeto no Supabase
2. Vá em Settings > API
3. Copie a `URL` e a `anon/public key`
4. Execute as migrations do Prisma:

```bash
cd packages/db
npx prisma migrate dev --name init
```

### 3. Configurar variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto com:

```env
# Database
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres"

# Supabase
EXPO_PUBLIC_SUPABASE_URL="https://[YOUR-PROJECT-REF].supabase.co"
EXPO_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"

# API
EXPO_PUBLIC_API_URL="http://localhost:3000/api/trpc"

# Google Cloud (OCR)
GOOGLE_CLOUD_PROJECT_ID="your-project-id"
GOOGLE_CLOUD_API_KEY="your-api-key"

# OpenAI
OPENAI_API_KEY="sk-your-openai-key"

# Stripe (opcional no início)
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
```

### 4. Gerar Prisma Client

```bash
cd packages/db
npm run db:generate
```

### 5. Executar o app mobile

```bash
cd apps/mobile
npm start
```

## 📱 Executar no dispositivo

### iOS (requer macOS)

```bash
cd apps/mobile
npm run ios
```

### Android

```bash
cd apps/mobile
npm run android
```

### Web

```bash
cd apps/mobile
npm run web
```

## 🔧 Scripts úteis

### Monorepo

```bash
# Rodar todos os apps em desenvolvimento
npm run dev

# Build de todos os packages
npm run build

# Lint
npm run lint

# Type check
npm run type-check
```

### Database

```bash
cd packages/db

# Abrir Prisma Studio
npm run db:studio

# Criar migration
npm run db:migrate

# Push schema sem migration
npm run db:push
```

## 🗄️ Estrutura do Banco de Dados

O schema do Prisma está em `packages/db/prisma/schema.prisma`.

Principais tabelas:
- `User`: Usuários do sistema
- `Medication`: Medicamentos cadastrados
- `MedicationLog`: Registro de doses tomadas/puladas
- `Prescription`: Receitas médicas com OCR
- `DailyNote`: Notas diárias e humor
- `Caregiver`: Relacionamento paciente-cuidador
- `UserStreak`: Controle de streaks
- `Achievement`: Conquistas do usuário

## 🔐 Autenticação

A autenticação é feita via Supabase Auth com suporte a:
- Email/senha
- Google OAuth
- Apple Sign In (iOS)

## 🎨 Design System

O design system está em `packages/ui` e inclui:
- 3 modos de interface (Padrão, Simples, Cuidador)
- Componentes base (Button, Input, Card, Checkbox, etc.)
- Tema com cores, espaçamento e tipografia

## 📸 OCR de Receitas

Para configurar o OCR:

1. Ative a Google Cloud Vision API
2. Crie uma Service Account Key
3. Configure as variáveis de ambiente

## 🤖 Assistente IA

O assistente usa GPT-4 da OpenAI:

1. Obtenha uma API key em https://platform.openai.com
2. Configure `OPENAI_API_KEY`

## 🔔 Notificações Push

As notificações usam Firebase Cloud Messaging:

1. Crie um projeto no Firebase
2. Baixe o arquivo de configuração
3. Configure no `app.json`

## 🐛 Troubleshooting

### Erro ao rodar o Expo

```bash
# Limpar cache
cd apps/mobile
npx expo start --clear
```

### Erro no Prisma

```bash
cd packages/db
rm -rf node_modules
npm install
npm run db:generate
```

### Erro no monorepo

```bash
# Na raiz
rm -rf node_modules
rm -rf apps/*/node_modules
rm -rf packages/*/node_modules
npm install
```

## 📚 Recursos

- [Documentação do Expo](https://docs.expo.dev)
- [Documentação do Supabase](https://supabase.com/docs)
- [Documentação do tRPC](https://trpc.io/docs)
- [Documentação do Prisma](https://www.prisma.io/docs)
- [React Native](https://reactnative.dev/docs/getting-started)

## 🤝 Contribuindo

1. Crie uma branch para sua feature
2. Faça commits semânticos
3. Execute `npm run lint` e `npm run type-check`
4. Abra um Pull Request

## 📝 Próximos Passos

Veja o arquivo `health-medication-manager.plan.md` para o roadmap completo do projeto.

### Fase 1 - MVP (próximas semanas)
- [ ] Finalizar design system
- [ ] Implementar autenticação completa
- [ ] Criar tela de OCR funcional
- [ ] Implementar planner diário
- [ ] Configurar notificações
- [ ] Criar histórico básico

### Fase 2 - Engajamento
- [ ] Sistema de cuidadores
- [ ] Gamificação sutil
- [ ] Relatórios PDF
- [ ] Modo "Dia Difícil"

### Fase 3 - Monetização
- [ ] Integração Stripe
- [ ] Paywall strategy
- [ ] Planos Premium e Family

