"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundary({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[400px] flex flex-col items-center justify-center p-6 text-center">
      <div className="rounded-full bg-red-100 p-4 mb-4 text-red-600">
        <AlertTriangle className="size-8" />
      </div>
      <h2 className="text-2xl font-bold tracking-tight text-zinc-900 mb-2">
        Fallo de conexión
      </h2>
      <p className="text-sm text-zinc-500 max-w-md mb-6 leading-relaxed">
        No pudimos conectar con el servidor de análisis. Puede que el backend esté reiniciándose.
      </p>
      <Button onClick={() => reset()}>
        Reintentar conexión
      </Button>
    </div>
  );
}
