import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Zap,
  ChevronLeft,
  Clock,
  CheckCircle,
  XCircle,
  Gamepad2,
  Users,
  Calendar,
  ArrowRight,
  Shield,
  Sparkles,
  Flame
} from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { ka } from "date-fns/locale"
import { AdminRequestActions } from "@/components/admin-request-actions"

export default async function AdminRequestsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single()

  if (!profile?.is_admin) {
    redirect("/")
  }

  const { data: requests } = await supabase
    .from("scrim_requests")
    .select(`
      *,
      teams (id, team_name, team_tag, leader_id, logo_url),
      schedules (id, title, date)
    `)
    .order("created_at", { ascending: false })

  const leaderIds = [...new Set(requests?.map((r) => r.teams?.leader_id).filter(Boolean) || [])]
  let leaderMap: Record<string, string> = {}
  let leaderVipMap: Record<string, boolean> = {}
  if (leaderIds.length > 0) {
    const { data: profilesData } = await supabase
      .from("profiles")
      .select("id, username")
      .in("id", leaderIds)
    
    const { data: vipStatusesData } = await supabase
      .from("user_vip_status")
      .select("user_id, vip_until")
      .in("user_id", leaderIds)

    if (profilesData) {
      for (const p of profilesData) {
        leaderMap[p.id] = p.username || "უცნობი"
      }
    }

    if (vipStatusesData) {
      for (const v of (vipStatusesData as any[])) {
        if (new Date(v.vip_until) > new Date()) {
          leaderVipMap[v.user_id] = true
        }
      }
    }
  }

  const pendingCount = requests?.filter((r) => r.status === "pending").length || 0
  const approvedCount = requests?.filter((r) => r.status === "approved").length || 0
  const rejectedCount = requests?.filter((r) => r.status === "rejected").length || 0

  return (
    <div className="min-h-screen py-28 sm:py-32 px-4 relative overflow-hidden selection:bg-emerald-500/30">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(16,185,129,0.08),transparent_70%)] pointer-events-none -z-10" />

      <div className="container mx-auto max-w-7xl relative z-10">
        <Link 
          href="/admin" 
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-all mb-10 px-4 py-2 rounded-2xl glass border border-white/10"
        >
          <ChevronLeft className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-black uppercase tracking-widest italic">ადმინ პანელი</span>
        </Link>

        {/* Header */}
        <div className="mb-14 animate-reveal">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-3xl glass border border-emerald-500/40 flex items-center justify-center relative group shadow-[0_0_30px_rgba(16,185,129,0.25)]">
              <Gamepad2 className="w-10 h-10 text-emerald-400 transition-transform group-hover:scale-110 duration-500" />
              <div className="absolute inset-0 rounded-3xl bg-emerald-500/20 blur-xl -z-10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div>
              <h1 className="text-4xl sm:text-6xl font-black text-white italic tracking-tighter uppercase leading-none">
                GAME <span className="text-emerald-400">REQUESTS</span>
              </h1>
              <p className="text-slate-400 font-light tracking-wider text-sm sm:text-base mt-2 italic">
                თამაშის მოთხოვნებისა და სლოტების დადასტურება 🎮
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 animate-reveal" style={{ animationDelay: '0.1s' }}>
          {[
            { label: "მოლოდინში", count: pendingCount, color: "text-amber-400", bg: "bg-amber-500/15", border: "border-amber-500/30", icon: Clock },
            { label: "დადასტურებული", count: approvedCount, color: "text-emerald-400", bg: "bg-emerald-500/15", border: "border-emerald-500/30", icon: CheckCircle },
            { label: "უარყოფილი", count: rejectedCount, color: "text-rose-400", bg: "bg-rose-500/15", border: "border-rose-500/30", icon: XCircle }
          ].map((stat, i) => (
             <div key={i} className={`p-6 sm:p-8 rounded-3xl glass border ${stat.border} group hover:-translate-y-1 transition-all duration-300 shadow-xl`}>
                <div className="flex items-center justify-between mb-4">
                   <div className={`w-12 h-12 rounded-2xl ${stat.bg} flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform`}>
                      <stat.icon className={`w-6 h-6 ${stat.color}`} />
                   </div>
                   <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">REQUESTS</span>
                </div>
                <div className="text-4xl sm:text-5xl font-black text-white italic tracking-tighter mb-1">{stat.count}</div>
                <div className="text-xs font-black text-slate-400 uppercase tracking-wider italic">{stat.label}</div>
             </div>
          ))}
        </div>

        {/* Requests List */}
        <div className="space-y-6 animate-reveal" style={{ animationDelay: '0.2s' }}>
          {requests && requests.length > 0 ? (
            requests.map((req) => {
              const isVipLeader = req.teams?.leader_id ? leaderVipMap[req.teams.leader_id] : false
              const isVipRequest = req.has_vip || isVipLeader

              const themeColor =
                req.status === "approved"
                  ? "emerald"
                  : req.status === "rejected"
                    ? "rose"
                    : "amber"

                return (
                  <div key={req.id} className={`glass-card p-6 sm:p-8 border transition-all duration-300 hover:border-emerald-500/40 ${
                     isVipRequest 
                      ? 'border-amber-500/40 bg-amber-500/[0.05] shadow-[0_0_40px_rgba(245,158,11,0.2)]' 
                      : 'border-white/10'
                  }`}>
                     <div className="flex flex-col lg:flex-row lg:items-center gap-8">
                       <div className="flex-1 min-w-0">
                         <div className="flex flex-wrap items-center gap-4 mb-5">
                           <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                                 {req.teams?.logo_url ? (
                                    <img src={req.teams.logo_url} alt={req.teams.team_name} className="w-full h-full object-cover" />
                                 ) : (
                                    <Shield className="w-6 h-6 text-emerald-400" />
                                 )}
                              </div>
                              <div>
                                 <div className="flex items-center gap-2">
                                    <h3 className="text-2xl font-black text-white italic uppercase tracking-tight leading-none">{req.teams?.team_name || "უცნობი გუნდი"}</h3>
                                    <span className="text-lg font-black text-amber-400 italic tracking-wider">[{req.teams?.team_tag}]</span>
                                 </div>
                                  <div className="text-xs font-black text-slate-400 uppercase tracking-wider mt-1 italic flex flex-col gap-1">
                                    <div className="flex items-center gap-2">
                                       <Users className="w-3.5 h-3.5 text-emerald-400" />
                                       ლიდერი: <span className="text-white">{req.teams?.leader_id ? leaderMap[req.teams.leader_id] || "უცნობი" : "უცნობი"}</span>
                                       {isVipLeader && (
                                          <Badge variant="gold" className="ml-1 px-2 py-0.5 text-[9px] font-black border-amber-500/30">
                                            MANAGER VIP
                                          </Badge>
                                        )}
                                    </div>
                                  </div>
                              </div>
                           </div>

                           <div className="flex items-center gap-2">
                              {isVipRequest && (
                                <Badge variant="gold" className="px-3 py-1 font-black text-[9px] tracking-widest italic bg-amber-500/20 border-amber-500/40">
                                  <Zap className="w-3 h-3 mr-1 text-amber-300" />
                                  VIP PRIORITY
                                </Badge>
                              )}
                              <Badge className={`px-3.5 py-1 uppercase italic font-black text-[9px] tracking-widest border ${
                                req.status === 'approved' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                                req.status === 'pending' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                                'bg-rose-500/20 text-rose-300 border-rose-500/40'
                              }`}>
                                {req.status === "approved" ? "VERIFIED" : req.status === "rejected" ? "DENIED" : "AWAITING"}
                              </Badge>
                           </div>
                         </div>
                         
                          <div className="grid md:grid-cols-3 gap-4">
                            <div className="glass p-4 rounded-2xl border border-white/10 flex items-center gap-3">
                               <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center">
                                  <Calendar className="w-5 h-5 text-blue-400" />
                               </div>
                               <div>
                                  <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">მატჩი</div>
                                  <div className="text-sm font-black text-white italic tracking-tight">{req.schedules?.title || "უცნობი"}</div>
                               </div>
                            </div>
                            <div className="glass p-4 rounded-2xl border border-white/10 flex items-center gap-3">
                               <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center">
                                  <Clock className="w-5 h-5 text-purple-400" />
                               </div>
                               <div>
                                  <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">თარიღი</div>
                                  <div className="text-sm font-black text-white italic tracking-tight">
                                     {req.schedules?.date ? format(new Date(req.schedules.date), "PPP", { locale: ka }) : "N/A"}
                                  </div>
                               </div>
                            </div>
                            <div className="glass p-4 rounded-2xl border border-amber-500/20 flex items-center gap-3">
                               <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-400">
                                  <Gamepad2 className="w-5 h-5" />
                               </div>
                               <div>
                                  <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">რუკები / სლოტი</div>
                                  <div className="text-sm font-black text-white italic tracking-tight uppercase">
                                     {req.preferred_maps || 0} MAPS {req.slot_number ? `| SLOT #${req.slot_number}` : ""}
                                  </div>
                                </div>
                            </div>
                          </div>

                         <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest italic">
                            INTEL LOGGED: {format(new Date(req.created_at), "PPP p", { locale: ka })}
                         </div>
                       </div>

                       {req.status === "pending" && (
                         <div className="flex-shrink-0 lg:pl-8 lg:border-l lg:border-white/10">
                            <AdminRequestActions requestId={req.id} teamId={req.teams?.id || ""} />
                         </div>
                       )}
                     </div>
                  </div>
                )
            })
          ) : (
             <div className="glass-card p-16 text-center border-dashed border-white/10">
                <Gamepad2 className="w-16 h-16 text-slate-500 mx-auto mb-4 opacity-40" />
                <p className="text-slate-400 font-black text-xs tracking-widest uppercase italic">მოთხოვნები არ მოიძებნა</p>
             </div>
          )}
        </div>
      </div>
    </div>
  )
}
