module.exports = function (api) {
  api.cache(true);

  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // NativeWind 4 usa Metro config em vez de Babel plugin
      // 'react-native-reanimated/plugin', // Ainda removido
    ],
  };
};

