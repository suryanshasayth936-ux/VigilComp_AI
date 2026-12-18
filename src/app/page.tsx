import { DashboardClient } from "@/components/DashboardClient";
import { getWorkspaceSnapshot } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const snapshot = await getWorkspaceSnapshot();
  return <DashboardClient initialSnapshot={snapshot} />;
}
