import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AdminUsersClient } from "@/components/admin-users-client"

export default async function AdminUsersPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch admin check, users list, and vip statuses in parallel for maximum speed
  const [profileRes, usersRes, vipRes] = await Promise.all([
    supabase.from("profiles").select("is_admin").eq("id", user.id).single(),
    supabase
      .from("profiles")
      .select("id, username, email, is_admin, is_banned, ban_reason, ban_until, badge, role, created_at, balance")
      .order("created_at", { ascending: false }),
    supabase
      .from("user_vip_status")
      .select("user_id, vip_until")
  ])

  if (!profileRes.data?.is_admin) {
    redirect("/")
  }

  const users = usersRes.data || []
  let vipMap: Record<string, string> = {}
  if (vipRes.data) {
    for (const v of vipRes.data) {
      if (new Date(v.vip_until) > new Date()) {
        vipMap[v.user_id] = v.vip_until
      }
    }
  }

  return <AdminUsersClient users={users} vipMap={vipMap} />
}
