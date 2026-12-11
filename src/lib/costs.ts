export type Unit = "kg" | "g" | "L" | "ml" | "un";

export interface Ingredient {
  id: string;
  name: string;
  purchaseUnit: Unit;
  purchaseQty: number;
  purchasePrice: number;
  usedQty: number;
  usedUnit: Unit;
}

export interface Charge {
  key: string;
  label: string;
  group: "imposto" | "taxa";
  enabled: boolean;
  rate: number;
}

const BASE: Record<Unit, { dim: "mass" | "vol" | "un"; factor: number }> = {
  kg: { dim: "mass", factor: 1000 },
  g: { dim: "mass", factor: 1 },
  L: { dim: "vol", factor: 1000 },
  ml: { dim: "vol", factor: 1 },
  un: { dim: "un", factor: 1 },
};

export function compatibleUnits(u: Unit): Unit[] {
  const d = BASE[u].dim;
  return (Object.keys(BASE) as Unit[]).filter((k) => BASE[k].dim === d);
}

const round4 = (n: number) => Math.round(n * 10000) / 10000;

/** Proportional cost of the used amount, rounded to 4 decimals. Returns 0 on invalid/empty input. */
export function ingredientCost(i: Pick<Ingredient, "purchaseUnit" | "purchaseQty" | "purchasePrice" | "usedQty" | "usedUnit">): number {
  const p = BASE[i.purchaseUnit];
  const u = BASE[i.usedUnit];
  if (p.dim !== u.dim) return 0;
  const totalBase = (i.purchaseQty || 0) * p.factor;
  if (!(totalBase > 0) || !(i.purchasePrice > 0) || !(i.usedQty > 0)) return 0;
  return round4((i.purchasePrice / totalBase) * i.usedQty * u.factor);
}

/** Rendimento em kg; custo por kg = custo real total do lote / rendimento. */
export function summarize(ingredients: Ingredient[], charges: Charge[], yieldKg: number, margin: number) {
  const materials = round4(ingredients.reduce((s, i) => s + ingredientCost(i), 0));
  const chargeLines = charges
    .filter((c) => c.enabled && c.rate > 0)
    .map((c) => ({ ...c, value: round4((materials * c.rate) / 100) }));
  const chargesTotal = round4(chargeLines.reduce((s, c) => s + c.value, 0));
  const total = round4(materials + chargesTotal);
  // Rendimento 0 ou vazio não divide por zero: o custo por kg cai no do lote inteiro.
  const kg = yieldKg > 0 ? yieldKg : 1;
  const perKg = round4(total / kg);
  const m = margin > 0 ? margin : 0;
  const suggestedPriceKg = round4(perKg * (1 + m / 100));
  return { materials, chargeLines, chargesTotal, total, perKg, suggestedPriceKg, yieldKg: kg };
}

export const DEFAULT_CHARGES: Charge[] = [
  { key: "ipi", label: "IPI", group: "imposto", enabled: false, rate: 0 },
  { key: "icms", label: "ICMS", group: "imposto", enabled: false, rate: 0 },
  { key: "pis", label: "PIS", group: "imposto", enabled: false, rate: 0 },
  { key: "cofins", label: "COFINS", group: "imposto", enabled: false, rate: 0 },
  { key: "csll", label: "Contribuição Social / CSLL", group: "imposto", enabled: false, rate: 0 },
  { key: "irpj", label: "Imposto de Renda / IRPJ", group: "imposto", enabled: false, rate: 0 },
  { key: "debito", label: "Taxa Cartão de Débito", group: "taxa", enabled: false, rate: 0 },
  { key: "credito", label: "Taxa Cartão de Crédito", group: "taxa", enabled: false, rate: 0 },
];

export const brl = (n: number, digits = 2) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: digits, maximumFractionDigits: digits });
