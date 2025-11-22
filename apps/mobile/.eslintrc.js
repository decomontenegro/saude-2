module.exports = {
  extends: [
    '../../packages/config/eslint-preset.js',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
  ],
  plugins: ['react', 'react-hooks'],
  env: {
    browser: true,
    es6: true,
    node: true,
  },
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    project: false, // Desabilita verificação de tipos do TypeScript no ESLint
  },
  settings: {
    react: {
      version: 'detect',
    },
  },
  rules: {
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    'no-empty': ['error', { allowEmptyCatch: true }],
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-unused-vars': [
      'warn',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        ignoreRestSiblings: true,
      },
    ],
    // Desabilitar regras problemáticas do React que geram falsos positivos
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',
    // Desabilitar verificações de tipo do TypeScript que causam falsos positivos
    '@typescript-eslint/no-unsafe-assignment': 'off',
    '@typescript-eslint/no-unsafe-member-access': 'off',
    '@typescript-eslint/no-unsafe-call': 'off',
    '@typescript-eslint/no-unsafe-return': 'off',
    // Permitir require em imports condicionais (comum em React Native)
    '@typescript-eslint/no-var-requires': 'warn',
    // Permitir declarações lexicais em case blocks
    'no-case-declarations': 'off',
  },
  overrides: [
    {
      files: ['*.tsx', '*.ts'],
      rules: {
        // Desabilitar regras que causam problemas com React Native e Animated
        'react/no-unescaped-entities': 'off',
      },
    },
  ],
};

