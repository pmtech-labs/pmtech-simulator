/** Esqueleto neutro con las mismas dimensiones que el acceso de escuela. */
export function SchoolAccessSkeleton() {
  return (
    <div role="status" aria-label="Cargando acceso de la escuela">
      <span className="sr-only">Cargando acceso de la escuela…</span>
      <div aria-hidden="true">
        <div className="mb-6 flex h-12 items-center justify-center gap-2.5">
          <div className="h-12 w-12 animate-pulse rounded-lg bg-muted" />
          <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="h-7 w-28 animate-pulse rounded bg-muted" />
          <div className="mt-1 h-5 w-56 max-w-full animate-pulse rounded bg-muted" />

          <div className="mt-5 space-y-3">
            <div className="pb-2">
              <div className="h-4 w-28 animate-pulse rounded bg-muted" />
              <div className="mt-1 h-[38px] w-full animate-pulse rounded-lg bg-muted" />
            </div>
            <div className="pb-2">
              <div className="h-4 w-20 animate-pulse rounded bg-muted" />
              <div className="mt-1 h-[38px] w-full animate-pulse rounded-lg bg-muted" />
            </div>
            <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
          </div>

          <div className="mt-4 border-t border-border pt-4">
            <div className="h-5 w-40 animate-pulse rounded bg-muted" />
          </div>
        </div>

        <div className="mt-5 flex justify-center">
          <div className="h-[18px] w-48 animate-pulse rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}
