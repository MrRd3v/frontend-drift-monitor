"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface ApiKeyCardProps {
  apiKey: string;
}

export function ApiKeyCard({ apiKey }: ApiKeyCardProps) {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    if (apiKey) {
      await navigator.clipboard.writeText(apiKey);
      setIsCopied(true);
      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Credenciales de Acceso</CardTitle>
        <CardDescription>
          Usa esta llave en el header x-api-key para autenticar las peticiones hacia tu API de Drift Monitor.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col sm:flex-row gap-4">
        <Input readOnly value={apiKey} className="font-mono bg-zinc-100 text-zinc-600" />
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handleCopy}>
            {isCopied ? "¡Copiado!" : "Copiar"}
          </Button>
          <Button variant="destructive">Revocar</Button>
        </div>
      </CardContent>
    </Card>
  );
}
