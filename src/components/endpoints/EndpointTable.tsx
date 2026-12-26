import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";

async function getEndpoints() {
  try {
    const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";
    const API_KEY = process.env.DRIFT_API_KEY || "";
    const cleanBaseUrl = API_BASE_URL.replace(/\/+$/, "");

    const res = await fetch(`${cleanBaseUrl}/api/endpoints`, {
      headers: { "x-api-key": API_KEY },
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error("Failed to fetch endpoints");
    }

    return await res.json();
  } catch (error) {
    // Mock data fallback as requested
    return [
      {
        id: "1",
        method: "GET",
        url: "/api/users",
        createdAt: new Date().toISOString(),
      },
      {
        id: "2",
        method: "POST",
        url: "/api/checkout",
        createdAt: new Date().toISOString(),
      },
      {
        id: "3",
        method: "PUT",
        url: "/api/settings",
        createdAt: new Date().toISOString(),
      },
    ];
  }
}

export async function EndpointTable() {
  const endpoints = await getEndpoints();

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px] pl-6">Método</TableHead>
              <TableHead>URL del Endpoint</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="pr-6 text-right">Fecha de Adición</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!Array.isArray(endpoints) || endpoints.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center text-zinc-500">
                  No hay endpoints registrados.
                </TableCell>
              </TableRow>
            ) : (
              endpoints.map((endpoint: any) => (
                <TableRow key={endpoint.id || Math.random()}>
                  <TableCell className="pl-6 font-medium">
                    <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-xs font-bold text-white shadow-sm">
                      {endpoint.method || "GET"}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-zinc-800">
                    {endpoint.url || "/api/unknown"}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      Activo
                    </span>
                  </TableCell>
                  <TableCell className="pr-6 text-right text-zinc-500 font-medium text-xs">
                    {endpoint.createdAt
                      ? new Date(endpoint.createdAt).toLocaleDateString()
                      : ""}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
