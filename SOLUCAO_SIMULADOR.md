# 🔧 Solução: Simulador iOS Não Disponível

## Problema

Erro: `No iOS devices available in Simulator.app`

Isso significa que não há simuladores iOS configurados no seu Mac.

---

## ✅ Soluções

### Opção 1: Criar um Simulador iOS (Recomendado)

**1. Abrir o Simulador manualmente:**

```bash
open -a Simulator
```

**2. Criar um novo simulador:**

No Simulador que abriu:
- Menu: **Device → Manage Devices...**
- Clicar no **+** (canto inferior esquerdo)
- Escolher:
  - **Device Type:** iPhone (qualquer modelo recente)
  - **OS Version:** iOS 17.x ou 18.x (a mais recente disponível)
- Clicar **Create**

**3. Depois, tentar novamente:**

```bash
cd apps/mobile
npm start
# Pressionar 'i' quando o Expo iniciar
```

---

### Opção 2: Usar Linha de Comando para Criar Simulador

```bash
# Listar versões disponíveis
xcrun simctl list runtimes

# Criar simulador (substitua VERSION e DEVICE pelos valores disponíveis)
xcrun simctl create "iPhone 15" "iPhone 15" "ios17.0"

# Abrir simulador
open -a Simulator
```

---

### Opção 3: Usar Android Emulator (Alternativa)

Se você tem Android Studio instalado:

```bash
cd apps/mobile
npm start
# Pressionar 'a' para Android
```

Ou iniciar diretamente:
```bash
npm run android
```

---

### Opção 4: Usar Web (Mais Rápido para Testes)

Para testar a UI rapidamente:

```bash
cd apps/mobile
npm start
# Pressionar 'w' para web
```

Ou:
```bash
npm run web
```

**Limitações:**
- ⚠️ Algumas funcionalidades mobile não funcionam (câmera, notificações)
- ✅ Mas funciona bem para testar navegação e telas

---

## 🔍 Verificar Instalação do Xcode

**Verificar se Xcode está instalado:**

```bash
xcode-select -p
```

**Se retornar erro ou caminho inválido:**

1. Instalar Xcode da App Store (é grande, ~15GB)
2. Ou instalar Command Line Tools:

```bash
xcode-select --install
```

**Aceitar licença do Xcode:**

```bash
sudo xcodebuild -license accept
```

---

## 📱 Depois de Criar o Simulador

**1. Iniciar o Expo:**

```bash
cd apps/mobile
npm start
```

**2. Pressionar 'i' no terminal**

**3. O simulador abrirá automaticamente e o app carregará**

---

## 💡 Dicas

### Simulador Lento?

- Feche outros apps pesados
- Reduza a qualidade gráfica do simulador
- Use um modelo de iPhone mais simples (iPhone SE ao invés de iPhone 15 Pro Max)

### Preferir Dispositivo Físico?

Você pode criar um **development build** para testar no dispositivo físico:

```bash
# Instalar EAS CLI
npm install -g eas-cli

# Login
eas login

# Criar build de desenvolvimento
cd apps/mobile
eas build --profile development --platform ios
```

---

## ✅ Checklist

- [ ] Xcode instalado
- [ ] Command Line Tools instalados
- [ ] Simulador iOS criado
- [ ] Simulador aberto
- [ ] Expo iniciado
- [ ] App carregando no simulador

---

**Última atualização:** $(date)











