// @ts-check
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';
import pluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import pluginImport from 'eslint-plugin-import';
import pluginUnusedImports from 'eslint-plugin-unused-imports';

export default tseslint.config(
  {
    ignores: [
      'eslint.config.mjs',
      'dist/**',
      'coverage/**',
      'node_modules/**',
      '*.config.js',
      '*.config.mjs',
      'test/**',
    ],
  },

  // Base ESLint recommended
  eslint.configs.recommended,

  // TypeScript with type checking
  ...tseslint.configs.recommendedTypeChecked,
  ...tseslint.configs.stylistic,

  // Prettier — disables conflicting rules
  pluginPrettierRecommended,

  // Plugin configs
  {
    plugins: {
      import: pluginImport,
      'unused-imports': pluginUnusedImports,
    },
  },

  // Language options
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      sourceType: 'commonjs',
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  // Per-file rules
  {
    files: ['**/*.ts'],

    rules: {
      // Import ordering — critical for NestJS clean structure
      'import/order': [
        'error',
        {
          groups: [
            'builtin',
            'external',
            'internal',
            'parent',
            'sibling',
            'index',
          ],
          pathGroups: [
            {
              pattern: '@nestjs/**',
              group: 'external',
              position: 0,
            },
            {
              pattern: 'class-validator/**',
              group: 'external',
              position: 0,
            },
            {
              pattern: 'class-transformer/**',
              group: 'external',
              position: 0,
            },
            {
              pattern: 'mongoose/**',
              group: 'external',
              position: 0,
            },
            {
              pattern: '@/modules/**/*.schema*',
              group: 'internal',
              position: 1,
            },
            {
              pattern: '@/modules/**/*.dto*',
              group: 'internal',
              position: 2,
            },
            {
              pattern: '@/modules/**/*.interface*',
              group: 'internal',
              position: 3,
            },
            {
              pattern: '@/modules/**/*.service*',
              group: 'internal',
              position: 4,
            },
            {
              pattern: '@/modules/**/*.controller*',
              group: 'internal',
              position: 5,
            },
            {
              pattern: '@/modules/**/*.module*',
              group: 'internal',
              position: 6,
            },
            {
              pattern: '@/common/**',
              group: 'internal',
              position: 7,
            },
          ],
          pathGroupsExcludedImportTypes: ['builtin'],
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],

      // Unused imports
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],

      // TypeScript strict
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-unsafe-argument': 'error',
      '@typescript-eslint/no-unsafe-assignment': 'warn',
      '@typescript-eslint/no-unsafe-call': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn',
      '@typescript-eslint/no-unsafe-return': 'warn',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports' },
      ],

      // Naming conventions
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: 'interface',
          format: ['PascalCase'],
          custom: { regex: '^[A-Z][a-zA-Z0-9]*$', match: false },
        },
        {
          selector: 'typeAlias',
          format: ['PascalCase'],
        },
        {
          selector: 'enum',
          format: ['PascalCase'],
        },
        {
          selector: 'enumMember',
          format: ['UPPER_CASE'],
        },
        {
          selector: 'class',
          format: ['PascalCase'],
        },
        {
          selector: 'function',
          format: ['camelCase', 'PascalCase'],
        },
        {
          selector: 'variable',
          format: ['camelCase', 'PascalCase', 'UPPER_CASE'],
        },
      ],

      // Style rules
      'no-var': 'error',
      'prefer-const': ['error', { destructuring: 'any' }],
      'eqeqeq': ['error', 'always'],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'consistent-return': 'warn',

      // Import rules
      'import/no-unresolved': 'off',
      'import/named': 'error',
      'import/default': 'off',
      'import/newline-after-import': 'error',
      'import/no-duplicates': 'error',
    },
  },
);
