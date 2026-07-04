// M2-lite Market Memory — the market remembers your product (§2.4 brand_fit, §2.6).
// A brand is a NAME anchored to a SIGNATURE. Reputation is earned per segment through
// consistent sales, pays a loyalty-scaled price premium, and dilutes when you flood or
// fake it. The same consistency builds the case file (heat.ts) — that's the engine.

export interface Brand {
  /** the recipe signature this name was built on — sell something else under it and pay */
  signature: string;
  totalSales: number;
  rep: Record<string, number>;        // 0..100 per segment
  perSegSales: Record<string, number>;
  streetNames: Record<string, string>; // slang mutation once a market knows you
  retired: boolean;
}

export type BrandBook = Record<string, Brand>;

export function newBrandBook(): BrandBook {
  return {};
}

export function brandRep(book: BrandBook, name: string, seg: string): number {
  const b = book[name];
  return b && !b.retired ? (b.rep[seg] ?? 0) : 0;
}

/** Fame feeds conspicuousness (§4.6): a product asked for by name is a product noticed. */
export function brandFame(book: BrandBook, name: string): number {
  const b = book[name];
  return b && !b.retired ? Math.min(15, Math.floor(b.totalSales * 1.5)) : 0;
}

/** The market's own nickname for your product, once it knows you (§2.6 slang mutation). */
export function streetName(book: BrandBook, name: string, seg: string): string | null {
  const b = book[name];
  return b && !b.retired ? (b.streetNames[seg] ?? null) : null;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function shortBase(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length > 1) return words[words.length - 1];
  const w = words[0];
  return w.length > 6 ? cap(w.slice(-4)) : w;
}

const SLANG: Record<string, (base: string) => string> = {
  "Connoisseurs": b => `The ${b}`,
  "Grinders": b => b.endsWith("s") ? b : `${b}ies`,
  "Wellness Crowd": b => `Soft ${b}`,
  "The Desperate": b => `Street ${b}`,
  "The Numb": b => `${b} Sleep`,
};

/**
 * Record one completed sale under a brand name. Returns flavor events for the UI.
 * - consistent signature → rep grows (Small +4 / Normal +3 / Bulk +1)
 * - Bulk while famous → dilution ("it's everywhere now")
 * - WRONG signature under the name → rep damage: you counterfeited yourself
 */
export function recordBrandSale(
  book: BrandBook,
  name: string,
  seg: string,
  opts: { signature: string; size: string; moved: number },
): string[] {
  if (opts.moved <= 0) return [];
  const events: string[] = [];

  let b = book[name];
  if (!b || b.retired) {
    b = book[name] = {
      signature: opts.signature, totalSales: 0,
      rep: {}, perSegSales: {}, streetNames: {}, retired: false,
    };
  }

  if (opts.signature !== b.signature) {
    const before = b.rep[seg] ?? 0;
    b.rep[seg] = Math.max(0, before - 8);
    if (before > 10) events.push(`Buyers noticed "${name}" isn't the same stuff. Word spreads — rep took a hit.`);
  } else {
    const growth = opts.size === "Bulk" ? 1 : opts.size === "Small" ? 4 : 3;
    b.rep[seg] = Math.min(100, (b.rep[seg] ?? 0) + growth);
    if (opts.size === "Bulk" && b.rep[seg] > 40) {
      b.rep[seg] -= 2;
      events.push(`"${name}" is getting easy to find. Bulk moves dilute the mystique.`);
    }
  }

  b.totalSales++;
  b.perSegSales[seg] = (b.perSegSales[seg] ?? 0) + 1;

  if (b.perSegSales[seg] === 3 && !b.streetNames[seg]) {
    const slang = (SLANG[seg] ?? ((x: string) => x))(shortBase(name));
    b.streetNames[seg] = slang;
    events.push(`${seg} have started calling it "${slang}." They ask for it by name now.`);
  }
  if (b.totalSales === 6) {
    events.push(`Police reports are tracking a new "${name.toLowerCase()}-type" compound.`);
  }
  return events;
}

/**
 * Burn the brand (§4.7.6 valve): fame and rep gone, the name stops feeding your
 * conspicuousness — and stops earning its premium. The file it built stays.
 */
export function burnBrand(book: BrandBook, name: string): boolean {
  const b = book[name];
  if (!b || b.retired) return false;
  b.retired = true;
  return true;
}
