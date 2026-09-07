"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Webhook, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Overview", icon: Activity },
    { href: "/endpoints", label: "Endpoints", icon: Webhook },
    { href: "/settings", label: "Ajustes", icon: Settings },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-zinc-950 text-zinc-400 border-r border-zinc-800 shrink-0">
      <div className="p-6 border-b border-zinc-800/80">
        <h2 className="text-xl font-bold tracking-tight text-white">Drift Monitor</h2>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900/50"
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
