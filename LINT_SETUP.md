# Configuração ESLint - Resumo

## Status

✅ **Configuração completa**: Todos os packages agora têm configuração ESLint funcionando.

## Packages Configurados

### ✅ @health-med/config
- Preset base com TypeScript e Prettier
- Dependências: `@typescript-eslint/parser`, `@typescript-eslint/eslint-plugin`, `eslint-config-prettier`

### ✅ @health-med/db
- Estende o preset base
- Caminho relativo: `../../packages/config/eslint-preset.js`
- Dependências instaladas localmente

### ✅ @health-med/ui
- Estende o preset base + plugins React
- Plugins: `react`, `react-hooks`
- Caminho relativo: `../../packages/config/eslint-preset.js`
- Dependências instaladas localmente

### ✅ @health-med/api
- Estende o preset base
- Caminho relativo: `../../packages/config/eslint-preset.js`
- Dependências instaladas localmente
- ⚠️ 13 warnings (principalmente `any` types e variáveis não usadas)

### ⚠️ @health-med/mobile
- Estende o preset base + plugins React
- Plugins: `react`, `react-hooks`
- Caminho relativo: `../../packages/config/eslint-preset.js`
- `.eslintignore` criado para ignorar `mobile-broken/`
- Regras ajustadas para React Native (permite require condicional, declarações em case, etc.)
- ⚠️ Ainda possui erros e warnings - muitos são falsos positivos do TypeScript/ESLint com padrões do React Native
- ✅ Corrigido: `@ts-ignore` → `@ts-expect-error` em todos os arquivos
- ✅ Corrigido: Import do `ErrorBoundary` do `react-native-error-boundary`

## Comandos

```bash
# Lint de todos os packages
npm run lint

# Lint de um package específico
cd packages/db && npm run lint
cd packages/ui && npm run lint
cd packages/api && npm run lint
cd apps/mobile && npm run lint
```

## Próximos Passos

1. **Corrigir erros no mobile**: 81 erros precisam ser resolvidos
2. **Reduzir warnings**: Especialmente `any` types e variáveis não usadas
3. **Adicionar regras específicas**: Para React Native se necessário

## Arquivos Criados/Modificados

- `packages/ui/.eslintrc.js` - Criado
- `packages/db/.eslintrc.js` - Corrigido (caminho relativo)
- `packages/api/.eslintrc.js` - Já estava correto
- `apps/mobile/.eslintrc.js` - Atualizado com plugins React
- `apps/mobile/.eslintignore` - Criado para ignorar `mobile-broken/`
- `apps/mobile/mobile-broken/.eslintrc.js` - Corrigido (caminho relativo)

## Dependências Instaladas

- `@typescript-eslint/parser` e `@typescript-eslint/eslint-plugin` em todos os packages
- `eslint-config-prettier` em todos os packages
- `eslint-plugin-react` e `eslint-plugin-react-hooks` em `ui` e `mobile`

