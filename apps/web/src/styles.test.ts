import { expect, test } from "bun:test";
import { Glob } from "bun";

/** Sizes come from the Tailwind scale and colors from styles.css. */
const rules = [
  { name: "a custom size such as text-[13px]", pattern: /-\[\d[\d.]*(px|rem|em|vh|vw|%)\]/g },
  { name: "a custom color such as bg-[#fff]", pattern: /-\[#[0-9a-f]{3,8}\]/gi },
];

test("components use only Tailwind sizes and theme colors", async () => {
  const found: string[] = [];
  for await (const file of new Glob("**/*.tsx").scan(import.meta.dir)) {
    const source = await Bun.file(`${import.meta.dir}/${file}`).text();
    for (const { name, pattern } of rules) {
      for (const [match] of source.matchAll(pattern)) found.push(`${file}: ${match} (${name})`);
    }
  }
  expect(found).toEqual([]);
});
