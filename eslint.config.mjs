import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';

// An internal path whose last segment has no trailing slash and no file extension.
const SLASHLESS_PATH = '/^\\u002F(?!\\u002F)([^?#]*\\u002F)?[^?#.\\u002F]+([?#]|$)/';
const SLASHLESS_MESSAGE =
  'Internal URLs need a trailing slash: the dev server rejects them without one (trailingSlash: "always").';

export default tseslint.config(
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      'docs/**',
      '.astro/**',
      'scripts/dist/**'
    ],
  },
  ...astro.configs.recommended,
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    plugins: {
      '@typescript-eslint': tseslint.plugin
    },
    languageOptions: {
      parser: tseslint.parser
    },
    rules: {
      'no-dupe-keys': 'error',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-console': ['warn', { allow: ['warn', 'error'] }]
    }
  },
  {
    files: ['src/**/*.{ts,tsx,js,jsx,astro}'],
    ignores: ['**/*.test.*', '**/*.spec.*'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...[
          `JSXAttribute[name.name="href"] Literal[value=${SLASHLESS_PATH}]`,
          `AssignmentExpression[left.property.name="href"] > Literal[value=${SLASHLESS_PATH}]`,
          `AssignmentExpression[left.property.name="location"] > Literal[value=${SLASHLESS_PATH}]`,
          `CallExpression[callee.property.name=/^(assign|replace)$/][callee.object.property.name="location"] > Literal[value=${SLASHLESS_PATH}]`,
          `CallExpression[callee.property.name=/^(assign|replace)$/][callee.object.name="location"] > Literal[value=${SLASHLESS_PATH}]`,
          `CallExpression[callee.name="navigate"] > Literal[value=${SLASHLESS_PATH}]`
        ].map((selector) => ({ selector, message: SLASHLESS_MESSAGE }))
      ]
    }
  }
);
