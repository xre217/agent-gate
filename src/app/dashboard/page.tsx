import { Nav } from "@/components/Nav";
import { Dashboard } from "@/components/Dashboard";

export default function DashboardPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav active="dashboard" />
      <Dashboard />
    </div>
  );
}
