import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    // JSX 렌더링 테스트(.tsx)도 실행한다. 컴포넌트를 createElement로
    // 호출하면 children prop 타입이 안 맞아 Next 빌드 타입 체크가 깨진다.
    include: ["tests/**/*.{test,spec}.ts", "tests/**/*.{test,spec}.tsx"],
    exclude: ["tests/e2e/**", "node_modules/**", ".next/**"]
  },
  resolve: {
    alias: {
      "@": new URL("./src", import.meta.url).pathname,
      // Next.js resolves `server-only` internally; stub it for Vitest.
      "server-only": new URL("./node_modules/next/dist/compiled/server-only/empty.js", import.meta.url).pathname
    }
  }
});

