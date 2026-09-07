import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, AlertOctagon, CheckCircle } from "lucide-react";

interface MetricsGridProps {
  reports: any[];
}

export function MetricsGrid({ reports }: MetricsGridProps) {
  const totalReports = Array.isArray(reports) ? reports.length : 0;

  const criticalDrifts = Array.isArray(reports)
    ? reports.filter((report) => {
        try {
          if (report.analysis) {
            const parsed = JSON.parse(report.analysis);
            return parsed.severity === "BREAKING";
          }
        } catch (e) {}
        return false;
      }).length
    : 0;

  const safeEndpoints = Math.max(0, totalReports - criticalDrifts);

  const metrics = [
    {
      title: "Total Análisis",
      value: totalReports,
      icon: Activity,
      iconColor: "text-blue-500",
    },
    {
      title: "Drifts Críticos",
      value: criticalDrifts,
      icon: AlertOctagon,
      iconColor: "text-red-500",
    },
    {
      title: "Endpoints Seguros",
      value: safeEndpoints,
      icon: CheckCircle,
      iconColor: "text-emerald-500",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        return (
          <Card key={metric.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-zinc-500">
                {metric.title}
              </CardTitle>
              <Icon className={`size-5 ${metric.iconColor}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-zinc-900">{metric.value}</div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
