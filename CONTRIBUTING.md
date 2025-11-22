# Guia de Contribuição

Obrigado por contribuir com o Health Medication Manager! 💙

## 🎯 Filosofia do Projeto

Este projeto segue princípios rigorosos de qualidade e UX:

1. **Simplicidade em primeiro lugar** - Evite over-engineering
2. **Empatia com o usuário** - Nosso público inclui idosos e pessoas em tratamento
3. **Código limpo e manutenível** - Pense na pessoa que virá depois de você
4. **Testes são essenciais** - Especialmente para features críticas

## 📝 Padrões de Código

### TypeScript

- Sempre use TypeScript, nunca `any`
- Prefira interfaces a types quando possível
- Use Zod para validação de runtime

```typescript
// ❌ Ruim
function updateUser(data: any) { ... }

// ✅ Bom
interface UpdateUserInput {
  name?: string;
  email?: string;
}

function updateUser(data: UpdateUserInput) { ... }
```

### React/React Native

- Componentes funcionais com hooks
- Props tipadas com interface
- Memorize callbacks pesados com `useCallback`
- Evite lógica complexa nos componentes (extraia para hooks customizados)

```typescript
// ✅ Bom exemplo
interface ButtonProps {
  onPress: () => void;
  children: string;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ onPress, children, loading }) => {
  // Implementation
};
```

### Naming Conventions

- **Componentes**: PascalCase - `MedicationCard.tsx`
- **Hooks**: camelCase com prefixo "use" - `useAuth.ts`
- **Utils**: camelCase - `formatDate.ts`
- **Types**: PascalCase - `interface MedicationInput`
- **Constants**: UPPER_SNAKE_CASE - `const MAX_MEDICATIONS = 8`

### Estrutura de Arquivos

```
src/
├── components/       # Componentes reutilizáveis
├── screens/          # Telas completas
├── hooks/            # Custom hooks
├── lib/              # Integrações (supabase, trpc)
├── utils/            # Funções utilitárias
├── contexts/         # React Context
├── providers/        # Providers
└── types/            # Types globais
```

## 🧪 Testes

### Unit Tests

```bash
# Rodar testes
npm test

# Com coverage
npm test -- --coverage
```

Exemplo:

```typescript
import { formatMedicationTime } from '../utils/formatters';

describe('formatMedicationTime', () => {
  it('should format time correctly', () => {
    expect(formatMedicationTime('08:00')).toBe('8h');
    expect(formatMedicationTime('13:30')).toBe('13h30');
  });
});
```

### E2E Tests

Use Detox para testes E2E:

```bash
cd apps/mobile
npm run test:e2e
```

## 🎨 Design System

Use SEMPRE componentes do design system (`packages/ui`):

```typescript
// ❌ Não faça isso
<TouchableOpacity style={{ backgroundColor: '#78A8CF' }}>
  <Text>Botão</Text>
</TouchableOpacity>

// ✅ Faça isso
<Button variant="primary">Botão</Button>
```

### Modos de Interface

Considere os 3 modos ao criar componentes:

```typescript
import { theme, type InterfaceMode } from '@health-med/ui';

interface Props {
  mode?: InterfaceMode;
}

export const MyComponent: React.FC<Props> = ({ mode = 'default' }) => {
  const typography = theme.typography[mode];
  // Use typography adaptado
};
```

## 🔄 Git Workflow

### Branches

- `main`: Produção (protegida)
- `develop`: Desenvolvimento
- `feature/nome-da-feature`: Features
- `fix/nome-do-bug`: Correções
- `hotfix/nome-critico`: Hotfixes

### Commits

Use commits semânticos:

```bash
feat: adiciona tela de OCR
fix: corrige bug no calendário
docs: atualiza README
style: formata código
refactor: refatora componente Button
test: adiciona testes para useAuth
chore: atualiza dependências
```

### Pull Requests

1. Crie uma branch a partir de `develop`
2. Faça commits atômicos e descritivos
3. Execute `npm run lint` e `npm run type-check`
4. Abra PR para `develop`
5. Aguarde review de pelo menos 1 pessoa
6. Mergeie usando "Squash and merge"

Template de PR:

```markdown
## Descrição
Breve descrição da mudança

## Tipo de mudança
- [ ] Nova feature
- [ ] Bug fix
- [ ] Breaking change
- [ ] Documentação

## Como testar
1. Passo 1
2. Passo 2
3. Passo 3

## Screenshots (se aplicável)
```

## 🐛 Reportando Bugs

Use o template de issue:

```markdown
**Descrição do bug**
Descrição clara do que aconteceu

**Como reproduzir**
1. Vá para '...'
2. Clique em '...'
3. Veja o erro

**Comportamento esperado**
O que deveria acontecer

**Screenshots**
Se aplicável

**Ambiente**
- OS: [iOS/Android/Web]
- Versão: [ex: 0.1.0]
- Dispositivo: [ex: iPhone 12, Pixel 5]
```

## 💡 Sugerindo Features

Antes de sugerir uma feature:

1. Verifique se já não existe issue similar
2. Considere o impacto na UX
3. Pense na escalabilidade
4. Considere os diferentes perfis de usuários (padrão, simples, cuidador)

Use o template:

```markdown
**Problema a resolver**
Qual problema esta feature resolve?

**Solução proposta**
Como você imagina que funcione?

**Alternativas consideradas**
Outras abordagens que pensou?

**Contexto adicional**
Screenshots, mockups, etc
```

## 📚 Documentação

### Comentários em Código

Comente apenas o **porquê**, não o **o quê**:

```typescript
// ❌ Ruim - óbvio
// Incrementa o contador
counter++;

// ✅ Bom - explica decisão
// Usamos setTimeout em vez de setInterval para evitar 
// acúmulo de chamadas se a API estiver lenta
setTimeout(() => fetchData(), 5000);
```

### JSDoc

Use JSDoc para funções complexas:

```typescript
/**
 * Calcula a taxa de adesão do usuário em um período
 * @param userId - ID do usuário
 * @param startDate - Data inicial do período
 * @param endDate - Data final do período
 * @returns Taxa de adesão em percentual (0-100)
 */
export async function calculateAdherenceRate(
  userId: string,
  startDate: Date,
  endDate: Date
): Promise<number> {
  // Implementation
}
```

## ⚡ Performance

### React Native

- Use `React.memo` para componentes pesados
- Use `useMemo` para cálculos complexos
- Use `useCallback` para callbacks em listas
- Evite inline functions em renderização

```typescript
// ❌ Ruim - cria nova função a cada render
<Button onPress={() => handlePress(item.id)}>

// ✅ Bom - memoriza a função
const handlePress = useCallback((id: string) => {
  // Handle press
}, []);
```

### Imagens

- Use compressão para imagens de receitas
- Implemente lazy loading
- Use placeholder blur

## 🔐 Segurança

### Dados Sensíveis

- NUNCA commite credentials
- Use variáveis de ambiente
- Sanitize inputs do usuário
- Valide dados do backend

```typescript
// ✅ Sempre valide inputs
const medicationSchema = z.object({
  name: z.string().min(1).max(100),
  dosage: z.string().min(1),
});

const result = medicationSchema.safeParse(input);
if (!result.success) {
  throw new Error('Invalid input');
}
```

## 🌐 Internacionalização

Embora o app seja em português brasileiro no MVP, prepare para i18n:

```typescript
// ✅ Bom - facilita futura tradução
const messages = {
  welcome: 'Bem-vindo',
  addMedication: 'Adicionar medicamento',
};

// Em vez de
<Text>Bem-vindo</Text>

// Use
<Text>{messages.welcome}</Text>
```

## 🎯 Acessibilidade

### React Native

- Use `accessibilityLabel` em todos os botões
- Use `accessibilityHint` para ações não óbvias
- Teste com VoiceOver (iOS) e TalkBack (Android)

```typescript
<Button
  accessibilityLabel="Adicionar medicamento"
  accessibilityHint="Abre tela para cadastrar novo medicamento"
  onPress={handleAdd}
>
  Adicionar
</Button>
```

## 📱 Platform-Specific Code

Use `Platform.select` quando necessário:

```typescript
import { Platform } from 'react-native';

const styles = StyleSheet.create({
  container: {
    paddingTop: Platform.select({
      ios: 20,
      android: 10,
      default: 0,
    }),
  },
});
```

## 🔄 State Management

- Use React Query para dados do servidor
- Use Context para estado global simples
- Evite Redux (a não ser que REALMENTE necessário)

```typescript
// ✅ Bom - React Query
const { data: medications, isLoading } = trpc.medication.list.useQuery();

// ✅ Bom - Context para auth
const { user, signOut } = useAuth();
```

## 📞 Precisa de Ajuda?

- Abra uma issue com a label `question`
- Entre no Discord do projeto (link)
- Leia a documentação completa em `/docs`

## 🙏 Obrigado!

Sua contribuição faz diferença na vida de milhares de pessoas que precisam gerenciar seus tratamentos médicos. 💙

