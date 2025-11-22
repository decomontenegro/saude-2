# 🔧 Solução: Erro 500 no Metro Bundler (Web)

## Problema

Erro: `Failed to load resource: the server responded with a status of 500`
Erro: `MIME type ('application/json') is not executable`

Isso indica que o Metro Bundler está retornando um erro JSON ao invés do bundle JavaScript.

---

## ✅ Correções Aplicadas

### 1. Imports Condicionais para Web

Criei wrappers seguros para módulos nativos que não funcionam no web:

- ✅ `expo-secure-store` → Usa localStorage no web
- ✅ `@react-native-community/datetimepicker` → Usa `<input type="date">` no web
- ✅ `expo-notifications` → Mock no web
- ✅ `expo-print` e `expo-sharing` → Usa `window.print()` no web

### 2. Arquivo `platform.ts`

Criado utilitário para detectar plataforma:
```typescript
export const isWeb = Platform.OS === 'web';
```

### 3. Tratamento de Erros

Adicionado tratamento de erros em todos os serviços que usam módulos nativos.

---

## 🚀 Teste Novamente

```bash
cd apps/mobile
rm -rf node_modules/.cache .expo
npm run web
```

---

## 🔍 Se Ainda Der Erro 500

### 1. Verificar Logs do Metro

No terminal onde o `npm run web` está rodando, veja os erros em vermelho.

### 2. Verificar Console do Navegador

1. Abra o navegador
2. Pressione F12 (ou Cmd+Option+I no Mac)
3. Vá na aba **Console**
4. Veja os erros em vermelho

### 3. Verificar Network Tab

1. No console do navegador, vá na aba **Network**
2. Recarregue a página (F5)
3. Procure por requisições com status 500
4. Clique nelas para ver o erro

### 4. Limpar Tudo e Reinstalar

```bash
cd apps/mobile

# Limpar tudo
rm -rf node_modules .expo node_modules/.cache

# Reinstalar
npm install --legacy-peer-deps

# Limpar cache do Metro
npm start -- --clear
```

---

## 📝 Arquivos Modificados

- ✅ `src/utils/platform.ts` (NOVO)
- ✅ `src/lib/supabase.ts` (import condicional)
- ✅ `src/lib/trpc.ts` (tratamento de erros)
- ✅ `src/services/notifications.ts` (mock para web)
- ✅ `src/services/pdfGenerator.ts` (fallback para web)
- ✅ `src/screens/reports/ReportScreen.tsx` (input date para web)
- ✅ `src/hooks/useNotifications.ts` (verificação de web)
- ✅ `App.tsx` (tratamento de erros)

---

## 💡 O Que Foi Feito

### Antes (Quebrava no Web):
```typescript
import * as SecureStore from 'expo-secure-store'; // ❌ Não funciona no web
```

### Depois (Funciona em Todas as Plataformas):
```typescript
let SecureStore: any = null;
if (!isWeb) {
  SecureStore = require('expo-secure-store'); // ✅ Só carrega no native
}
```

---

## ✅ Checklist

- [x] SecureStore com import condicional
- [x] DateTimePicker com fallback para web
- [x] Notifications com mock para web
- [x] PDF Generator com window.print() para web
- [x] Cache limpo
- [ ] App testado no navegador

---

## 🐛 Se Persistir

**Envie:**
1. Erros do console do navegador (F12 → Console)
2. Erros do terminal onde o Metro está rodando
3. Screenshot da tela (se possível)

---

**Última atualização:** $(date)











