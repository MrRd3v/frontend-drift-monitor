import { ApiKeyCard } from "@/components/dashboard/ApiKeyCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  const displayKey = process.env.DRIFT_API_KEY || "";

  return (
    <div className="p-4 md:p-8">
      <div className="mx-auto max-w-5xl space-y-8">
        
        <header className="border-b pb-6">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Ajustes de Proyecto</h1>
          <p className="text-sm text-zinc-500 mt-1">Gestiona la seguridad y preferencias de tu entorno</p>
        </header>

        <ApiKeyCard apiKey={displayKey} />

        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="text-red-600">Zona de Peligro</CardTitle>
            <CardDescription>
              Acciones irreversibles relacionadas con tu proyecto y datos de monitoreo.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-sm text-zinc-600">
              Una vez que elimines el proyecto, no habrá vuelta atrás. Por favor, ten cuidado.
            </p>
            <Button variant="destructive">Eliminar Proyecto</Button>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
