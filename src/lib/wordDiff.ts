/** Diff por palabras entre dos textos (LCS), para resaltar qué cambia una propuesta. */
export type DiffKind = "same" | "added" | "removed";

export interface DiffSegment {
  kind: DiffKind;
  text: string;
}

function tokenize(text: string): string[] {
  return text.match(/\s+|[^\s]+/g) ?? [];
}

function push(out: DiffSegment[], kind: DiffKind, text: string) {
  const last = out[out.length - 1];
  if (last && last.kind === kind) last.text += text;
  else out.push({ kind, text });
}

export function diffWords(before: string, after: string): DiffSegment[] {
  const a = tokenize(before);
  const b = tokenize(after);
  const n = a.length;
  const m = b.length;
  const width = m + 1;
  // lcs[i * width + j] = longitud de la subsecuencia común de a[i..] y b[j..]
  const lcs = new Uint32Array((n + 1) * width);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i * width + j] =
        a[i] === b[j]
          ? (lcs[(i + 1) * width + j + 1] ?? 0) + 1
          : Math.max(lcs[(i + 1) * width + j] ?? 0, lcs[i * width + j + 1] ?? 0);
    }
  }

  const out: DiffSegment[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    const x = a[i] ?? "";
    const y = b[j] ?? "";
    if (x === y) {
      push(out, "same", x);
      i++;
      j++;
    } else if ((lcs[(i + 1) * width + j] ?? 0) >= (lcs[i * width + j + 1] ?? 0)) {
      push(out, "removed", x);
      i++;
    } else {
      push(out, "added", y);
      j++;
    }
  }
  while (i < n) push(out, "removed", a[i++] ?? "");
  while (j < m) push(out, "added", b[j++] ?? "");
  return out;
}

/** Segmentos visibles en cada lado de la comparación. */
export function diffSide(segments: DiffSegment[], side: "before" | "after"): DiffSegment[] {
  const hidden: DiffKind = side === "before" ? "added" : "removed";
  return segments.filter((s) => s.kind !== hidden);
}
