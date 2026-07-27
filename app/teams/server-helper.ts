import { createClient } from "@supabase/supabase-js"

// Initialize a privileged client for Server Component
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function getTeamsBySchedule(scheduleId: string) {
  // 1. Fetch Requests for this schedule
  const { data: requests } = await supabaseAdmin
    .from("scrim_requests")
    .select("*")
    .eq("schedule_id", scheduleId)

  // 2. Fetch Teams linked to this schedule OR with status approved
  const { data: teamsForSchedule } = await supabaseAdmin
    .from("teams")
    .select("*")
    .or(`schedule_id.eq.${scheduleId},status.eq.approved`)

  const reqTeamIds = requests?.map(r => r.team_id) || []
  const directTeamIds = teamsForSchedule?.map(t => t.id) || []
  const allTeamIds = Array.from(new Set([...reqTeamIds, ...directTeamIds]))

  if (allTeamIds.length === 0) return []

  // 3. Fetch all teams by ID
  const { data: teams } = await supabaseAdmin.from("teams").select("*").in("id", allTeamIds)

  // 4. Fetch profiles for leaders
  const leaderIds = teams?.map(t => t.leader_id) || []
  const { data: profiles } = await supabaseAdmin.from("profiles").select("*").in("id", leaderIds)

  const profilesMap = new Map(profiles?.map(p => [p.id, p]))
  const reqMap = new Map(requests?.map(r => [r.team_id, r]))

  // Assemble teams
  return (teams || []).map(t => {
    const req = reqMap.get(t.id)
    const requestStatus = req?.status || t.status || 'approved'
    return {
      ...t,
      status: requestStatus,
      slot_number: req?.slot_number || t.slot_number || 1,
      profiles: profilesMap.get(t.leader_id) || null
    }
  })
}

export async function fetchActiveSchedules() {
  const { data } = await supabaseAdmin
    .from("schedules")
    .select("*")
    .eq("is_active", true)
    .order("date", { ascending: true })
  return data || []
}
