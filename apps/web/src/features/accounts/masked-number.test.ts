import { expect, test } from "bun:test";
import { checkMaskedNumber, cleanMaskedNumber } from "@/features/accounts/masked-number";
import { text } from "@/lib/text";

const t = text.settingsPage.accounts;

test("accepts the forms printed on slips and the last digits alone", () => {
  for (const value of ["xxx-x-x1234-x", "XXX-X-XX123-4", "123-4-xxx567", "1234", " ***1234 "]) {
    expect(checkMaskedNumber(value)).toBeNull();
  }
});

test("never accepts a full account number", () => {
  for (const value of ["1234567890", "123-4-56789-0", "123 4 56789 0", "020123456789"]) {
    expect(checkMaskedNumber(value)).toBe(t.numberFull);
  }
});

test("explains what is missing or wrong", () => {
  expect(checkMaskedNumber("  ")).toBe(t.numberMissing);
  expect(checkMaskedNumber("xx12")).toBe(t.numberShort);
  expect(checkMaskedNumber("abc1234")).toBe(t.numberCharacters);
});

test("writes every mask the same way", () => {
  expect(cleanMaskedNumber(" XXX-X-X1234-X ")).toBe("xxx-x-x1234-x");
  expect(cleanMaskedNumber("***1234")).toBe("xxx1234");
});
