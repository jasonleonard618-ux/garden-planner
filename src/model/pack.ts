/** Cut optimizer: pieces onto stock boards (port of project-set/model.py pack/best_pack). */
import { CUT, stockFor, type Member, type Species } from "./rules.ts";
import type { PackResult, PackedBoard } from "./types.ts";

const EPS = 1e-6;

/** First-fit decreasing into one stock length. A piece the full board length uses the board as delivered. */
function packInto(pieces: { tag: string; lengthIn: number }[], stockFt: number, kerf: number): PackedBoard[] | null {
  const L = stockFt * 12;
  const boards: { tag: string; lengthIn: number }[][] = [];
  for (const p of [...pieces].sort((a, b) => b.lengthIn - a.lengthIn)) {
    if (p.lengthIn > L + EPS) return null;
    const bd = boards.find((b) => b.reduce((s, q) => s + q.lengthIn, 0) + kerf * b.length + p.lengthIn <= L + EPS);
    if (bd) bd.push(p); else boards.push([p]);
  }
  return boards.map((b) => ({ stockFt, pieces: b, offcutIn: L - used(b, kerf) }));
}

/** Length a board's pieces take, counting a kerf between pieces. */
export const used = (b: { lengthIn: number }[], kerf: number) => b.reduce((s, q) => s + q.lengthIn, 0) + kerf * Math.max(0, b.length - 1);

/**
 * Try each stocked length alone, plus a mix (pack into the longest, then shrink each board to the shortest
 * stock that still holds it). Keep least total feet, then fewest boards, then fewest different lengths.
 */
export function bestPack(key: string, member: Member, species: Species | "steel", pieces: { tag: string; lengthIn: number }[], kerf = CUT.kerf.value): PackResult {
  const lens = stockFor(member);
  const cands: PackedBoard[][] = [];
  for (const ft of lens) { const b = packInto(pieces, ft, kerf); if (b) cands.push(b); }
  const longest = packInto(pieces, Math.max(...lens), kerf);
  if (!longest) throw new Error(`${key}: a piece is longer than the longest stocked ${member} (${Math.max(...lens)} ft)`);
  cands.push(longest.map((b) => {
    const need = used(b.pieces, kerf);
    const ft = Math.min(...lens.filter((f) => f * 12 >= need - EPS));
    return { stockFt: ft, pieces: b.pieces, offcutIn: ft * 12 - need };
  }));
  const score = (c: PackedBoard[]) => [c.reduce((s, b) => s + b.stockFt, 0), c.length, new Set(c.map((b) => b.stockFt)).size];
  const best = cands.reduce((a, c) => { const sa = score(a), sc = score(c); for (let i = 0; i < 3; i++) if (sc[i] !== sa[i]) return sc[i] < sa[i] ? c : a; return a; });
  const byLength: Record<number, number> = {};
  for (const b of best) byLength[b.stockFt] = (byLength[b.stockFt] ?? 0) + 1;
  return {
    key, member, species, boards: best, byLength,
    totalFt: best.reduce((s, b) => s + b.stockFt, 0),
    wasteIn: best.reduce((s, b) => s + b.stockFt * 12 - b.pieces.reduce((t, p) => t + p.lengthIn, 0), 0),
  };
}
