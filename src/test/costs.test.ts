import { describe, it, expect } from "vitest";
import { ingredientCost, summarize, DEFAULT_CHARGES } from "../lib/costs";

describe("custos", () => {
  it("20kg por R$100, usando 20g custa R$0,10", () => {
    expect(ingredientCost({ purchaseUnit: "kg", purchaseQty: 20, purchasePrice: 100, usedQty: 20, usedUnit: "g" })).toBe(0.1);
  });
  it("campos vazios não dividem por zero", () => {
    expect(ingredientCost({ purchaseUnit: "kg", purchaseQty: 0, purchasePrice: 100, usedQty: 20, usedUnit: "g" })).toBe(0);
  });
  it("impostos incidem sobre o custo dos insumos e custo por unidade usa o rendimento", () => {
    const charges = DEFAULT_CHARGES.map((c) => (c.key === "icms" ? { ...c, enabled: true, rate: 10 } : c));
    const s = summarize([{ id: "a", name: "x", purchaseUnit: "L", purchaseQty: 1, purchasePrice: 10, usedQty: 1000, usedUnit: "ml" }], charges, 2, 50);
    expect(s.total).toBe(11);
    expect(s.perUnit).toBe(5.5);
    expect(s.suggestedPrice).toBe(8.25);
  });
});
