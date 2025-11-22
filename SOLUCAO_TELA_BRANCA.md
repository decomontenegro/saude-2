# 🔧 Solução: Tela Branca no Navegador

## Problema

A tela está branca ao abrir `npm run web`. Isso geralmente acontece por:

1. **Backend não está rodando** - O app tenta conectar ao tRPC em `localhost:3000`
2. **Supabase não configurado** - Variáveis de ambiente faltando
3. **Erro JavaScript não tratado** - Quebra a renderização

---

## ✅ Soluções Implementadas

### 1. Tratamento de Erros Melhorado

Adicionei tratamento de erros no:
- `App.tsx` - Captura erros globais e mostra mensagem
- `trpc.ts` - Trata erros de conexão com backend
- `supabase.ts` - Avisa se não está configurado

### 2. Fallback para Backend Offline

O app agora não quebra se o backend não estiver disponível.

---

## 🚀 Como Testar Agora

### Opção 1: Testar sem Backend (Modo Offline)

O app agora deve mostrar a tela de Welcome mesmo sem backend:

```bash
cd apps/mobile
npm run web
```

**O que você deve ver:**
- ✅ Tela de Welcome (se não estiver logado)
- ✅ Ou tela de Login/Signup
- ✅ Mensagem de erro apenas se houver problema real

### Opção 2: Configurar Backend (Para Funcionalidades Completas)

**1. Criar arquivo `.env` na raiz do projeto:**

```env
EXPO_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon
EXPO_PUBLIC_API_URL=http://localhost:3000/api/trpc
```

**2. Iniciar servidor backend (se tiver):**

```bash
# Em outro terminal
cd packages/api
npm run dev
```

**3. Iniciar app:**

```bash
cd apps/mobile
npm run web
```

---

## 🔍 Debug: Verificar Erros

### Abrir Console do Navegador

1. No navegador, pressione `F12` ou `Cmd+Option+I` (Mac)
2. Vá na aba **Console**
3. Veja se há erros em vermelho

### Erros Comuns

**"Backend não disponível"**
- ✅ Normal se você não tem backend rodando
- O app deve funcionar mesmo assim (modo offline)

**"Supabase não configurado"**
- ⚠️ Aviso apenas - não quebra o app
- Configure `.env` se quiser usar autenticação

**"Cannot read property..."**
- ❌ Erro real - verifique o console para detalhes

---

## 📝 Checklist de Verificação

- [ ] Console do navegador aberto (F12)
- [ ] Verificar se há erros em vermelho
- [ ] Verificar se a tela de Welcome aparece
- [ ] Se ainda branca, verificar mensagens no console

---

## 🐛 Se Ainda Estiver Branca

### 1. Limpar Cache

```bash
cd apps/mobile
rm -rf node_modules/.cache
npm start -- --clear
```

### 2. Verificar Console do Navegador

Abra o console (F12) e veja:
- Erros em vermelho
- Warnings em amarelo
- Mensagens de log

### 3. Verificar Network Tab

No console do navegador:
- Aba **Network**
- Verificar se há requisições falhando
- Verificar se `localhost:3000` está sendo chamado

### 4. Testar em Modo de Desenvolvimento

```bash
cd apps/mobile
EXPO_PUBLIC_API_URL="" npm run web
```

Isso desabilita tentativas de conectar ao backend.

---

## 💡 Próximos Passos

1. **Testar agora:** `npm run web` deve funcionar
2. **Verificar console:** Se houver erros, me envie
3. **Configurar backend:** Quando quiser funcionalidades completas

---

**Última atualização:** $(date)











