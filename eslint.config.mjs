import tsParser from '@typescript-eslint/parser';

export default [
  {
    ignores: [
      'dist/**/*',
      'node_modules/**/*',
      'android/**/*',
      '.aistudio/**/*',
      'public/sw.js',
      'tailwind.config.js',
      'postcss.config.js.bak',
    ],
  },
  {
    files: ['src/**/*.{ts,tsx}', 'server/**/*.ts', 'tests/**/*.ts', 'server.ts'],
    languageOptions: {
      parser: tsParser,
      ecmaVersion: 2022,
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      'no-var': 'error',
      'prefer-const': 'warn',
      'eqeqeq': ['error', 'always', { null: 'ignore' }],
      'no-debugger': 'error',
      'no-duplicate-imports': 'error',
    },
  },
];
