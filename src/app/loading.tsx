export default function Loading() {
  return (
    <div className="p-4 md:p-8">
      <div className="mx-auto max-w-5xl space-y-8">
        
        <header className="flex items-center justify-between border-b pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Drift Monitor</h1>
            <p className="text-sm text-zinc-500 mt-1">Panel de control y gestión de API</p>
          </div>
          <div className="h-9 w-36 bg-zinc-200/60 rounded-lg animate-pulse" />
        </header>

        <div className="animate-pulse bg-zinc-200/60 rounded-xl h-[160px] w-full" />

        <div className="animate-pulse bg-zinc-200/60 rounded-xl h-[400px] w-full" />

      </div>
    </div>
  );
}
