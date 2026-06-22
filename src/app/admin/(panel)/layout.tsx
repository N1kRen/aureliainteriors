import { requireAdmin } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/sidebar";
export const dynamic = "force-dynamic";
export default async function AdminLayout({children}:{children:React.ReactNode}){await requireAdmin();return <div className="admin-body"><div className="admin-shell"><AdminSidebar/><main className="admin-main">{children}</main></div></div>}
