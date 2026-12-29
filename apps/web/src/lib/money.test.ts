import { describe, expect, test } from "bun:test";
import { formatBaht, formatBahtInput, parseBahtInput, percentOf } from "@/lib/money";

describe("formatBaht", () => {
  test("hides satang when it is zero", () => expect(formatBaht(1_940_300)).toBe("฿19,403"));
  test("shows two satang digits", () => expect(formatBaht(7005)).toBe("฿70.05"));
  test("puts the sign before the currency", () => {
    expect(formatBaht(-7000)).toBe("-฿70");
    expect(formatBaht(661_200, "always")).toBe("+฿6,612");
  });
  test("zero has no sign", () => expect(formatBaht(0, "always")).toBe("฿0"));
});

describe("parseBahtInput", () => {
  test("has no float rounding", () => {
    expect(parseBahtInput("1.15")).toBe(115);
    expect(parseBahtInput("19,403.29")).toBe(1_940_329);
  });
  test("one decimal digit means tens of satang", () => expect(parseBahtInput("70.5")).toBe(7050));
  test("extra decimals are dropped", () => expect(parseBahtInput("1.999")).toBe(199));
  test("empty is null, not zero", () => {
    expect(parseBahtInput("")).toBeNull();
    expect(parseBahtInput(".")).toBeNull();
    expect(parseBahtInput("0")).toBe(0);
  });
  test("round trips with the input format", () => expect(parseBahtInput(formatBahtInput(123_456_789))).toBe(123_456_789));
});

test("percentOf handles a missing total", () => {
  expect(percentOf(50, 0)).toBe(0);
  expect(percentOf(1_813_300, 2_500_000)).toBe(73);
});
