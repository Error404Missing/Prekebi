import { createServerClient } from "@/lib/supabase/server"
import { Users, Crown, Shield, Gamepad2, Calendar, ChevronLeft, Target, Zap, ShieldCheck, Activity, Users2 } from "lucide-react"
import { format } from "date-fns"
import { ka } from "date-fns/locale"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { getTeamsBySchedule, fetchActiveSchedules } from "./server-helper"
import { TeamsClient } from "./teams-client"

import { ScheduleSelector } from "@/components/teams/schedule-selector"

export const dynamic = "force-dynamic"
export const revalidate = 0

export default async function TeamsPage({
  searchParams,
}: {
  searchParams: any
}) {
  const params = await searchParams
  const scheduleId = params?.schedule
  const schedulesData = await fetchActiveSchedules()
  const selectedSchedule = schedulesData.find(s => String(s.id) === String(scheduleId))
  
  const schedules = schedulesData.map(s => ({
     id: s.id,
     title: s.title,
     date: new Date(s.date).toISOString(),
  }))

  let teams: any[] = []
  if (scheduleId) {
    teams = await getTeamsBySchedule(scheduleId)
  }

  // --- RENDERING SELECTOR ---
  if (!selectedSchedule) {
    return (
      <div className="min-h-screen pt-24 pb-32 sm:py-32 px-4 relative selection:bg-primary/30">
        <div className="container mx-auto max-w-4xl relative z-10">
          <div className="mb-10 sm:mb-16 text-center animate-reveal">
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-3xl glass border border-blue-500/30 mb-4 sm:mb-6 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
              <Users className="w-8 h-8 sm:w-10 sm:h-10 text-primary animate-pulse-glow" />
            </div>
            <h1 className="text-3xl sm:text-7xl font-black mb-4 text-white tracking-tighter italic uppercase">
              SQUAD <span className="text-gradient-cyan">LINEUP</span>
            </h1>
            <p className="text-xs text-blue-400 font-black uppercase tracking-[0.4em] italic bg-blue-500/10 px-4 py-1.5 rounded-full inline-block border border-blue-500/20">
              აირჩიეთ განრიგი გუნდების სანახავად
            </p>
          </div>

          <ScheduleSelector schedules={schedules} />
        </div>
      </div>
    )
  }

  // --- RENDERING TEAMS LIST ---
  return (
    <div className="min-h-screen pt-24 pb-32 sm:py-32 px-4 relative selection:bg-primary/30">
      <div className="container mx-auto max-w-7xl relative z-10">
        <div className="mb-10 animate-reveal">
          <Link
            href="/teams"
            className="text-slate-400 hover:text-white transition-all group inline-flex items-center gap-2 px-4 py-2 rounded-2xl glass border border-white/10"
          >
            <ChevronLeft className="w-4 h-4 text-primary group-hover:-translate-x-1 transition-transform" />
            <span className="uppercase tracking-widest text-xs font-black italic">ყველა განრიგში დაბრუნება</span>
          </Link>
        </div>

        <div className="mb-8 sm:mb-16 text-center animate-reveal">
          <h1 className="text-2xl sm:text-5xl md:text-7xl font-black mb-4 sm:mb-6 text-white tracking-tighter italic uppercase text-glow break-words">
            {selectedSchedule.title}
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-black uppercase tracking-widest text-slate-300 italic">
            <span className="px-3 py-1 rounded-full glass border border-white/10">{format(new Date(selectedSchedule.date), "PPP", { locale: ka })}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
            <span className="text-primary px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
              {new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tbilisi', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(selectedSchedule.date))}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
            <span className="text-amber-400 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
              {teams.length} UNITS LOGGED
            </span>
          </div>
        </div>

        <div key={scheduleId}>
          <TeamsClient teams={teams} />
        </div>
      </div>
    </div>
  )
}
