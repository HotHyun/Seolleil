import { afterEach, describe, expect, it } from "vitest";
import {
  missingRequiredVars,
  parseEnvFlag,
  parseJsonc,
  validateRequiredVars
} from "../../scripts/env";

const PUBLIC_VARS = [
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
  "FIREBASE_PROJECT_ID"
];

function setEnv(env: "development" | "production") {
  const project = env === "development" ? "korean-ski-dev" : "korean-ski";
  process.env.NEXT_PUBLIC_SITE_URL = env === "development" ? "https://dev.seolleil.com" : "https://seolleil.com";
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY = "test-api-key";
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = `${project}.firebaseapp.com`;
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = project;
  process.env.NEXT_PUBLIC_FIREBASE_APP_ID = "1:1:web:test";
  process.env.FIREBASE_PROJECT_ID = project;
}

afterEach(() => {
  for (const name of [...PUBLIC_VARS, "FIREBASE_SERVICE_ACCOUNT_JSON", "FIREBASE_SHARE_TOKEN_KEY", "NEXT_PUBLIC_UMAMI_WEBSITE_ID"]) delete process.env[name];
});

describe("env split", () => {
  it("parses wrangler.jsonc comments but keeps https:// URLs intact", () => {
    const parsed = parseJsonc(`{
      // a comment
      "vars": { "NEXT_PUBLIC_SITE_URL": "https://seolleil.com", /* inline */ "FIREBASE_PROJECT_ID": "korean-ski", },
      "env": { "development": { "vars": { "FIREBASE_PROJECT_ID": "korean-ski-dev" } } },
    }`) as { vars: Record<string, string>; env: { development: { vars: Record<string, string> } } };
    expect(parsed.vars.NEXT_PUBLIC_SITE_URL).toBe("https://seolleil.com");
    expect(parsed.env.development.vars.FIREBASE_PROJECT_ID).toBe("korean-ski-dev");
  });

  it("parses --env and --require-secrets flags", () => {
    expect(parseEnvFlag(["--env", "development", "next", "dev"])).toEqual({
      env: "development",
      rest: ["next", "dev"],
      requireSecrets: false
    });
    expect(parseEnvFlag(["--env=production", "--require-secrets", "wrangler", "dev"])).toEqual({
      env: "production",
      rest: ["wrangler", "dev"],
      requireSecrets: true
    });
    expect(() => parseEnvFlag(["--env", "staging"])).toThrow("--env must be");
  });

  it("passes a child command's own --env flag through verbatim", () => {
    expect(
      parseEnvFlag(["--env", "development", "opennextjs-cloudflare", "deploy", "--env", "development"])
    ).toEqual({
      env: "development",
      rest: ["opennextjs-cloudflare", "deploy", "--env", "development"],
      requireSecrets: false
    });
    expect(parseEnvFlag(["--env", "development", "wrangler", "deploy", "--env", "development"])).toEqual({
      env: "development",
      rest: ["wrangler", "deploy", "--env", "development"],
      requireSecrets: false
    });
  });

  it("treats REPLACE_WITH_ placeholders as missing (names only)", () => {
    setEnv("development");
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY = "REPLACE_WITH_DEV_FIREBASE_API_KEY";
    expect(missingRequiredVars("development")).toEqual(["NEXT_PUBLIC_FIREBASE_API_KEY"]);
  });

  it("rejects a Firebase project ID from the other environment", () => {
    setEnv("development");
    process.env.FIREBASE_PROJECT_ID = "korean-ski";
    expect(() => validateRequiredVars("development")).toThrow("FIREBASE_PROJECT_ID does not match");
    setEnv("development");
    expect(() => validateRequiredVars("development")).not.toThrow();
    setEnv("production");
    expect(() => validateRequiredVars("production")).not.toThrow();
  });

  it("rejects public values mixed in from the other environment", () => {
    const expectedPublicVars = {
      NEXT_PUBLIC_SITE_URL: "https://dev.seolleil.com",
      NEXT_PUBLIC_FIREBASE_API_KEY: "dev-api-key",
      NEXT_PUBLIC_FIREBASE_APP_ID: "1:2:web:dev"
    };
    // Project IDs look right, but .env supplied production public values.
    setEnv("development");
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY = "dev-api-key";
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID = "1:2:web:dev";
    expect(() => validateRequiredVars("development", { expectedPublicVars })).not.toThrow();

    process.env.NEXT_PUBLIC_FIREBASE_API_KEY = "prod-api-key";
    expect(() => validateRequiredVars("development", { expectedPublicVars })).toThrow(
      "NEXT_PUBLIC_FIREBASE_API_KEY does not match"
    );
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY = "dev-api-key";
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID = "1:1:web:prod";
    expect(() => validateRequiredVars("development", { expectedPublicVars })).toThrow(
      "NEXT_PUBLIC_FIREBASE_APP_ID does not match"
    );
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID = "1:2:web:dev";
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = "korean-ski.firebaseapp.com";
    expect(() => validateRequiredVars("development", { expectedPublicVars })).toThrow(
      "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN does not match"
    );
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN = "korean-ski-dev.firebaseapp.com";
    process.env.NEXT_PUBLIC_SITE_URL = "https://seolleil.com";
    expect(() => validateRequiredVars("development", { expectedPublicVars })).toThrow(
      "NEXT_PUBLIC_SITE_URL does not match"
    );
    // Localhost stays valid for local development runs.
    process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000";
    expect(() => validateRequiredVars("development", { expectedPublicVars })).not.toThrow();
  });

  it("requires secrets only when asked", () => {
    setEnv("development");
    expect(missingRequiredVars("development")).toEqual([]);
    expect(missingRequiredVars("development", { requireSecrets: true })).toEqual([
      "FIREBASE_SERVICE_ACCOUNT_JSON",
      "FIREBASE_SHARE_TOKEN_KEY"
    ]);
  });

  it("rejects a production Umami website ID in development", () => {
    setEnv("development");
    // wrangler.jsonc development vars는 빈 값이다. .env.local에 남은 prod ID가
    // 먼저 로드되면 dev 트래픽이 prod 웹사이트로 섞이므로 여기서 막는다.
    process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID = "2c429146-5854-4245-b6d5-88aa9e7d32c5";
    expect(() => validateRequiredVars("development")).toThrow(
      "NEXT_PUBLIC_UMAMI_WEBSITE_ID must be empty"
    );
    delete process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
    expect(() => validateRequiredVars("development")).not.toThrow();

    setEnv("production");
    process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID = "2c429146-5854-4245-b6d5-88aa9e7d32c5";
    expect(() => validateRequiredVars("production")).not.toThrow();
  });
});
