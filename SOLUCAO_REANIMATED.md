# 🔧 Solução: Erro react-native-reanimated/worklets

## Problema

Erro: `Cannot find module 'react-native-worklets/plugin'`

Isso acontece porque `react-native-reanimated` v4 requer `react-native-worklets-core`.

---

## ✅ Solução Aplicada

1. **Instalado `react-native-worklets-core`:**
```bash
cd apps/mobile
npm install react-native-worklets-core --legacy-peer-deps
```

2. **Cache limpo:**
```bash
rm -rf node_modules/.cache .expo
```

---

## 🚀 Teste Novamente

```bash
cd apps/mobile
npm run web
```

Ou:

```bash
npm start
# Depois pressionar 'w' para web
```

---

## ⚠️ Se Ainda Der Erro

### Opção 1: Downgrade do Reanimated (Temporário)

Se o problema persistir, podemos fazer downgrade para uma versão compatível:

```bash
cd apps/mobile
npm install react-native-reanimated@~3.10.1 --legacy-peer-deps
```

**Depois limpar cache:**
```bash
rm -rf node_modules/.cache .expo
npm start -- --clear
```

### Opção 2: Remover Plugin Temporariamente (Para Testes)

Se você só quer testar a UI sem animações por enquanto:

**Editar `babel.config.js`:**

```javascript
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'nativewind/babel',
      // 'react-native-reanimated/plugin', // Comentado temporariamente
    ],
  };
};
```

**Limpar cache:**
```bash
rm -rf node_modules/.cache .expo
npm start -- --clear
```

---

## 📝 Verificação

**Verificar se está instalado:**
```bash
cd apps/mobile
npm list react-native-worklets-core
```

**Deve mostrar:**
```
react-native-worklets-core@x.x.x
```

---

## 💡 Nota

O `react-native-reanimated` v4 é uma versão mais nova que requer worklets. Se você quiser usar uma versão mais estável, pode fazer downgrade para v3:

```bash
npm install react-native-reanimated@~3.10.1 --legacy-peer-deps
```

Mas a versão atual (v4) deve funcionar agora que instalamos o worklets-core.

---

**Última atualização:** $(date)











