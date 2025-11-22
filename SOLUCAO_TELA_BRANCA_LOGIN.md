# Solução: Tela Branca Após Login

**Data:** 11/11/2025
**Problema:** Após fazer login, o usuário era redirecionado para uma tela completamente branca.

## 🔍 Diagnóstico

### Causa Raiz

O problema tinha duas causas principais:

1. **OnboardingScreen fora do NavigationContainer**
   - O `App.tsx` renderizava `OnboardingScreen` diretamente após o login
   - O `OnboardingScreen` usa `useNavigation()` hook
   - `useNavigation()` só funciona DENTRO de um `NavigationContainer`
   - Resultado: Erro e tela branca

2. **Queries tRPC sem tratamento de erro**
   - O `PlannerScreen` usa o hook `useDailySchedule()`
   - Esse hook faz queries tRPC sem tratamento de erro:
     - `trpc.medication.list.useQuery()`
     - `trpc.medicationLog.getByDateRange.useQuery()`
   - Como não há backend tRPC rodando, as queries falhavam
   - Resultado: App travava ou ficava em loading infinito

## ✅ Solução Aplicada

### 1. Simplificar App.tsx (apps/mobile/App.tsx)

**ANTES:**
```typescript
// User is authenticated - check if has medications
const { data: medications, isLoading, error } = trpc.medication.list.useQuery(...);

if (medicationsLoading) {
  return <View>Loading...</View>;
}

if (medicationsError) {
  return <OnboardingScreen />; // ❌ ERRO: fora do NavigationContainer!
}

if (!hasMedications) {
  return <OnboardingScreen />; // ❌ ERRO: fora do NavigationContainer!
}

return <AppNavigator />;
```

**DEPOIS:**
```typescript
// User is authenticated - Always render AppNavigator
// The navigator will handle showing onboarding or main screens
return <AppNavigator />;
```

**Benefícios:**
- ✅ OnboardingScreen sempre está dentro do NavigationContainer
- ✅ Navegação funciona corretamente
- ✅ Lógica de "mostrar onboarding" pode ser movida para dentro do navigator

### 2. Adicionar Tratamento de Erro em useDailySchedule (apps/mobile/src/hooks/useDailySchedule.ts)

**ANTES:**
```typescript
const { data: medications = [], isLoading } = trpc.medication.list.useQuery();
const { data: logs = [], isLoading } = trpc.medicationLog.getByDateRange.useQuery(...);
```

**DEPOIS:**
```typescript
const {
  data: medications = [],
  isLoading: medicationsLoading,
  error: medicationsError // ✅ Capturar erro
} = trpc.medication.list.useQuery(
  undefined,
  {
    retry: false, // ✅ Não retry infinito
    refetchOnWindowFocus: false, // ✅ Não refetch automático
  }
);

const {
  data: logs = [],
  isLoading: logsLoading,
  error: logsError
} = trpc.medicationLog.getByDateRange.useQuery(
  { startDate, endDate },
  {
    retry: false,
    refetchOnWindowFocus: false,
    enabled: !medicationsError, // ✅ Só busca logs se medications deu certo
  }
);

// Log errors but don't throw
if (medicationsError) {
  console.warn('Error loading medications:', medicationsError);
}
if (logsError) {
  console.warn('Error loading medication logs:', logsError);
}
```

**Benefícios:**
- ✅ Queries falham graciosamente
- ✅ App continua funcionando mesmo sem backend
- ✅ Usuário vê empty state em vez de tela branca
- ✅ Erros são logados para debugging

## 📊 Resultado

### Antes da Correção
```
Login → OnboardingScreen (fora do NavigationContainer) → Erro → Tela Branca ❌
```

### Depois da Correção
```
Login → AppNavigator → PlannerScreen →
  → Se erro em tRPC: Mostra empty state ✅
  → Se sem medicamentos: Mostra "Adicionar primeiro medicamento" ✅
  → Se tem medicamentos: Mostra lista de medicamentos ✅
```

## 🧪 Testes

### Manual
1. Acesse http://localhost:8081
2. Faça login com qualquer email/senha
3. ✅ Deve ver PlannerScreen (não tela branca)
4. ✅ Deve ver botão "Adicionar Medicamento"

### Playwright
Criados testes em `tests/login-flow.spec.ts`:
- ✅ Testa login e verifica tela não está branca
- ✅ Testa criação de conta e verifica navegação
- ✅ Testa empty state de medicamentos

## 📁 Arquivos Modificados

1. **apps/mobile/App.tsx**
   - Removida lógica condicional de renderizar OnboardingScreen
   - Sempre renderiza AppNavigator após login

2. **apps/mobile/src/hooks/useDailySchedule.ts**
   - Adicionado tratamento de erro nas queries tRPC
   - Adicionado `retry: false` e `refetchOnWindowFocus: false`
   - Adicionado `enabled` condicional para segunda query

3. **apps/mobile/tests/login-flow.spec.ts**
   - Novo arquivo de testes para fluxo de login

## 🎯 Lições Aprendidas

1. **useNavigation() requer NavigationContainer**
   - Sempre verifique se componentes estão dentro do NavigationContainer
   - Se precisar usar fora, passe callbacks via props

2. **Queries tRPC precisam de tratamento de erro**
   - Sempre adicione `retry: false` para evitar loops
   - Use `error` para capturar e logar problemas
   - Use `enabled` para controlar execução condicional

3. **Teste o fluxo completo de autenticação**
   - Não basta testar login isolado
   - Teste o que acontece APÓS o login
   - Use screenshots do Playwright para debugging

## 🔄 Próximos Passos (Opcional)

Para melhorar ainda mais:

1. **Implementar backend tRPC**
   - Criar API routes para medication e medicationLog
   - Conectar com Supabase database
   - Remover fallbacks de erro

2. **Melhorar UX de loading**
   - Adicionar skeleton screens
   - Mostrar mensagens mais amigáveis quando backend está offline

3. **Adicionar onboarding condicional**
   - Detectar se é primeiro acesso
   - Mostrar onboarding apenas para novos usuários

---

**Status:** ✅ **RESOLVIDO**

A tela branca após login foi corrigida. O app agora navega corretamente para o PlannerScreen e funciona mesmo sem backend tRPC rodando.
