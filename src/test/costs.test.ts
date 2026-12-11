import { describe, it, expect } from "vitest";
import { ingredientCost, summarize, DEFAULT_CHARGES } from "../lib/costs";

const lote120 = [
  { id: "a", name: "Goiabada", purchaseUnit: "kg" as const, purchaseQty: 10, purchasePrice: 120, usedQty: 10, usedUnit: "kg" as const },
];

describe("custos", () => {
  it("20kg por R$100, usando 20g custa R$0,10", () => {
    expect(ingredientCost({ purchaseUnit: "kg", purchaseQty: 20, purchasePrice: 100, usedQty: 20, usedUnit: "g" })).toBe(0.1);
  });
  it("campos vazios não dividem por zero", () => {
    expect(ingredientCost({ purchaseUnit: "kg", purchaseQty: 0, purchasePrice: 100, usedQty: 20, usedUnit: "g" })).toBe(0);
  });
  it("impostos incidem sobre o custo dos insumos e o custo por kg usa o rendimento em kg", () => {
    const charges = DEFAULT_CHARGES.map((c) => (c.key === "icms" ? { ...c, enabled: true, rate: 10 } : c));
    const s = summarize([{ id: "a", name: "x", purchaseUnit: "L", purchaseQty: 1, purchasePrice: 10, usedQty: 1000, usedUnit: "ml" }], charges, 2, 50);
    expect(s.total).toBe(11);
    expect(s.perKg).toBe(5.5);
    expect(s.suggestedPriceKg).toBe(8.25);
  });
  it("lote de R$120,00 rendendo 2,4 kg custa R$50,00 por kg", () => {
    const s = summarize(lote120, DEFAULT_CHARGES, 2.4, 0);
    expect(s.total).toBe(120);
    expect(s.perKg).toBe(50);
  });
  it("margem de lucro incide sobre o custo por kg", () => {
    const s = summarize(lote120, DEFAULT_CHARGES, 2.4, 60);
    expect(s.suggestedPriceKg).toBe(80);
  });
  it("rendimento 0 ou vazio não divide por zero", () => {
    const s = summarize(lote120, DEFAULT_CHARGES, 0, 0);
    expect(Number.isFinite(s.perKg)).toBe(true);
    expect(s.perKg).toBe(120);
    expect(s.suggestedPriceKg).toBe(120);
  });
});
