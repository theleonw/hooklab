const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  // Edge Functions run on Deno, which has its own import rules.
  { ignores: ['dist/*', 'supabase/functions/ai/*', 'supabase/functions/delete-account/*'] },
]);
