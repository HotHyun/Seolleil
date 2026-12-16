import { loadEnvFiles, loadWranglerPublicVars, parseEnvFlag, validateRequiredVars, wranglerPublicVars } from "./env";

// Usage: pnpm env:check [--env development|production] [--require-secrets]
// Reports missing required variable NAMES only. Values are never printed.
// Exit 0 when everything required is present, 1 otherwise.
const { env, requireSecrets } = parseEnvFlag(process.argv.slice(2));

loadEnvFiles(env);
loadWranglerPublicVars("wrangler.jsonc", env);

try {
  validateRequiredVars(env, { requireSecrets, expectedPublicVars: wranglerPublicVars("wrangler.jsonc", env) });
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

console.log(`Environment "${env}" has all required variables${requireSecrets ? " (including secrets)" : ""}.`);
