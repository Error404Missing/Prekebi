import { createClient } from "@/lib/supabase/server"
import { Calendar, MapPin, Users, Zap, Shield, Sparkles, Flame, Clock } from "lucide-react"
import { format } from "date-fns"
import { ka } from "date-fns/locale"
import { ScheduleClient } from "@/components/schedule-client"
import { Badge } from "@/components/ui/badge"

export default async function SchedulePage() {
  const supabase = await createClient()

  // Start fetching user and schedules in parallel
  const [userRes, schedulesRes] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("schedules").select("*").eq("is_active", true).order("date", { ascending: true })
  ])

  const user = userRes.data.user
  const schedules = schedulesRes.data

  let userTeam = null
  let allUserTeams: any[] = []
  let userVipStatus = null
  let userTeamBySchedule: Record<string, any[]> = {}

  if (user) {
    const [teamRes, vipRes] = await Promise.all([
      supabase
        .from("teams")
        .select("*")
        .eq("leader_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .single(),
      supabase
        .from("user_vip_status")
        .select("vip_until")
        .eq("user_id", user.id)
        .single()
    ])

    userTeam = teamRes.data
    const vipStatus = vipRes.data

    if (vipStatus && new Date(vipStatus.vip_until) > new Date()) {
      userVipStatus = vipStatus
    }

    const { data: teamsData } = await supabase
      .from("teams")
      .select("*")
      .eq("leader_id", user.id)
    
    allUserTeams = teamsData || []

    if (allUserTeams && allUserTeams.length > 0) {
      const teamIds = allUserTeams.map(t => t.id)
      const { data: requests } = await supabase
        .from("scrim_requests")
        .select("schedule_id, team_id, status, teams(*)")
        .in("team_id", teamIds)

      requests?.forEach((r: any) => {
        if (!userTeamBySchedule[r.schedule_id]) {
          userTeamBySchedule[r.schedule_id] = []
        }
        userTeamBySchedule[r.schedule_id].push({
          team: r.teams,
          status: r.status?.toLowerCase().trim()
        })
      })
      
      userTeam = allUserTeams[0]
    }
  }

  return (
    <div className="min-h-screen pt-24 pb-32 sm:pt-32 sm:pb-24 px-3.5 sm:px-4 selection:bg-primary/30">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 sm:mb-16 text-center animate-reveal">
          <div className="inline-flex items-center justify-center w-16 sm:w-20 h-16 sm:h-20 rounded-3xl ios-glass border border-blue-500/30 mb-4 sm:mb-6 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
            <Calendar className="w-8 sm:w-10 h-8 sm:h-10 text-primary animate-pulse-glow" />
          </div>
          <h1 className="text-3xl sm:text-7xl font-black mb-3 sm:mb-4 text-white tracking-tighter italic uppercase">
            მატჩების <span className="text-gradient-cyan">განრიგი</span>
          </h1>
          <p className="text-sm sm:text-xl text-slate-400 font-light max-w-2xl mx-auto italic px-2">
            დაგეგმილი scrim მატჩები, ტურნირები და ოთახების სლოტები 🏆
          </p>
        </div>

        {/* Schedule List */}
        <div className="grid gap-4 sm:gap-8">
          {schedules && schedules.length > 0 ? (
            schedules.map((schedule, i) => (
              <div
                key={schedule.id}
                className="ios-glass-card border border-white/15 animate-reveal hover:border-primary/40 transition-all duration-500"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="p-4 sm:p-10">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-8">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3 mb-4">
                        <h2 className="text-2xl sm:text-3xl font-black text-white italic tracking-tight uppercase">{schedule.title}</h2>
                        {userVipStatus && (
                          <Badge variant="gold" className="px-3 py-1 text-[10px] font-black uppercase tracking-widest italic flex items-center gap-1">
                            <Zap className="w-3 h-3 text-amber-300" /> VIP ACCESS
                          </Badge>
                        )}
                        <Badge className="bg-blue-500/20 text-blue-400 border border-blue-500/30 px-3 py-1 text-[10px] font-black uppercase tracking-widest italic">
                          <Flame className="w-3.5 h-3.5 mr-1 text-blue-400" /> {(schedule as any).maps_count || 4} MAPS
                        </Badge>
                      </div>
                      <p className="text-slate-300 font-light text-base leading-relaxed max-w-xl">
                        {schedule.description || "ოფიციალური Scrim მატჩები. დარეგისტრირდი შენს გუნდთან ერთად!"}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start lg:items-center gap-4 sm:gap-6 lg:gap-10 p-4 sm:p-5 rounded-2xl glass-darker border border-white/10 w-full lg:w-auto">
                      <div className="space-y-3">
                        <div className="flex items-center text-slate-200 group">
                          <div className="w-8 h-8 rounded-xl glass border border-white/10 flex items-center justify-center mr-3 group-hover:border-primary/50 transition-colors">
                            <Calendar className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">თარიღი</div>
                            <div className="text-sm font-black italic">{format(new Date(schedule.date), "PPP", { locale: ka })}</div>
                          </div>
                        </div>

                        <div className="flex items-center text-slate-200 group">
                          <div className="w-8 h-8 rounded-xl glass border border-white/10 flex items-center justify-center mr-3 group-hover:border-primary/50 transition-colors">
                            <Clock className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">დრო</div>
                            <div className="text-sm font-black italic">
                              {new Intl.DateTimeFormat('ka-GE', { 
                                timeZone: 'Asia/Tbilisi', 
                                hour: '2-digit', 
                                minute: '2-digit', 
                                hour12: false 
                              }).format(new Date(schedule.date))}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="h-px sm:h-12 w-full sm:w-px bg-white/10" />

                      <div className="space-y-3">
                        {schedule.map_name && (
                          <div className="flex items-center text-slate-200 group">
                            <div className="w-8 h-8 rounded-xl glass border border-white/10 flex items-center justify-center mr-3 group-hover:border-primary/50 transition-colors">
                              <MapPin className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                              <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">რუკა</div>
                              <div className="text-sm font-black italic">{schedule.map_name}</div>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center text-slate-200 group">
                          <div className="w-8 h-8 rounded-xl glass border border-white/10 flex items-center justify-center mr-3 group-hover:border-primary/50 transition-colors">
                            <Users className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">კვოტა</div>
                            <div className="text-sm font-black italic">MAX {schedule.max_teams} გუნდი</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-3">
                        {[...Array(4)].map((_, i) => (
                          <div key={i} className="w-9 h-9 rounded-full border-2 border-background glass bg-gradient-to-br from-white/20 to-transparent flex items-center justify-center text-[10px] font-black">
                            <Users className="w-3.5 h-3.5 text-blue-400" />
                          </div>
                        ))}
                      </div>
                      <span className="text-xs font-black text-slate-400 italic uppercase tracking-wider ml-2">
                        სლოტები ივსება
                      </span>
                    </div>

                    <ScheduleClient
                      scheduleId={schedule.id}
                      scheduleTitle={schedule.title}
                      allUserTeams={allUserTeams || []}
                      scheduleRequests={userTeamBySchedule[schedule.id] || []}
                      user={user}
                      registrationStatus={schedule.registration_status}
                      logoRequired={schedule.logo_required}
                      isUserVip={!!userVipStatus}
                      mapsCount={(schedule as any).maps_count || 4}
                    />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="glass-card p-16 text-center border-dashed border-white/10 opacity-70">
              <Calendar className="w-14 h-14 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-300 font-black tracking-widest italic uppercase">ამჟამად დაგეგმილი მატჩები არ არის</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
