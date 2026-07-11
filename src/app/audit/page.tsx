import { Nav } from "@/components/Nav";
import { AuditView } from "@/components/AuditView";

export default function AuditPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav active="audit" />
      <AuditView />
    </div>
  );
}
