import { createClient } from "@supabase/supabase-js"

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function getRoomInfoData(userId: string) {
  // 1. Fetch User Profile
  const { data: profile } = await supabaseAdmin
    .from("profiles")
    .select("role, is_admin")
    .eq("id", userId)
    .single()

  const isAdmin = !!(profile?.is_admin || profile?.role === 'admin')
  const isManager = !!(profile?.role === 'manager' || isAdmin)

  // 2. Fetch User's Teams
  const { data: userTeams } = await supabaseAdmin
    .from("teams")
    .select("*")
    .eq("leader_id", userId)

  const teamIds = userTeams?.map(t => t.id) || []

  // 3. Fetch Scrim Requests for these teams
  let allRequests: any[] = []
  if (teamIds.length > 0) {
    const { data } = await supabaseAdmin
      .from("scrim_requests")
      .select(`
          id,
          team_id,
          schedule_id,
          status,
          slot_number,
          preferred_maps,
          teams (id, team_name, leader_id, slot_number, status)
      `)
      .in("team_id", teamIds)
    allRequests = data || []
  }

  // 4. Robust approved requests filter (checks scrim_requests status AND teams status)
  let approvedRequests = allRequests.filter(r => {
    const s = r.status?.toLowerCase().trim()
    const teamStatus = r.teams?.status?.toLowerCase().trim()
    return s === 'approved' || s === 'verified' || teamStatus === 'approved'
  })

  // Fallback: If user's team status is approved directly, synthesize approved request
  if (userTeams && userTeams.length > 0) {
    userTeams.forEach(t => {
      if (t.status?.toLowerCase().trim() === 'approved' && t.schedule_id) {
        const alreadyIncluded = approvedRequests.some(r => r.schedule_id === t.schedule_id)
        if (!alreadyIncluded) {
          approvedRequests.push({
            id: `team-app-${t.id}`,
            team_id: t.id,
            schedule_id: t.schedule_id,
            status: 'approved',
            slot_number: t.slot_number || 1,
            teams: t
          })
        }
      }
    })
  }

  // 5. Fetch Active Schedules
  const { data: allSchedules } = await supabaseAdmin
    .from("schedules")
    .select("*")
    .eq("is_active", true)
    .order("date", { ascending: true })

  // 6. Diagnostics
  let allSiteTeams = null
  let allSiteRequests = null
  let dbAuthId = userId

  if (isAdmin) {
    allSiteTeams = (await supabaseAdmin.from("teams").select("id, team_name, leader_id").limit(10)).data
    allSiteRequests = (await supabaseAdmin.from("scrim_requests").select("*, teams(team_name)").limit(10)).data
  }

  return {
    profile,
    isAdmin,
    isManager,
    teamIds,
    allRequests: allRequests || [],
    approvedRequests,
    allSchedules: allSchedules || [],
    allSiteTeams,
    allSiteRequests,
    dbAuthId
  }
}
