"use server"

import { createClient } from "@supabase/supabase-js"

// Initialize a privileged client that bypasses RLS
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function getScheduleTeams(scheduleId: string) {
  // 1. Fetch all requests for this schedule
  const { data: requests, count } = await supabaseAdmin
    .from("scrim_requests")
    .select("*", { count: 'exact' })
    .eq("schedule_id", scheduleId)

  // 2. Fetch all teams for this schedule
  const { data: directTeams } = await supabaseAdmin
    .from("teams")
    .select("*")
    .or(`schedule_id.eq.${scheduleId},status.eq.approved`)

  const reqTeamIds = requests?.map(r => r.team_id) || []
  const directTeamIds = directTeams?.map(t => t.id) || []
  const allTeamIds = Array.from(new Set([...reqTeamIds, ...directTeamIds]))

  if (allTeamIds.length === 0) {
    return { data: [] }
  }

  const { data: teams } = await supabaseAdmin.from("teams").select("*").in("id", allTeamIds)
  const leaderIds = teams?.map(t => t.leader_id) || []
  const { data: profilesData } = await supabaseAdmin.from("profiles").select("*").in("id", leaderIds)

  const teamsMap = new Map(teams?.map(t => [t.id, t]))
  const profilesMap = new Map(profilesData?.map(p => [p.id, p]))
  const reqMap = new Map(requests?.map(r => [r.team_id, r]))

  const assembled = (teams || [])
    .filter(t => {
      const req = reqMap.get(t.id)
      const reqStatus = req?.status?.toLowerCase().trim()
      const teamStatus = t.status?.toLowerCase().trim()
      return reqStatus === 'approved' || reqStatus === 'verified' || teamStatus === 'approved'
    })
    .map(t => {
      const req = reqMap.get(t.id)
      return {
        ...t,
        slot_number: req?.slot_number || t.slot_number || 1,
        profiles: profilesMap.get(t.leader_id) || null
      }
    })

  return { data: assembled, count: count || assembled.length }
}

export async function getSiteRequestsDump() {
    const { data, count } = await supabaseAdmin
        .from('scrim_requests')
        .select('status, schedule_id, team_id', { count: 'exact' })
        .limit(50)
    return { data, totalCount: count }
}
