import { readdirSync, readFileSync } from 'node:fs';
import js from '@eslint/js';
import globals from 'globals';

// The app's files are plain scripts that share one scope, so each file may use the top-level names of the others.
const appNames = {};
for (const file of readdirSync('js')) {
  const code = readFileSync(`js/${file}`, 'utf8');
  for (const [, name] of code.matchAll(/^(?:async )?function ([\w$]+)/gm)) appNames[name] = 'readonly';
  for (const [, kind, list] of code.matchAll(/^(const|let) ([\s\S]*?);$/gm)) {
    for (const [, name] of list.matchAll(/(?:^|,\s+)([\w$]+) = /g))
      appNames[name] = kind === 'let' ? 'writable' : 'readonly';
  }
}

export default [
  js.configs.recommended,
  {
    files: ['js/*.js'],
    languageOptions: { sourceType: 'script', globals: { ...globals.browser, ...appNames } },
    rules: {
      'no-redeclare': ['error', { builtinGlobals: false }],
      'no-unused-vars': ['error', { vars: 'local' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
  {
    files: ['tests/*.js', '*.config.js'],
    languageOptions: { sourceType: 'commonjs', globals: { ...globals.node, ...globals.browser } },
  },
  { ignores: ['playwright-report/', 'test-results/'] },
];
