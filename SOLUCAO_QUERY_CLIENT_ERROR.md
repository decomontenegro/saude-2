# Solução: queryClient.getMutationDefaults is not a function

**Data:** 11/11/2025
**Erro:** `queryClient.getMutationDefaults is not a function`

## 🔍 Diagnóstico

### Mensagem de Erro Completa
```
Erro ao carregar app
queryClient.getMutationDefaults is not a function
Verifique o console do navegador para mais detalhes.
```

### Causa Raiz

**Incompatibilidade de versões** entre React Query e tRPC:

| Pacote | Versão Instalada | Versão Esperada |
|--------|-----------------|-----------------|
| `@tanstack/react-query` | **5.90.7** ❌ | ^4.18.0 ✅ |
| `@trpc/react-query` | 10.45.2 | 10.45.2 |
| `@trpc/client` | 10.45.2 | 10.45.2 |

**Problema:** tRPC v10 é compatível com React Query v4, mas o projeto estava usando React Query v5, que tem breaking changes na API.

O método `getMutationDefaults()` não existe mais no React Query v5, mas o tRPC v10 ainda tenta usá-lo.

## ✅ Solução

### Downgrade do React Query para v4

```bash
cd apps/mobile
npm install @tanstack/react-query@^4.36.1 --legacy-peer-deps
```

### Por que v4 e não v5?

- tRPC v10 é estável e testado com React Query v4
- tRPC v11 (ainda em beta) suporta React Query v5
- Downgrade é mais seguro que upgrade do tRPC

## 📊 Resultado

### Antes
```
❌ queryClient.getMutationDefaults is not a function
❌ App não carrega
❌ Tela de erro vermelha
```

### Depois
```
✅ App carrega normalmente
✅ React Query v4 compatível com tRPC v10
✅ Todas as queries e mutations funcionando
```

## 🧪 Verificação

1. Verificar versões instaladas:
```bash
cd apps/mobile
npm list @tanstack/react-query @trpc/react-query
```

Deve mostrar:
```
├── @tanstack/react-query@4.36.1
└─┬ @trpc/react-query@10.45.2
  └── @tanstack/react-query@4.36.1 deduped
```

2. Testar o app:
```bash
npm start
# Acessar http://localhost:8081
```

✅ Não deve mais aparecer erro de `getMutationDefaults`

## 🔄 Alternativas (Futuro)

Se quiser usar React Query v5 no futuro:

### Opção 1: Upgrade tRPC para v11
```bash
npm install @trpc/client@next @trpc/react-query@next --legacy-peer-deps
npm install @tanstack/react-query@^5.0.0 --legacy-peer-deps
```

**Nota:** tRPC v11 ainda está em beta, não recomendado para produção.

### Opção 2: Esperar tRPC v11 estável
Aguardar lançamento oficial do tRPC v11 que tem suporte completo para React Query v5.

## 📁 Arquivos Afetados

- `apps/mobile/package.json` - Versão do @tanstack/react-query alterada
- `apps/mobile/src/providers/AppProviders.tsx` - Funcionando com v4
- `apps/mobile/src/hooks/useDailySchedule.ts` - Queries funcionando

## 🎯 Lições Aprendidas

1. **Sempre verificar compatibilidade de versões** entre bibliotecas relacionadas
2. **React Query v4 vs v5** tem breaking changes significativos
3. **tRPC v10 requer React Query v4** para funcionar corretamente
4. **Usar `--legacy-peer-deps`** ao instalar no mobile para evitar conflitos

## 📚 Referências

- [tRPC v10 Docs](https://trpc.io/docs/v10)
- [React Query v4 Migration Guide](https://tanstack.com/query/v4/docs/react/guides/migrating-to-react-query-4)
- [tRPC + React Query Compatibility](https://trpc.io/docs/react-query)

---

**Status:** ✅ **RESOLVIDO**

O erro foi corrigido com o downgrade do React Query para a versão compatível com tRPC v10.
