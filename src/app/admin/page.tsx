import { requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminPanel from "@/components/AdminPanel";
import AdminNavigation from "@/components/AdminNavigation";
export const dynamic = "force-dynamic";
export default async function Admin() {
  const { user, admin } = await requireAdmin();
  if (!user) redirect("/login");
  if (!admin) redirect("/");
  return (
    <main className="shell">
      <h1>Admin dashboard</h1>
      <p className="muted">Create a person and schedule a daily challenge.</p>
      <AdminNavigation />
      <AdminPanel />
    </main>
  );
}
