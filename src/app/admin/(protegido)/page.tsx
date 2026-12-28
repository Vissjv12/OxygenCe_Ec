import { obtenerDatosDashboardEstadisticas } from "@/modules/analytics/application/analytics-service";
import { DashboardAnalyticsClient } from "@/modules/analytics/presentation/DashboardAnalyticsClient";

export const dynamic = "force-dynamic";

export default async function AdminInicioPage() {
  const datos = await obtenerDatosDashboardEstadisticas();
  return <DashboardAnalyticsClient datos={datos} />;
}
