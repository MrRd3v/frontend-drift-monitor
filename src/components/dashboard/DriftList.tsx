import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface DriftListProps {
  reports: any[];
}

export function DriftList({ reports }: DriftListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Últimos Análisis de Drift</CardTitle>
        <CardDescription>
          Historial de los endpoints evaluados por la Inteligencia Artificial.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!Array.isArray(reports) || reports.length === 0 ? (
          <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50">
            <p className="text-sm text-zinc-500">No hay reportes o la conexión falló.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {reports.map((report: any) => {
              let severity = "INFO";
              let summary = "Sin resumen de IA";
              let recommendedAction = "";
              
              try {
                if (report.analysis) {
                  const parsed = JSON.parse(report.analysis);
                  severity = parsed.severity || severity;
                  summary = parsed.summary || summary;
                  recommendedAction = parsed.recommendedAction || ""; 
                }
              } catch (e) {}

              const isBreaking = severity === "BREAKING";

              return (
                <div key={report.id || Math.random()} className="flex items-start sm:items-center justify-between p-5 rounded-lg border bg-white shadow-sm flex-col sm:flex-row gap-4">
                  
                  {/* LADO IZQUIERDO: Textos e Información */}
                  <div className="max-w-2xl w-full">
                    
                    {/* NUEVO: Contenedor con Método y URL real */}
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-xs font-bold text-white shadow-sm">
                        {report.endpoint?.method || "HTTP"}
                      </span>
                      <p className="font-semibold text-zinc-900 truncate text-lg">
                        {report.endpoint?.url || `ID: ${report.endpointId?.split('-')[0] || ''}...`}
                      </p>
                    </div>
                    
                    <p className="text-sm text-zinc-700 mt-3 leading-relaxed">
                      <strong className="text-zinc-900">Problema:</strong> {summary}
                    </p>

                    {/* Caja elegante para la recomendación */}
                    {recommendedAction && (
                      <div className="mt-3 rounded-md bg-zinc-100 p-3 border border-zinc-200">
                        <p className="text-sm text-zinc-700 leading-relaxed">
                          <strong className="text-zinc-900 flex items-center gap-2 mb-1">
                            💡 Recomendación de la IA:
                          </strong>
                          {recommendedAction}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* LADO DERECHO: Etiquetas y Fecha */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {isBreaking ? (
                      <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
                        Drift {severity}
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-semibold text-yellow-800">
                        Aviso: {severity}
                      </span>
                    )}
                    <span className="text-xs text-zinc-400 font-medium">
                      {report.createdAt ? new Date(report.createdAt).toLocaleDateString() : ""}
                    </span>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
