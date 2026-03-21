import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'node_modules', 'build', 'coverage', '.vscode']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      'react-hooks/set-state-in-effect': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
      'react/style-prop-object': 'off',
      'react/no-inline-styles': 'off',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [
      'src/db/**',
      'src/features/prescription/contextDataService.ts',
      'src/features/prescription/writeBackService.ts',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'better-sqlite3',
              message: 'Node-only module. Do not import in browser source; use server-side adapters.',
            },
          ],
          patterns: [
            {
              group: ['**/db/database', '**/db/database.ts', '**/db/database.js'],
              message:
                'Node-backed DB helper is server-only. Use browser-safe service modules in frontend code.',
            },
          ],
        },
      ],
    },
  },
  // Override: suppress style inline warnings for specific components
  {
    files: ['src/features/medicine-search/MedicineSearchPage.tsx', 'src/features/ai-recommendations/AIRecommendationsPage.tsx'],
    rules: {
      'react/style-prop-object': 'off',
      'react/no-inline-styles': 'off',
    },
  },
])
