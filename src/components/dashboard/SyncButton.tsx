"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SyncButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleRefresh = () => {
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <Button variant="outline" onClick={handleRefresh} disabled={isPending}>
      <RefreshCw className={cn("size-4 mr-2", isPending && "animate-spin")} />
      Sincronizar
    </Button>
  );
}
