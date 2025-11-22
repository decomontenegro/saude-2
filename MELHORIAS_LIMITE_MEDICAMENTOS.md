# Melhorias no Tratamento de Limite de Medicamentos

## Data: 20/11/2025

## Problema Identificado

Ao tentar salvar medicamentos após o OCR, o usuário recebia um erro genérico quando o limite do plano era excedido. O erro não era claro sobre:
- Quantos medicamentos o usuário já tinha
- Quantos estava tentando adicionar
- Quantos ainda podiam ser adicionados
- O que fazer para resolver o problema

## Soluções Implementadas

### 1. Verificação Prévia de Limite (Frontend)

**Arquivo:** `apps/mobile/src/screens/medication/OCRReviewScreen.tsx`

- Adicionada query para buscar medicamentos ativos antes de salvar
- Adicionada query para buscar o plano do usuário (`subscription.getCurrent`)
- Cálculo dinâmico do limite baseado no plano:
  - Free: 8 medicamentos
  - Premium: 50 medicamentos
  - Family: 200 medicamentos
- Verificação antes de tentar salvar, evitando requisições desnecessárias

### 2. Mensagens de Erro Melhoradas (Backend)

**Arquivo:** `packages/api/src/routers/medication.ts`

- Mensagem de erro mais informativa incluindo:
  - Nome do plano atual
  - Quantidade de medicamentos existentes
  - Quantidade tentando adicionar
  - Quantidade que ainda pode ser adicionada

**Exemplo:**
```
Você atingiu o limite de 8 medicamentos do plano gratuito. 
Você tem 6 medicamento(s) e está tentando adicionar 6. 
Você pode adicionar apenas mais 2 medicamento(s).
```

### 3. Interface Visual de Aviso

**Arquivo:** `apps/mobile/src/screens/medication/OCRReviewScreen.tsx`

- Aviso visual quando o limite está próximo ou excedido
- Mostra quantos medicamentos podem ser adicionados
- Botão adapta-se ao estado:
  - Normal: "Adicionar X medicamento(s)"
  - Limite atingido: "Limite Atingido - Ver Planos"
  - Desabilitado quando não há mais espaço

### 4. Fluxo Inteligente de Seleção

Quando o usuário seleciona mais medicamentos do que o limite permite:

1. **Antes de salvar:** Mostra alerta informativo
2. **Opções oferecidas:**
   - Adicionar apenas os que cabem no limite (ajusta seleção automaticamente)
   - Ver planos/upgrade
   - Cancelar

3. **Após ajuste:** Salva automaticamente apenas os medicamentos que cabem

### 5. Tratamento de Erro Aprimorado

**Arquivo:** `apps/mobile/src/screens/medication/OCRReviewScreen.tsx`

- Handler de erro detecta se é erro de limite
- Mostra mensagem específica com opções de ação
- Permite ajustar seleção e tentar novamente
- Oferece navegação para tela de planos

## Melhorias Técnicas

### Correções de Linting

1. **Variáveis não usadas:**
   - Removido `useEffect` não usado em `Checkbox.tsx`
   - Removido `ViewStyle` não usado em `EmptyState.tsx`
   - Removido `ctx` não usado em `assistant.ts`
   - Removido `publicProcedure` não usado em `caregiver.ts`
   - Removido `TRPCError` não usado em `medicationLog.ts`

2. **Tipos `any` melhorados:**
   - `assistant.ts`: Usa `MedicationIntent` em vez de `any`
   - `medicationLog.ts`: Usa `PrismaClient` em vez de `any`
   - `statistics.ts`: Usa verificação de array em vez de `any[]`

## Benefícios

1. **Melhor UX:** Usuário entende claramente o problema e as opções
2. **Menos frustração:** Não precisa descobrir sozinho o que fazer
3. **Conversão:** Facilita upgrade quando limite é atingido
4. **Prevenção:** Evita erros desnecessários com verificação prévia
5. **Código mais limpo:** Menos warnings de linting

## Próximos Passos Sugeridos

1. ✅ Implementar navegação para tela de planos quando limite é atingido
2. ✅ Adicionar testes para o fluxo de limite de medicamentos
3. ✅ Documentar limites de cada plano na documentação do produto
4. ✅ Considerar mostrar limite restante em outras telas (ex: lista de medicamentos)

## Arquivos Modificados

- `apps/mobile/src/screens/medication/OCRReviewScreen.tsx`
- `packages/api/src/routers/medication.ts`
- `packages/ui/src/components/Checkbox.tsx`
- `packages/ui/src/components/EmptyState.tsx`
- `packages/api/src/routers/assistant.ts`
- `packages/api/src/routers/caregiver.ts`
- `packages/api/src/routers/medicationLog.ts`
- `packages/api/src/routers/statistics.ts`

