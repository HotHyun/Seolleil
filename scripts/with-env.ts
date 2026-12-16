import { spawn } from "node:child_process";
import { loadEnvFiles, loadWranglerPublicVars, parseEnvFlag, validateRequiredVars, wranglerPublicVars } from "./env";

// Usage: tsx scripts/with-env.ts [--env development|production] [--require-secrets] <command> [...args]
// Default env is production: a bare command never silently targets dev.
// --require-secrets is for commands that run the server locally (next dev,
// wrangler dev). Build/deploy commands omit it: their secrets live in
// Cloudflare, not in local .env files.
const { env, rest: command, requireSecrets } = parseEnvFlag(process.argv.slice(2));

if (command.length === 0) {
  console.error("Usage: tsx scripts/with-env.ts [--env development|production] [--require-secrets] <command> [...args]");
  process.exit(1);
}

loadEnvFiles(env);
loadWranglerPublicVars("wrangler.jsonc", env);

try {
  validateRequiredVars(env, { requireSecrets, expectedPublicVars: wranglerPublicVars("wrangler.jsonc", env) });
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

const child = spawn(command[0], command.slice(1), {
  stdio: "inherit",
  env: process.env,
  shell: process.platform === "win32"
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
