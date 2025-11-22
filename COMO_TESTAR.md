# 🧪 Como Testar o App Agora

## ✅ Status Atual

Todas as funcionalidades da **Fase 2** foram implementadas e estão prontas para teste!

---

## 🚀 Iniciar o App

### Opção 1: Navegador Web (Mais Rápido)

```bash
cd apps/mobile
npm start
```

**No terminal, pressione `w`** para abrir no navegador.

Ou diretamente:
```bash
cd apps/mobile
npm run web
```

### Opção 2: Simulador iOS

1. Criar simulador (se ainda não criou):
   - Abrir Simulador: `open -a Simulator`
   - No Simulador: **Device → Manage Devices... → +**
   - Escolher iPhone e iOS version
   - Clicar **Create**

2. Iniciar Expo:
```bash
cd apps/mobile
npm start
```

3. **No terminal, pressione `i`** para abrir no simulador

---

## 📱 Funcionalidades para Testar

### 1. Sistema de Cuidadores

**Navegação:**
- Perfil → **Cuidadores** (gerenciar seus cuidadores)
- Perfil → **Meus Pacientes** (se você é cuidador)

**O que testar:**
- ✅ Enviar convite para cuidador
- ✅ Ver lista de cuidadores
- ✅ Atualizar permissões (view/edit/notify)
- ✅ Ver dashboard do cuidador com pacientes
- ✅ Ver detalhes de um paciente
- ✅ Remover cuidador/paciente

### 2. Relatórios PDF

**Navegação:**
- Perfil → **Relatórios**

**O que testar:**
- ✅ Selecionar período (semana/mês/personalizado)
- ✅ Selecionar datas com date picker
- ✅ Gerar PDF
- ✅ Compartilhar PDF
- ✅ Verificar conteúdo do PDF gerado

### 3. Outras Funcionalidades (Já Implementadas)

- ✅ Planner diário
- ✅ Adicionar medicamentos
- ✅ Histórico com calendário
- ✅ Gamificação (streaks)
- ✅ Modo "Dia Difícil"

---

## ⚠️ Importante: Comandos npm

**NUNCA execute comandos com `<pacote>` literalmente!**

❌ **ERRADO:**
```bash
npm install <pacote> --legacy-peer-deps
```

✅ **CORRETO:**
```bash
npm install nome-do-pacote-real --legacy-peer-deps
```

**Exemplo real:**
```bash
npm install lodash --legacy-peer-deps
```

---

## 🔧 Se Precisar Instalar Dependências

**Sempre use `--legacy-peer-deps` no mobile:**

```bash
cd apps/mobile

# Instalar dependências do projeto
npm install --legacy-peer-deps

# Instalar um pacote específico
npm install nome-do-pacote --legacy-peer-deps

# Instalar pacotes Expo
npx expo install nome-do-pacote --legacy-peer-deps
```

---

## 📋 Checklist de Teste

### Sistema de Cuidadores
- [ ] Navegar para "Cuidadores" no perfil
- [ ] Enviar convite para um email
- [ ] Ver lista de cuidadores
- [ ] Atualizar permissões
- [ ] Navegar para "Meus Pacientes"
- [ ] Ver dashboard do cuidador
- [ ] Clicar em um paciente para ver detalhes

### Relatórios PDF
- [ ] Navegar para "Relatórios" no perfil
- [ ] Selecionar período (semana/mês/personalizado)
- [ ] Selecionar datas com date picker
- [ ] Gerar PDF
- [ ] Verificar PDF gerado
- [ ] Compartilhar PDF

### Navegação Geral
- [ ] Todas as telas carregam
- [ ] Navegação funciona corretamente
- [ ] Sem erros no console

---

## 🐛 Problemas Comuns

### "Module not found"
```bash
cd apps/mobile
npm install --legacy-peer-deps
```

### "Expo Go incompatível"
- Use simulador iOS (`i` no terminal)
- Ou teste no navegador (`w` no terminal)

### "Simulador não abre"
- Criar simulador manualmente: `open -a Simulator`
- Device → Manage Devices → +

### "PDF não gera"
- Verificar se há dados no período selecionado
- Verificar permissões de arquivo

---

## 📚 Documentação Criada

- ✅ `TESTE_RAPIDO.md` - Guia rápido
- ✅ `TESTING_GUIDE.md` - Guia completo
- ✅ `SOLUCAO_EXPO_GO.md` - Solução para Expo Go
- ✅ `SOLUCAO_SIMULADOR.md` - Solução para simulador
- ✅ `RESOLUCAO_CONFLITOS.md` - Resolução de conflitos
- ✅ `COMANDOS_UTEIS.md` - Comandos úteis
- ✅ `IMPLEMENTATION_STATUS.md` - Status da implementação

---

## 🎯 Próximos Passos

1. **Testar no navegador agora** (`npm run web`)
2. **Configurar simulador iOS** (se quiser testar funcionalidades mobile)
3. **Reportar bugs** encontrados
4. **Continuar para Fase 3** (Monetização Freemium) quando estiver pronto

---

**Boa sorte com os testes! 🚀**











