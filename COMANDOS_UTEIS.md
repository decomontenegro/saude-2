# 📝 Comandos Úteis - Health Medication Manager

## 🚀 Comandos para Iniciar o App

### Iniciar o servidor de desenvolvimento:
```bash
cd apps/mobile
npm start
```

### Iniciar em plataforma específica:
```bash
# iOS
npm run ios

# Android  
npm run android

# Web
npm run web
```

---

## 📦 Instalar Dependências

### Instalar dependências do projeto:
```bash
# Na raiz do projeto
npm install

# No mobile
cd apps/mobile
npm install --legacy-peer-deps
```

### Instalar um pacote específico:
```bash
cd apps/mobile
npm install nome-do-pacote --legacy-peer-deps
```

**Exemplo:**
```bash
npm install lodash --legacy-peer-deps
```

### Instalar pacotes Expo:
```bash
cd apps/mobile
npx expo install nome-do-pacote
```

**Exemplo:**
```bash
npx expo install expo-camera
```

---

## 🔧 Comandos de Desenvolvimento

### Verificar tipos TypeScript:
```bash
# Na raiz
npm run type-check

# No mobile
cd apps/mobile
npm run type-check
```

### Verificar lint:
```bash
# Na raiz
npm run lint

# No mobile
cd apps/mobile
npm run lint
```

### Formatar código:
```bash
npm run format
```

---

## 🗄️ Banco de Dados

### Rodar migrations:
```bash
cd packages/db
npx prisma migrate dev
```

### Gerar Prisma Client:
```bash
cd packages/db
npx prisma generate
```

### Abrir Prisma Studio:
```bash
cd packages/db
npx prisma studio
```

---

## 🧪 Testes

### Rodar testes (quando implementados):
```bash
npm test
```

---

## 🐛 Resolver Problemas

### Limpar cache do npm:
```bash
npm cache clean --force
```

### Limpar node_modules e reinstalar:
```bash
# Na raiz
rm -rf node_modules
npm install

# No mobile
cd apps/mobile
rm -rf node_modules
npm install --legacy-peer-deps
```

### Limpar cache do Expo:
```bash
cd apps/mobile
npx expo start --clear
```

### Limpar cache do Metro:
```bash
cd apps/mobile
npx react-native start --reset-cache
```

---

## 📱 Build e Deploy

### Build com EAS (quando configurado):
```bash
cd apps/mobile

# iOS
eas build --platform ios

# Android
eas build --platform android
```

### Submit para stores:
```bash
cd apps/mobile

# iOS App Store
eas submit --platform ios

# Google Play Store
eas submit --platform android
```

---

## 🔍 Verificar Status

### Verificar versões:
```bash
# Node
node --version

# npm
npm --version

# Expo
npx expo --version

# React Native
npx react-native --version
```

### Verificar dependências instaladas:
```bash
cd apps/mobile
npm list --depth=0
```

---

## 💡 Dicas

### Se encontrar conflitos de dependências:
```bash
# Sempre use --legacy-peer-deps no mobile
npm install --legacy-peer-deps
```

### Se o app não iniciar:
1. Limpar cache: `npx expo start --clear`
2. Reinstalar dependências: `npm install --legacy-peer-deps`
3. Verificar se todas as dependências estão instaladas

### Se houver erros de TypeScript:
1. Verificar tipos: `npm run type-check`
2. Regenerar Prisma Client: `cd packages/db && npx prisma generate`
3. Verificar imports e paths

---

## 📚 Documentação Útil

- [Expo Docs](https://docs.expo.dev/)
- [React Navigation](https://reactnavigation.org/)
- [Prisma Docs](https://www.prisma.io/docs)
- [tRPC Docs](https://trpc.io/)

---

**Última atualização:** $(date)











