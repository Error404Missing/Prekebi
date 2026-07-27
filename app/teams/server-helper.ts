import { createClient } from "@supabase/supabase-js"

// Initialize a privileged client for Server Component
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function getTeamsBySchedule(scheduleId: string) {
  try {
    // 1, 2, 3. Parallel fetching for maximum performance
    const [requestsRes, scheduleTeamsRes, approvedTeamsRes] = await Promise.all([
      supabaseAdmin.from("scrim_requests").select("*").eq("schedule_id", scheduleId),
      supabaseAdmin.from("teams").select("*").eq("schedule_id", scheduleId),
      supabaseAdmin.from("teams").select("*").eq("status", "approved")
    ])

    const requests = requestsRes.data
    const scheduleTeams = scheduleTeamsRes.data
    const approvedTeams = approvedTeamsRes.data

    const reqTeamIds = requests?.map(r => r.team_id) || []
    const directTeamIds = scheduleTeams?.map(t => t.id) || []
    const approvedTeamIds = approvedTeams?.map(t => t.id) || []
    const allTeamIds = Array.from(new Set([...reqTeamIds, ...directTeamIds, ...approvedTeamIds]))

    if (allTeamIds.length === 0) return []

    // 4. Fetch all teams by ID
    const { data: teams } = await supabaseAdmin.from("teams").select("*").in("id", allTeamIds)

    if (!teams || teams.length === 0) return []

    // 5. Fetch profiles for team leaders
    const leaderIds = teams.map(t => t.leader_id).filter(Boolean)
    let profilesMap = new Map()
    if (leaderIds.length > 0) {
      const { data: profiles } = await supabaseAdmin.from("profiles").select("*").in("id", leaderIds)
      profilesMap = new Map(profiles?.map(p => [p.id, p]) || [])
    }

    const reqMap = new Map(requests?.map(r => [r.team_id, r]) || [])

    // Assemble teams
    return teams.map(t => {
      const req = reqMap.get(t.id)
      return {
        ...t,
        status: req?.status || t.status || 'approved',
        slot_number: req?.slot_number || t.slot_number || 1,
        profiles: profilesMap.get(t.leader_id) || null
      }
    })
  } catch (err) {
    console.error("Error in getTeamsBySchedule:", err)
    return []
  }
}

export async function fetchActiveSchedules() {
  const { data } = await supabaseAdmin
    .from("schedules")
    .select("*")
    .eq("is_active", true)
    .order("date", { ascending: true })
  return data || []
}
