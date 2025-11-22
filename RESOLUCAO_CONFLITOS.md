# 🔧 Resolução de Conflitos de Dependências

## Problema Comum

Ao instalar dependências, você pode encontrar erros como:

```
npm error ERESOLVE could not resolve
npm error peer react@"^19.1.0" from react-native@0.81.5
npm error Found: react@18.2.0
```

## ✅ Solução: Sempre Use `--legacy-peer-deps`

O projeto usa **React 18.2.0**, mas algumas dependências tentam instalar React 19. Para resolver, sempre use:

```bash
npm install <pacote> --legacy-peer-deps
```

---

## 📦 Comandos Corretos

### Instalar dependências do projeto:
```bash
cd apps/mobile
npm install --legacy-peer-deps
```

### Instalar um pacote específico:
```bash
cd apps/mobile
npm install nome-do-pacote --legacy-peer-deps
```

### Instalar pacotes Expo:
```bash
cd apps/mobile
npx expo install nome-do-pacote --legacy-peer-deps
```

**Exemplo:**
```bash
npx expo install expo-camera --legacy-peer-deps
```

---

## 🎯 Dependências Já Instaladas

✅ **react-native-web@^0.19.13** - Para suporte web
✅ **react-dom@^18.2.0** - Para renderização web
✅ **expo-print@~13.0.0** - Para gerar PDFs
✅ **expo-sharing@~13.0.0** - Para compartilhar arquivos
✅ **@react-native-community/datetimepicker@8.0.1** - Para seleção de datas

---

## 🚀 Testar Agora

### Opção 1: Navegador Web (Mais Rápido)

```bash
cd apps/mobile
npm start
# Pressionar 'w' no terminal
```

Ou diretamente:
```bash
npm run web
```

### Opção 2: Simulador iOS

1. Criar simulador (se ainda não criou):
   - Abrir Simulador: `open -a Simulator`
   - Device → Manage Devices → + (criar iPhone)

2. Iniciar Expo:
```bash
npm start
# Pressionar 'i' no terminal
```

### Opção 3: Simulador Android

```bash
npm start
# Pressionar 'a' no terminal
```

---

## ⚠️ Por Que Isso Acontece?

O projeto está usando:
- **React 18.2.0** (versão estável)
- **React Native 0.74.0** (compatível com Expo SDK 51)

Mas algumas ferramentas do Expo tentam instalar:
- **React 19** (versão mais nova, mas pode quebrar coisas)

**Solução:** Usar `--legacy-peer-deps` permite que o npm ignore esses conflitos e instale mesmo assim.

---

## 💡 Dica: Criar Alias

Para facilitar, você pode criar um alias no seu `~/.zshrc` ou `~/.bashrc`:

```bash
alias npm-install-mobile="cd ~/path/to/project/apps/mobile && npm install --legacy-peer-deps"
```

Então basta digitar `npm-install-mobile` em qualquer lugar!

---

## ✅ Checklist

- [x] Dependências web instaladas
- [x] react-native-web instalado
- [x] react-dom instalado
- [ ] App testado no navegador
- [ ] App testado no simulador (quando configurado)

---

**Última atualização:** $(date)











