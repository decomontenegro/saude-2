# Modo de Desenvolvimento (Sem Backend)

## Problema Identificado

O usuário não conseguia criar conta porque o **Supabase não estava configurado** (variáveis de ambiente faltando).

O código estava usando valores placeholder:
```javascript
supabaseUrl || 'https://placeholder.supabase.co'
supabaseAnonKey || 'placeholder-key'
```

Resultado: ao tentar criar conta, nada acontecia (sem mensagem de erro clara).

## Solução Implementada

Criamos um **"Modo de Desenvolvimento"** que permite o app funcionar **sem backend configurado**.

### Como Funciona

1. **Detecção Automática**
   - O app verifica se as variáveis `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` estão configuradas
   - Se NÃO estiverem (ou contiverem "placeholder"), ativa o **Modo de Desenvolvimento**

2. **Autenticação Simulada**
   - `signUp()`: Cria usuário mock localmente
   - `signIn()`: Simula login com sucesso
   - `signOut()`: Limpa sessão local
   - Session e User ficam disponíveis no contexto, permitindo navegação normal

3. **Feedback Visual**
   - Banner amarelo/laranja na tela de SignUp avisando:
     ```
     🔧 Modo de Desenvolvimento
     Sem conexão ao backend - dados apenas locais
     ```

4. **Console Warning**
   - Ao iniciar, mostra no console: `🔧 Running in DEV MODE (no Supabase configuration)`

### Arquivos Modificados

#### `apps/mobile/src/contexts/AuthContext.tsx`
```typescript
// Check if Supabase is configured
const isSupabaseConfigured = () => {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  return url && key && !url.includes('placeholder') && !key.includes('placeholder');
};

const DEV_MODE = !isSupabaseConfigured();

// signUp simulado
const signUp = async (email: string, password: string, name: string) => {
  if (DEV_MODE) {
    const mockUser = { id: 'dev-user-' + Date.now(), email, ... };
    const mockSession = { access_token: 'dev-token', user: mockUser, ... };
    setSession(mockSession);
    setUser(mockUser);
    return;
  }
  // Supabase real...
};
```

#### `apps/mobile/src/screens/auth/SignUpScreen.tsx`
- Adicionado banner visual com ícone 🔧
- Estilos amarelos/laranja para destacar o modo de desenvolvimento

#### `.env.example` (criado)
- Template com instruções de configuração do Supabase
- Explica o que é o Modo de Desenvolvimento

## Como Usar

### Testando sem Backend (Modo de Desenvolvimento)

1. **Não faça nada** - o modo já está ativo por padrão
2. Acesse http://localhost:8081
3. Clique em "Criar conta"
4. Veja o banner amarelo indicando Modo de Desenvolvimento
5. Preencha nome, email e senha
6. Clique em "Criar conta"
7. ✅ Você será autenticado e verá a tela de onboarding

### Conectando ao Backend Real

1. Copie `.env.example` para `.env` na raiz do projeto:
   ```bash
   cp .env.example .env
   ```

2. Edite `.env` e preencha com suas credenciais do Supabase:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
   ```

3. Reinicie o servidor Expo:
   ```bash
   cd apps/mobile
   npm start --clear
   ```

4. O app detectará automaticamente a configuração e **sairá do Modo de Desenvolvimento**

## Vantagens

✅ **UX melhorada** - Usuário sabe que está em modo de desenvolvimento
✅ **Testes de UI** - Permite testar toda a interface sem backend
✅ **Desenvolvimento ágil** - Designers e desenvolvedores frontend podem trabalhar sem esperar backend
✅ **Onboarding facilitado** - Novos desenvolvedores podem rodar o app imediatamente
✅ **Debugging** - Facilita identificar problemas de configuração

## Limitações do Modo de Desenvolvimento

❌ Dados **não são persistidos** (apenas em memória)
❌ Sem sincronização entre dispositivos
❌ Sem funcionalidades que dependem do backend (OCR, assistente IA, etc.)
❌ tRPC queries retornarão erro (mas app não quebra)

## Próximos Passos

Para ter o app totalmente funcional:

1. Criar conta no [Supabase](https://supabase.com)
2. Configurar o banco de dados (rodar migrations do Prisma)
3. Adicionar credenciais no `.env`
4. Configurar APIs opcionais (Google Cloud Vision, OpenAI)

---

**Status:** ✅ **Implementado e Funcionando**

**Data:** 10/11/2025
