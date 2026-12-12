import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Save, Eraser, Printer, History, Percent, Package, Receipt, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import {
  type Charge, type Ingredient, type Unit, DEFAULT_CHARGES, brl, compatibleUnits, ingredientCost, summarize,
} from "@/lib/costs";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Calculadora de Custos - Casa do Sertão" },
      { name: "description", content: "Ficha técnica, impostos e preço de custo real dos produtos da Casa do Sertão." },
      { property: "og:title", content: "Calculadora de Custos - Casa do Sertão" },
      { property: "og:description", content: "Ficha técnica, impostos e preço de custo real dos produtos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const UNITS: Unit[] = ["kg", "g", "L", "ml", "un"];
const CHARGES_KEY = "cds-aliquotas";
const HISTORY_KEY = "cds-historico";

// Fica relativo à base do deploy para a logo não quebrar em subdiretório do GitHub Pages.
const logoSrc = `${import.meta.env.BASE_URL}logo.png`;

interface Saved { id: string; date: string; product: string; yieldKg: number; margin: number; ingredients: Ingredient[]; charges: Charge[]; total: number }

let seq = 0;
const newIngredient = (): Ingredient => ({
  id: `${Date.now()}-${seq++}`, name: "", purchaseUnit: "kg", purchaseQty: 0, purchasePrice: 0, usedQty: 0, usedUnit: "g",
});
const num = (v: string) => { const n = parseFloat(v.replace(",", ".")); return Number.isFinite(n) ? n : 0; };

const selectCls = "h-9 rounded-md border border-input bg-card px-2 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";
const cardCls = "rounded-xl border border-border bg-card shadow-soft";

function Index() {
  const [product, setProduct] = useState("");
  const [yieldInput, setYieldInput] = useState("1");
  const yieldKg = num(yieldInput);
  const [margin, setMargin] = useState(0);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [charges, setCharges] = useState<Charge[]>(DEFAULT_CHARGES);
  const [history, setHistory] = useState<Saved[]>([]);

  useEffect(() => {
    setIngredients([newIngredient()]);
    try {
      const c = localStorage.getItem(CHARGES_KEY);
      if (c) setCharges(JSON.parse(c) as Charge[]);
      const h = localStorage.getItem(HISTORY_KEY);
      if (h) setHistory(JSON.parse(h) as Saved[]);
    } catch { /* ignore corrupt storage */ }
  }, []);

  const s = useMemo(() => summarize(ingredients, charges, yieldKg, margin), [ingredients, charges, yieldKg, margin]);

  const update = (id: string, patch: Partial<Ingredient>) =>
    setIngredients((list) => list.map((i) => {
      if (i.id !== id) return i;
      const next = { ...i, ...patch };
      if (patch.purchaseUnit && !compatibleUnits(patch.purchaseUnit).includes(next.usedUnit)) {
        next.usedUnit = patch.purchaseUnit === "kg" ? "g" : patch.purchaseUnit === "L" ? "ml" : patch.purchaseUnit;
      }
      return next;
    }));

  const setCharge = (key: string, patch: Partial<Charge>) =>
    setCharges((list) => list.map((c) => (c.key === key ? { ...c, ...patch } : c)));

  const saveDefaults = () => { localStorage.setItem(CHARGES_KEY, JSON.stringify(charges)); toast.success("Alíquotas salvas como padrão"); };

  const clear = () => { setProduct(""); setYieldInput("1"); setMargin(0); setIngredients([newIngredient()]); toast("Cálculo limpo"); };

  const saveHistory = () => {
    if (!product.trim()) { toast.error("Informe o nome do produto"); return; }
    const item: Saved = { id: `${Date.now()}`, date: new Date().toLocaleString("pt-BR"), product, yieldKg, margin, ingredients, charges, total: s.total };
    const next = [item, ...history].slice(0, 50);
    setHistory(next); localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    toast.success("Produto salvo no histórico");
  };

  const load = (h: Saved) => {
    setProduct(h.product); setYieldInput((h.yieldKg || 1).toLocaleString("pt-BR")); setMargin(h.margin); setIngredients(h.ingredients); setCharges(h.charges);
    toast(`"${h.product}" carregado`); window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const removeHistory = (id: string) => {
    const next = history.filter((h) => h.id !== id);
    setHistory(next); localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Toaster />
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <img src={logoSrc} alt="Casa do Sertão" className="h-12 w-12 shrink-0 object-contain" />
            <div className="min-w-0">
              <p className="truncate font-serif text-xl font-bold text-primary">Casa do Sertão</p>
              <p className="truncate text-xs text-muted-foreground">Calculadora de Custos</p>
            </div>
          </div>
          <Button variant="outline" className="no-print" onClick={() => window.print()}><Printer /> <span className="hidden sm:inline">Exportar / Imprimir</span></Button>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6 min-w-0">
          <section className={`${cardCls} p-5`}>
            <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-semibold text-primary"><Package className="h-5 w-5" /> Ficha técnica</h2>
            <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
              <div className="space-y-1.5"><Label htmlFor="product">Nome do produto final</Label>
                <Input id="product" value={product} onChange={(e) => setProduct(e.target.value)} placeholder="Ex: Doce de goiaba 500g" /></div>
              <div className="space-y-1.5"><Label htmlFor="yield">Rendimento (kg)</Label>
                <Input id="yield" type="text" inputMode="decimal" value={yieldInput} placeholder="Ex: 2,4" aria-label="Rendimento em kg" onChange={(e) => setYieldInput(e.target.value)} /></div>
            </div>

            <div className="mt-6 space-y-3">
              {ingredients.map((i, idx) => {
                const cost = ingredientCost(i);
                return (
                  <div key={i.id} className="rounded-lg border border-border bg-muted/40 p-4">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">Insumo {idx + 1}</span>
                      <Button variant="ghost" size="icon" className="no-print text-muted-foreground hover:text-destructive" aria-label="Remover insumo"
                        onClick={() => setIngredients((l) => l.filter((x) => x.id !== i.id))}><Trash2 /></Button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      <div className="space-y-1.5 sm:col-span-2 xl:col-span-4"><Label>Nome do insumo</Label>
                        <Input value={i.name} aria-label="Nome do insumo" placeholder="Ex: Açúcar" onChange={(e) => update(i.id, { name: e.target.value })} /></div>
                      <div className="space-y-1.5"><Label>Embalagem comprada</Label>
                        <div className="flex gap-2">
                          <Input type="number" min={0} step="any" value={i.purchaseQty || ""} aria-label="Quantidade da embalagem" placeholder="20" onChange={(e) => update(i.id, { purchaseQty: num(e.target.value) })} />
                          <select className={selectCls} value={i.purchaseUnit} aria-label="Unidade de compra" onChange={(e) => update(i.id, { purchaseUnit: e.target.value as Unit })}>
                            {UNITS.map((u) => <option key={u}>{u}</option>)}
                          </select>
                        </div></div>
                      <div className="space-y-1.5"><Label>Valor pago (R$)</Label>
                        <Input type="number" min={0} step="0.01" value={i.purchasePrice || ""} aria-label="Valor pago" placeholder="120,00" onChange={(e) => update(i.id, { purchasePrice: num(e.target.value) })} /></div>
                      <div className="space-y-1.5"><Label>Usado na receita</Label>
                        <div className="flex gap-2">
                          <Input type="number" min={0} step="any" value={i.usedQty || ""} aria-label="Quantidade usada" placeholder="20" onChange={(e) => update(i.id, { usedQty: num(e.target.value) })} />
                          <select className={selectCls} value={i.usedUnit} aria-label="Unidade usada" onChange={(e) => update(i.id, { usedUnit: e.target.value as Unit })}>
                            {compatibleUnits(i.purchaseUnit).map((u) => <option key={u}>{u}</option>)}
                          </select>
                        </div></div>
                      <div className="space-y-1.5"><Label>Custo proporcional</Label>
                        <div className="flex h-9 items-center rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground">{brl(cost, 4)}</div></div>
                    </div>
                  </div>
                );
              })}
              <Button variant="outline" className="no-print w-full border-dashed" onClick={() => setIngredients((l) => [...l, newIngredient()])}><Plus /> Adicionar insumo</Button>
            </div>
          </section>

          <section className={`${cardCls} p-5`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-primary"><Percent className="h-5 w-5" /> Impostos e taxas</h2>
              <Button size="sm" variant="secondary" className="no-print" onClick={saveDefaults}><Save /> Salvar alíquotas como padrão</Button>
            </div>
            {(["imposto", "taxa"] as const).map((g) => (
              <div key={g} className="mb-4 last:mb-0">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">{g === "imposto" ? "Impostos" : "Taxas de meio de pagamento"}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {charges.filter((c) => c.group === g).map((c) => (
                    <div key={c.key} className="grid grid-cols-[auto_minmax(0,1fr)_96px] items-center gap-3 rounded-lg border border-border p-2.5">
                      <Switch checked={c.enabled} onCheckedChange={(v) => setCharge(c.key, { enabled: v })} aria-label={`Ativar ${c.label}`} />
                      <span className={`truncate text-sm ${c.enabled ? "" : "text-muted-foreground"}`}>{c.label}</span>
                      <div className="relative">
                        <Input type="number" min={0} step="0.01" disabled={!c.enabled} value={c.rate || ""} placeholder="0" className="pr-6"
                          aria-label={`Alíquota ${c.label}`} onChange={(e) => setCharge(c.key, { rate: num(e.target.value) })} />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section className={`${cardCls} no-print p-5`}>
            <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-semibold text-primary"><History className="h-5 w-5" /> Histórico</h2>
            {history.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum produto salvo ainda.</p> : (
              <ul className="divide-y divide-border">
                {history.map((h) => (
                  <li key={h.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                    <div className="min-w-0"><p className="truncate font-medium">{h.product}</p>
                      <p className="text-xs text-muted-foreground">{h.date} · {brl(h.total)}</p></div>
                    <div className="flex shrink-0 gap-1">
                      <Button size="sm" variant="outline" onClick={() => load(h)}><Upload /> Carregar</Button>
                      <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => removeHistory(h.id)}><Trash2 /></Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className={`${cardCls} overflow-hidden`}>
            <div className="bg-primary p-5 text-primary-foreground">
              <p className="flex items-center gap-2 text-sm opacity-80"><Receipt className="h-4 w-4" /> Resumo financeiro</p>
              <p className="mt-1 truncate font-serif text-lg">{product || "Produto sem nome"}</p>
              <p className="mt-4 text-xs opacity-80">Custo real por kg</p>
              <p className="font-serif text-4xl font-bold">{brl(s.perKg)}<span className="ml-1 text-lg font-semibold opacity-90">/kg</span></p>
              <p className="mt-3 text-sm opacity-90">Custo real total do lote: {brl(s.total)} em {s.yieldKg.toLocaleString("pt-BR")} kg</p>
            </div>
            <div className="space-y-4 p-5 text-sm">
              <Row label="Custo bruto dos insumos" value={brl(s.materials)} pct={s.total ? (s.materials / s.total) * 100 : 0} strong />
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">Impostos e taxas</p>
                {s.chargeLines.length === 0 ? <p className="text-muted-foreground">Nenhum encargo ativo.</p> :
                  <div className="space-y-1.5">{s.chargeLines.map((c) => <Row key={c.key} label={`${c.label} (${c.rate}%)`} value={brl(c.value)} />)}</div>}
                <div className="mt-2 border-t border-border pt-2"><Row label="Total de encargos" value={brl(s.chargesTotal)} pct={s.total ? (s.chargesTotal / s.total) * 100 : 0} strong /></div>
              </div>
              <div className="rounded-lg bg-muted p-3">
                <Label htmlFor="margin" className="text-xs">Margem de lucro desejada (%)</Label>
                <Input id="margin" type="number" min={0} value={margin || ""} placeholder="Ex: 60" className="mt-1.5 bg-card" onChange={(e) => setMargin(num(e.target.value))} />
                <p className="mt-3 text-xs text-muted-foreground">Preço de venda sugerido (por kg)</p>
                <p className="font-serif text-2xl font-bold text-primary">{brl(s.suggestedPriceKg)}<span className="ml-1 text-sm font-semibold text-muted-foreground">/kg</span></p>
              </div>
              <div className="no-print grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={clear}><Eraser /> Limpar</Button>
                <Button className="hover:bg-primary-hover" onClick={saveHistory}><Save /> Salvar</Button>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

function Row({ label, value, pct, strong }: { label: string; value: string; pct?: number; strong?: boolean }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
      <span className={`truncate ${strong ? "font-medium" : "text-muted-foreground"}`}>{label}</span>
      <span className={strong ? "font-semibold" : ""}>{value}{pct !== undefined && <span className="ml-1.5 text-xs text-muted-foreground">{pct.toFixed(1)}%</span>}</span>
    </div>
  );
}
