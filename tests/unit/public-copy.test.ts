import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

// 데이터 문자열은 화면과 클라이언트 번들에 그대로 실린다. 운영자 이름은 코드 주석에만 남긴다.
it("keeps operator names out of data strings", () => {
  const leaks = readdirSync("src/data", { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".ts"))
    .flatMap((file) => readFileSync(`src/data/${file}`, "utf8").split("\n").map((line, index) => ({ line: line.trim(), at: `${file}:${index + 1}` })))
    .filter(({ line }) => line.includes("HotHyun") && !line.startsWith("//"))
    .map(({ at }) => at);
  expect(leaks).toEqual([]);
});
