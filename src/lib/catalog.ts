// The item catalog (generated from the design canvas by scripts/gen-data.py).
import data from '@/data/catalog.json';

export type CatalogEntry = {
  id: string;
  name: string;
  aisle: string;
  defaultQty: string; // "500 g", "6 pcs"
  tile: string;       // pastel tile colour
  shopOrder: number;
  aliases: string[];
  types?: string[];   // suggested types
};

export const AISLES: string[] = data.aisles;
export const CATALOG: CatalogEntry[] = data.items as CatalogEntry[];
export const CATALOG_BY_ID: Record<string, CatalogEntry> = Object.fromEntries(CATALOG.map((c) => [c.id, c]));

export const DEFAULT_TILE = '#EEF3EF';

export function parseQty(s: string): { qty: number; unit: string } {
  const m = String(s).match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  return m ? { qty: Number(m[1]), unit: m[2] || 'pcs' } : { qty: 1, unit: 'pcs' };
}

// Step for the quantity stepper: it follows the unit that's picked.
export const stepFor = (unit: string) => (unit === 'g' || unit === 'ml' ? 50 : unit === 'kg' || unit === 'L' ? 0.5 : 1);

// The quantity after the unit changes. Weight and volume convert (500 g -> 0.5 kg); between two
// counts (pcs -> pack) the number stays; across kinds (g -> pcs) the amount means nothing any more,
// so it is cleared (0 = no quantity) rather than turning 500 g into 500 pcs.
const MEASURE: Record<string, [string, number]> = { g: ['w', 1], kg: ['w', 1000], ml: ['v', 1], L: ['v', 1000] };
export function qtyForUnit(qty: number, from: string, to: string): number {
  if (!(qty > 0) || from === to) return qty;
  const a = MEASURE[from], b = MEASURE[to];
  if (a && b) return a[0] === b[0] ? Math.round((qty * a[1]) / b[1] * 1000) / 1000 : 0;
  return a || b ? 0 : qty;
}

export const tileOf = (catalogKey: string | null | undefined) =>
  (catalogKey && CATALOG_BY_ID[catalogKey]?.tile) || DEFAULT_TILE;

// The must-buy star / toggle colour: the tile's pastel, same hue, 55% saturation, 34% lightness.
export function deepen(hex: string): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  return `hsl(${Math.round(h)}, ${d ? 55 : 10}%, 34%)`;
}
