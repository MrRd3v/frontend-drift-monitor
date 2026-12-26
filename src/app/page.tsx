import { Button } from "@/components/ui/button";
import { DriftList } from "@/components/dashboard/DriftList";
import { MetricsGrid } from "@/components/dashboard/MetricsGrid";
import { SyncButton } from "@/components/dashboard/SyncButton";

async function getDriftReports() {
  try {
    const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";
    const API_KEY = process.env.DRIFT_API_KEY || "";
    const cleanBaseUrl = API_BASE_URL.replace(/\/+$/, "");

    const res = await fetch(`${cleanBaseUrl}/api/drifts`, {
      headers: { "x-api-key": API_KEY },
      cache: "no-store",
    });

    if (!res.ok) return [];
    return await res.json();
  } catch (error) {
    return [];
  }
}

export default async function Dashboard() {
  const reports = await getDriftReports();

  return (
    <div className="p-4 md:p-8">
      <div className="mx-auto max-w-5xl space-y-8">
        
        <header className="flex items-center justify-between border-b pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Drift Monitor</h1>
            <p className="text-sm text-zinc-500 mt-1">Panel de control y gestión de API</p>
          </div>
          <div className="flex items-center gap-3">
            <SyncButton />
            <Button>Ver Documentación</Button>
          </div>
        </header>

        <MetricsGrid reports={reports} />

        <DriftList reports={reports} />

      </div>
    </div>
  );
}
