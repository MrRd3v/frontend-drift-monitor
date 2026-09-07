import { EndpointTable } from "@/components/endpoints/EndpointTable";

export default function EndpointsPage() {
  return (
    <div className="p-4 md:p-8">
      <div className="mx-auto max-w-5xl space-y-8">
        
        <header className="border-b pb-6">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Registro de Endpoints</h1>
          <p className="text-sm text-zinc-500 mt-1">Gestiona las URLs monitoreadas</p>
        </header>

        <EndpointTable />

      </div>
    </div>
  );
}
