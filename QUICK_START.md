# 🚀 Quick Start - Health Medication Manager

Guia rápido para começar a usar o projeto.

---

## ⚡ Setup Rápido (5 minutos)

### 1. Instalar Dependências

```bash
npm install --legacy-peer-deps
```

### 2. Configurar Variáveis de Ambiente

Crie arquivo `.env` na raiz:

```env
# Supabase (OBRIGATÓRIO)
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres"
EXPO_PUBLIC_SUPABASE_URL="https://[PROJECT].supabase.co"
EXPO_PUBLIC_SUPABASE_ANON_KEY="[ANON_KEY]"

# API (para desenvolvimento local)
EXPO_PUBLIC_API_URL="http://localhost:3000/api/trpc"

# Google Cloud Vision (OPCIONAL - para OCR)
GOOGLE_CLOUD_API_KEY="[API_KEY]"

# OpenAI (OPCIONAL - para Assistente IA)
OPENAI_API_KEY="sk-[API_KEY]"
```

### 3. Setup do Banco de Dados

```bash
cd packages/db
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Rodar o App

```bash
cd apps/mobile
npm start
```

Pressione `i` (iOS), `a` (Android) ou `w` (web).

---

## 📱 Testar o App

### Fluxo Básico:

1. **Criar conta** → Welcome → Sign Up
2. **Adicionar medicamento** → Planner → "+ Adicionar Medicamento"
3. **Marcar dose** → Planner → Clicar no checkbox
4. **Ver histórico** → Aba "Histórico"

---

## 🔧 Comandos Úteis

```bash
# Desenvolvimento
npm run dev              # Rodar tudo
cd apps/mobile && npm start  # Apenas mobile

# Database
cd packages/db
npx prisma studio       # Interface visual do banco
npx prisma migrate dev  # Criar nova migration
npx prisma generate     # Regenerar client

# Build e Deploy
npm run build           # Build tudo
npm run type-check      # Verificar tipos
npm run lint           # Verificar código
```

---

## 📚 Documentação Completa

- **README.md** - Visão geral do projeto
- **SETUP.md** - Guia detalhado de instalação
- **NEXT_STEPS.md** - Roadmap completo
- **CONTRIBUTING.md** - Padrões de código
- **COMPLETION_STATUS.md** - Status detalhado
- **FINAL_IMPLEMENTATION.md** - Resumo técnico

---

## ⚠️ Problemas Comuns

### Erro ao instalar dependências
```bash
npm install --legacy-peer-deps
```

### Erro no Prisma
```bash
cd packages/db
rm -rf node_modules
npm install
npx prisma generate
```

### Erro no Metro (Expo)
```bash
cd apps/mobile
npx expo start --clear
```

### Erro de tipos TypeScript
```bash
npm run type-check
# Corrigir erros ou usar @ts-ignore temporariamente
```

---

## 🎯 Próximos Passos

1. ✅ Configurar Supabase (30 min)
2. ✅ Testar app em dispositivo (1 hora)
3. ⏭️ Configurar Google Vision (30 min)
4. ⏭️ Configurar OpenAI (15 min)
5. ⏭️ Configurar Firebase (1 hora)

---

**💙 Boa sorte com o desenvolvimento!**

