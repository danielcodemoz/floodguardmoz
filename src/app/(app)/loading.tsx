/** Server-rendered — shows instantly on route change without waiting for client JS. */
export default function AppLoading() {
  return (
    <div className="flex min-h-[40vh] flex-col gap-4 py-8" aria-busy aria-live="polite">
      <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-36 animate-pulse rounded-lg bg-muted/80" />
        <div className="h-36 animate-pulse rounded-lg bg-muted/80" />
      </div>
      <div className="h-64 animate-pulse rounded-lg bg-muted/60" />
    </div>
  );
}
