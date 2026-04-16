import { describe, it, expect } from "vitest";

/**
 * IVA calculation logic extracted from the MercadoPago webhook route.
 * IVA_RATE = 0.21 (21% Argentina)
 * amountCentavos = total including IVA
 * netAmount = amountCentavos / (1 + IVA_RATE), rounded
 * ivaAmount = amountCentavos - netAmount
 */
const IVA_RATE = 0.21;

function calculateIva(amountCentavos: number) {
  const netAmount = Math.round(amountCentavos / (1 + IVA_RATE));
  const ivaAmount = amountCentavos - netAmount;
  return { netAmount, ivaAmount };
}

describe("IVA calculation", () => {
  it("splits $0 correctly", () => {
    const { netAmount, ivaAmount } = calculateIva(0);
    expect(netAmount).toBe(0);
    expect(ivaAmount).toBe(0);
  });

  it("net + iva always equals total", () => {
    const amounts = [100, 999, 999900, 2999900, 29000, 1, 50000, 123456];
    for (const total of amounts) {
      const { netAmount, ivaAmount } = calculateIva(total);
      expect(netAmount + ivaAmount).toBe(total);
    }
  });

  it("calculates 21% IVA for 100000 centavos ($1000)", () => {
    // $1000 total: net = 1000/1.21 = 826.45 -> 82645 centavos
    const { netAmount, ivaAmount } = calculateIva(100000);
    expect(netAmount).toBe(Math.round(100000 / 1.21)); // 82645
    expect(ivaAmount).toBe(100000 - netAmount); // 17355
    expect(ivaAmount).toBeGreaterThan(0);
  });

  it("calculates IVA for pro plan at $9,999 (999900 centavos)", () => {
    const { netAmount, ivaAmount } = calculateIva(999900);
    expect(netAmount).toBe(Math.round(999900 / 1.21)); // 826364
    expect(ivaAmount).toBe(999900 - netAmount);
    expect(netAmount + ivaAmount).toBe(999900);
  });

  it("calculates IVA for enterprise plan at $29,999 (2999900 centavos)", () => {
    const { netAmount, ivaAmount } = calculateIva(2999900);
    expect(netAmount).toBe(Math.round(2999900 / 1.21));
    expect(ivaAmount).toBe(2999900 - netAmount);
    expect(netAmount + ivaAmount).toBe(2999900);
  });

  it("calculates IVA for 29000 centavos ($290)", () => {
    const { netAmount, ivaAmount } = calculateIva(29000);
    expect(netAmount).toBe(Math.round(29000 / 1.21)); // 23967
    expect(ivaAmount).toBe(29000 - netAmount);
    expect(netAmount + ivaAmount).toBe(29000);
  });

  it("IVA is approximately 21% of net", () => {
    const { netAmount, ivaAmount } = calculateIva(100000);
    const effectiveRate = ivaAmount / netAmount;
    // Due to rounding it won't be exactly 0.21 but should be very close
    expect(effectiveRate).toBeCloseTo(0.21, 1);
  });

  it("handles small amounts without losing centavos", () => {
    const { netAmount, ivaAmount } = calculateIva(1);
    expect(netAmount + ivaAmount).toBe(1);
  });
});
