import { useCallback, useRef, useState } from "react";

import { chunkItems, type ImportItem } from "@/lib/schoolImport";
import {
  postSchoolImportBatch,
  schoolErrorMessage,
  type ImportSkip,
  type ImportWarning,
} from "@/services/schoolService";

export interface ImportRunState {
  status: "idle" | "running" | "error" | "done";
  totalBatches: number;
  doneBatches: number;
  importId: string | null;
  received: number;
  inserted: number;
  skipped: ImportSkip[];
  warnings: ImportWarning[];
  remaining: number | null;
  error: string | null;
}

const IDLE: ImportRunState = {
  status: "idle",
  totalBatches: 0,
  doneBatches: 0,
  importId: null,
  received: 0,
  inserted: 0,
  skipped: [],
  warnings: [],
  remaining: null,
  error: null,
};

/**
 * Envía el banco en lotes secuenciales reutilizando el `import_id` del primero.
 * Si un lote falla, `retry` lo repite sin reenviar los anteriores.
 */
export function useImportRun(orgId: string) {
  const [state, setState] = useState<ImportRunState>(IDLE);
  const job = useRef<{ filename: string; batches: ImportItem[][]; next: number; importId: string | null } | null>(null);
  const running = useRef(false);

  /** Devuelve el `import_id` si termina todos los lotes. */
  const resume = useCallback(async (): Promise<string | null> => {
    const current = job.current;
    if (!current || running.current) return null;
    running.current = true;
    setState((s) => ({ ...s, status: "running", error: null }));
    try {
      while (current.next < current.batches.length) {
        const items = current.batches[current.next] ?? [];
        const result = await postSchoolImportBatch(orgId, {
          importId: current.importId,
          filename: current.filename,
          items,
        });
        current.importId = result.import_id ?? current.importId;
        current.next += 1;
        setState((s) => ({
          ...s,
          doneBatches: current.next,
          importId: current.importId,
          received: s.received + result.received,
          inserted: s.inserted + result.inserted,
          skipped: [...s.skipped, ...result.skipped],
          warnings: [...s.warnings, ...result.warnings],
          remaining: result.import_remaining ?? s.remaining,
        }));
      }
      setState((s) => ({ ...s, status: "done" }));
      return current.importId;
    } catch (error) {
      setState((s) => ({ ...s, status: "error", error: schoolErrorMessage(error) }));
      return null;
    } finally {
      running.current = false;
    }
  }, [orgId]);

  const start = useCallback(
    (filename: string, items: ImportItem[], batchSize: number) => {
      if (running.current) return Promise.resolve(null);
      const batches = chunkItems(items, batchSize);
      job.current = { filename, batches, next: 0, importId: null };
      setState({ ...IDLE, totalBatches: batches.length });
      return resume();
    },
    [resume],
  );

  const reset = useCallback(() => {
    if (running.current) return;
    job.current = null;
    setState(IDLE);
  }, []);

  return { state, start, retry: resume, reset };
}
