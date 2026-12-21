/** Rangos de texto resaltado: [inicio, fin) en caracteres sobre el texto original. */
export type HighlightRange = [number, number];

export interface SelectedRange {
  key: string;
  start: number;
  end: number;
}

export function addRange(ranges: HighlightRange[], next: HighlightRange): HighlightRange[] {
  if (next[1] <= next[0]) return ranges;
  const sorted = [...ranges, next].sort((a, b) => a[0] - b[0]);
  const out: HighlightRange[] = [];
  for (const [start, end] of sorted) {
    const last = out[out.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}

export function removeRange(ranges: HighlightRange[], cut: HighlightRange): HighlightRange[] {
  const out: HighlightRange[] = [];
  for (const [start, end] of ranges) {
    if (cut[1] <= start || cut[0] >= end) {
      out.push([start, end]);
      continue;
    }
    if (cut[0] > start) out.push([start, cut[0]]);
    if (cut[1] < end) out.push([cut[1], end]);
  }
  return out;
}

export function overlapsRange(ranges: HighlightRange[], probe: HighlightRange): boolean {
  return ranges.some(([start, end]) => probe[0] < end && probe[1] > start);
}

export function toSegments(
  text: string,
  ranges: HighlightRange[] | undefined,
): { text: string; marked: boolean }[] {
  if (!ranges?.length) return [{ text, marked: false }];
  const out: { text: string; marked: boolean }[] = [];
  let cursor = 0;
  const merged = ranges.reduce<HighlightRange[]>((acc, r) => addRange(acc, r), []);
  for (const [rawStart, rawEnd] of merged) {
    const start = Math.max(cursor, Math.min(rawStart, text.length));
    const end = Math.min(rawEnd, text.length);
    if (end <= start) continue;
    if (start > cursor) out.push({ text: text.slice(cursor, start), marked: false });
    out.push({ text: text.slice(start, end), marked: true });
    cursor = end;
  }
  if (cursor < text.length) out.push({ text: text.slice(cursor), marked: false });
  return out;
}

/**
 * Lee la selección actual del navegador y la traduce a rangos sobre los
 * elementos resaltables (`data-hl-key`), cuyo texto coincide con el original.
 */
export function readSelection(): SelectedRange[] {
  if (typeof window === "undefined") return [];
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return [];
  const range = selection.getRangeAt(0);
  const out: SelectedRange[] = [];

  const offsetIn = (el: HTMLElement, node: Node, offset: number, fallback: number) => {
    if (!el.contains(node)) return fallback;
    const probe = document.createRange();
    probe.selectNodeContents(el);
    probe.setEnd(node, offset);
    return probe.toString().length;
  };

  document.querySelectorAll<HTMLElement>("[data-hl-key]").forEach((el) => {
    const key = el.dataset["hlKey"];
    if (!key || !range.intersectsNode(el)) return;
    const length = el.textContent?.length ?? 0;
    const start = offsetIn(el, range.startContainer, range.startOffset, 0);
    const end = offsetIn(el, range.endContainer, range.endOffset, length);
    if (end > start) out.push({ key, start, end });
  });
  return out;
}
