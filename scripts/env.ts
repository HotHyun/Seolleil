import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export type AppEnv = "development" | "production";

export const ENV_FILE_ORDER: Record<AppEnv, string[]> = {
  // Earlier files win: a key already set is never overwritten by a later file.
  development: [".env.development", ".env.local", ".env"],
  production: [".env.production", ".env.local", ".env"]
};

export function parseEnvFlag(argv: string[]): { env: AppEnv; rest: string[]; requireSecrets: boolean } {
  let env: AppEnv = "production";
  let requireSecrets = false;
  // Only flags before the command belong to with-env. Once the command
  // starts, everything is passed through verbatim — a child command's own
  // --env flag (e.g. `wrangler deploy --env development`) must reach it.
  // The old loop consumed flags anywhere in argv, silently dropping the
  // child's --env and deploying the top-level (production) environment.
  let i = 0;
  for (; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--env" && argv[i + 1] !== undefined) {
      const value = argv[++i];
      if (value !== "development" && value !== "production") {
        throw new Error(`--env must be "development" or "production", got ${JSON.stringify(value)}`);
      }
      env = value;
    } else if (arg.startsWith("--env=")) {
      const value = arg.slice("--env=".length);
      if (value !== "development" && value !== "production") {
        throw new Error(`--env must be "development" or "production", got ${JSON.stringify(value)}`);
      }
      env = value;
    } else if (arg === "--require-secrets") {
      requireSecrets = true;
    } else if (arg === "--") {
      i++;
      break;
    } else {
      break;
    }
  }
  return { env, rest: argv.slice(i), requireSecrets };
}

export function loadDotenv(path = ".env") {
  const file = resolve(process.cwd(), path);
  if (!existsSync(file)) return;

  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match) continue;
    const [, key, rawValue] = match;
    if (process.env[key] !== undefined) continue;
    process.env[key] = unquote(rawValue.trim());
  }
}

/** Load env files for an environment, in precedence order. */
export function loadEnvFiles(env: AppEnv) {
  for (const file of ENV_FILE_ORDER[env]) loadDotenv(file);
}

// Public (non-secret) vars every environment needs. Checked by name only;
// values are never printed, so a missing name can be reported safely.
export const REQUIRED_PUBLIC_VARS = [
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
  "FIREBASE_PROJECT_ID"
] as const;

// Secrets a locally-running server needs (next dev, wrangler dev). Deploy
// commands must NOT require these locally: prod/dev secrets live in
// Cloudflare, not in this machine's .env files.
export const REQUIRED_SECRET_VARS = ["FIREBASE_SERVICE_ACCOUNT_JSON", "FIREBASE_SHARE_TOKEN_KEY"] as const;

export function isPlaceholder(value: string | undefined): boolean {
  return value === undefined || value === "" || value.startsWith("REPLACE_WITH_");
}

// The one cross-environment mix-up that must never happen silently: a prod
// build pointed at the dev project (or vice versa), e.g. via a stale
// .env.local. Project IDs are not secrets, so naming the expected one is safe.
export const EXPECTED_PROJECT_ID: Record<AppEnv, string> = {
  development: "korean-ski-dev",
  production: "korean-ski"
};

/** Names of required vars that are missing (or still placeholders). Names only. */
export function missingRequiredVars(env: AppEnv, options?: { requireSecrets?: boolean }): string[] {
  const missing: string[] = [];
  for (const name of REQUIRED_PUBLIC_VARS) {
    if (isPlaceholder(process.env[name])) missing.push(name);
  }
  if (options?.requireSecrets) {
    for (const name of REQUIRED_SECRET_VARS) {
      if (isPlaceholder(process.env[name])) missing.push(name);
    }
  }
  return missing;
}

function mismatchError(name: string, env: AppEnv): Error {
  return new Error(
    `${name} does not match the "${env}" environment. ` +
      `Check ${ENV_FILE_ORDER[env].join(", ")} and wrangler.jsonc — a value left over ` +
      `from the other environment (e.g. production values in .env winning over the ` +
      `development wrangler vars) is the usual cause. Values are never printed here.`
  );
}

/** Fail fast with a names-only error. Throws so scripts can decide how to exit.
 * `expectedPublicVars` (the target environment's wrangler.jsonc vars) closes
 * the gap project-ID checks alone miss: .env can supply the other
 * environment's API key / app ID / auth domain while the project IDs in
 * .env.development look right, baking a mixed config into the build. */
export function validateRequiredVars(
  env: AppEnv,
  options?: { requireSecrets?: boolean; expectedPublicVars?: Record<string, string> }
): void {
  const missing = missingRequiredVars(env, options);
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables for "${env}": ${missing.join(", ")}. ` +
        `Set them in ${ENV_FILE_ORDER[env].join(", ")} (first file wins) or, for deployed secrets, ` +
        `in Cloudflare. Values are never printed here.`
    );
  }
  const expected = EXPECTED_PROJECT_ID[env];
  for (const name of ["FIREBASE_PROJECT_ID", "NEXT_PUBLIC_FIREBASE_PROJECT_ID"] as const) {
    if (process.env[name] !== expected) throw mismatchError(name, env);
  }
  // Umami: development에서는 웹사이트 ID가 비어 있어야 한다. wrangler.jsonc의
  // development vars는 빈 값인데, .env.local에 남은 prod ID가 먼저 로드되면
  // dev 트래픽이 prod 웹사이트로 섞인다. 조용히 오염되지 않게 여기서 막는다.
  if (env === "development" && !isPlaceholder(process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID)) {
    throw new Error(
      `NEXT_PUBLIC_UMAMI_WEBSITE_ID must be empty for "development" (dev traffic must not pollute production analytics). ` +
        `Check ${ENV_FILE_ORDER[env].join(", ")} — a production ID left over in .env.local is the usual cause. Values are never printed here.`
    );
  }
  if (process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN !== `${expected}.firebaseapp.com`) {
    throw mismatchError("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN", env);
  }
  const expectedVars = options?.expectedPublicVars ?? {};
  for (const name of ["NEXT_PUBLIC_FIREBASE_API_KEY", "NEXT_PUBLIC_FIREBASE_APP_ID"] as const) {
    const expectedValue = expectedVars[name];
    if (!isPlaceholder(expectedValue) && process.env[name] !== expectedValue) {
      throw mismatchError(name, env);
    }
  }
  // Site URL: the environment's canonical URL, or localhost for local runs.
  // The other environment's canonical URL is never right.
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const expectedSiteUrl = expectedVars.NEXT_PUBLIC_SITE_URL;
  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(siteUrl);
  if (!isPlaceholder(expectedSiteUrl) && siteUrl !== expectedSiteUrl && !isLocalhost) {
    throw mismatchError("NEXT_PUBLIC_SITE_URL", env);
  }
}

const WRANGLER_NON_SECRET_VARS = (key: string): boolean =>
  key.startsWith("NEXT_PUBLIC_") ||
  key === "FIREBASE_PROJECT_ID" ||
  key.endsWith("_COLLECTION") ||
  key === "SENTRY_ENVIRONMENT";

/** The target environment's non-secret wrangler.jsonc vars. Top-level vars
 * are the production fallback; the environment's vars override them. Only
 * non-secret vars are read (public client config, project ID, collection
 * names, Sentry environment). Secrets are never in wrangler.jsonc. */
export function wranglerPublicVars(path = "wrangler.jsonc", env: AppEnv = "production"): Record<string, string> {
  const file = resolve(process.cwd(), path);
  if (!existsSync(file)) return {};

  const source = readFileSync(file, "utf8");
  const config = parseJsonc(source) as {
    vars?: Record<string, unknown>;
    env?: Record<string, { vars?: Record<string, unknown> }>
  };
  const merged: Record<string, unknown> = { ...(config.vars ?? {}), ...(config.env?.[env]?.vars ?? {}) };
  const vars: Record<string, string> = {};
  for (const [key, value] of Object.entries(merged)) {
    if (WRANGLER_NON_SECRET_VARS(key) && typeof value === "string") vars[key] = value;
  }
  return vars;
}

export function loadWranglerPublicVars(path = "wrangler.jsonc", env: AppEnv = "production") {
  for (const [key, value] of Object.entries(wranglerPublicVars(path, env))) {
    if (process.env[key] !== undefined) continue;
    process.env[key] = value;
  }
}

function unquote(value: string) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

/** Parse wrangler.jsonc: strip // and block comments, then trailing commas.
 * Comment stripping is string-aware — "https://..." inside a value must
 * survive — so a regex is not enough. */
export function parseJsonc(source: string): unknown {
  let out = "";
  let i = 0;
  let inString = false;
  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];
    if (inString) {
      out += ch;
      if (ch === "\\" && next !== undefined) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === '"') inString = false;
      i++;
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
      i++;
      continue;
    }
    if (ch === "/" && next === "/") {
      while (i < source.length && source[i] !== "\n") i++;
      continue;
    }
    if (ch === "/" && next === "*") {
      i += 2;
      while (i < source.length && !(source[i] === "*" && source[i + 1] === "/")) i++;
      i += 2;
      continue;
    }
    out += ch;
    i++;
  }
  return JSON.parse(out.replace(/,\s*([}\]])/g, "$1"));
}
