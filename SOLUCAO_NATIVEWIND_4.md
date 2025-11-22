# Solução: Erro do Babel com NativeWind 4

## Problema Original

Erro ao tentar executar o app no web:
```
[BABEL] .plugins is not a valid Plugin property
```

O bundle JavaScript não estava sendo gerado para web, retornando erro 500 do Metro bundler.

## Diagnóstico

Através de testes iterativos, descobrimos que:

1. ❌ Com `nativewind/babel` no babel.config.js: ERRO
2. ❌ Com `react-native-reanimated/plugin`: ERRO
3. ✅ Sem nenhum plugin: FUNCIONA

Isso revelou que **o problema estava na configuração do NativeWind**, não no reanimated.

## Causa Raiz

**NativeWind 4.x mudou completamente a forma de configuração** em relação às versões anteriores (2.x/3.x):

- **Antes (NativeWind 2/3):** Usava plugin do Babel (`nativewind/babel`)
- **Agora (NativeWind 4):** Usa configuração do Metro (`withNativeWind`)

A documentação antiga ainda estava sendo seguida, causando o erro.

## Solução Implementada

### 1. Atualizar `babel.config.js`

**REMOVER** o plugin do nativewind do Babel:

```javascript
// apps/mobile/babel.config.js
module.exports = function (api) {
  api.cache(true);

  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // NativeWind 4 usa Metro config em vez de Babel plugin
      // Plugins como reanimated podem ser adicionados aqui se necessário
    ],
  };
};
```

### 2. Atualizar `metro.config.js`

**ADICIONAR** a configuração do NativeWind 4:

```javascript
// apps/mobile/metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];
config.resolver.disableHierarchicalLookup = true;

// Wrap com NativeWind configuration
module.exports = withNativeWind(config, { input: './global.css' });
```

### 3. Criar `global.css`

Criar o arquivo de entrada CSS:

```css
/* apps/mobile/global.css */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## Resultado

✅ **Bundle gerado com sucesso:**
```
Web Bundled 1694ms node_modules/expo/AppEntry.js (1596 modules)
```

✅ **App funciona em web e mobile**

✅ **Tailwind CSS funcionando via NativeWind 4**

## Próximos Passos

### Para adicionar o React Native Reanimated de volta:

1. Adicionar condicionalmente no `babel.config.js`:

```javascript
module.exports = function (api) {
  api.cache(true);

  // Detectar plataforma
  const isWeb = api.caller((caller) => caller?.platform === 'web');

  const plugins = [];

  // Reanimated apenas para mobile
  if (!isWeb) {
    plugins.push('react-native-reanimated/plugin');
  }

  return {
    presets: ['babel-preset-expo'],
    plugins,
  };
};
```

2. Testar novamente no web e mobile

## Arquivos Modificados

- ✅ `apps/mobile/babel.config.js` - Removido plugin do nativewind
- ✅ `apps/mobile/metro.config.js` - Adicionado `withNativeWind`
- ✅ `apps/mobile/global.css` - Criado arquivo de entrada CSS
- ✅ `apps/mobile/package.json` - Removido `cross-env` (não mais necessário)

## Lições Aprendidas

1. **NativeWind 4 é uma breaking change** - A migração de 2.x/3.x para 4.x requer alterações na configuração
2. **Metro config > Babel plugin** - NativeWind 4 usa abordagem baseada em Metro
3. **Testes iterativos** - Remover plugins um por um ajudou a identificar o problema
4. **Documentação atualizada** - Sempre verificar a versão correta da documentação

## Referências

- [NativeWind 4 Documentation](https://www.nativewind.dev/v4/getting-started/expo-router)
- [Metro Configuration](https://docs.expo.dev/guides/customizing-metro/)
- Versões: NativeWind 4.2.1 + Expo SDK 51

---

**Status:** ✅ **RESOLVIDO**

**Data:** 10/11/2025

**Tempo para resolver:** ~30 minutos de investigação + testes
