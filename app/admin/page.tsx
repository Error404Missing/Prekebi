import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Users, Calendar, Trophy, Ban, Gamepad2, 
  UserCog, Shield, Zap, Target, Activity,
  ChevronRight, LayoutDashboard, Settings, Layers,
  CheckCircle2, MessageSquare, Terminal,
  PlusCircle, BookOpen, Flame, Sparkles
} from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export const dynamic = "force-dynamic"

export default async function AdminPage() {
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

  // Fetch counts in parallel for maximum speed
  const [
    { count: pendingTeams },
    { count: approvedTeams },
    { count: blockedTeams },
    { count: totalSchedules },
    { count: totalUsers }
  ] = await Promise.all([
    supabase.from("teams").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("teams").select("*", { count: "exact", head: true }).eq("status", "approved"),
    supabase.from("teams").select("*", { count: "exact", head: true }).eq("status", "blocked"),
    supabase.from("schedules").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true })
  ])

  const stats = [
    { label: "განხილვაშია", value: pendingTeams ?? 0, color: "text-amber-400", bg: "bg-amber-500/15", border: "border-amber-500/30", icon: Activity },
    { label: "აქტიური გუნდები", value: approvedTeams ?? 0, color: "text-emerald-400", bg: "bg-emerald-500/15", border: "border-emerald-500/30", icon: CheckCircle2 },
    { label: "დაბლოკილი", value: blockedTeams ?? 0, color: "text-rose-400", bg: "bg-rose-500/15", border: "border-rose-500/30", icon: Ban },
    { label: "მატჩები / განრიგი", value: totalSchedules ?? 0, color: "text-sky-400", bg: "bg-sky-500/15", border: "border-sky-500/30", icon: Calendar },
  ]

  const adminLinks = [
    { 
      href: "/admin/teams", 
      label: "გუნდების მართვა", 
      desc: "დადასტურება, უარყოფა, სლოტის მინიჭება და VIP სტატუსები", 
      icon: Users, 
      color: "text-blue-400",
      borderColor: "hover:border-blue-500/50",
      badgeBg: "bg-blue-500/15 border-blue-500/30 text-blue-400",
      stat: (pendingTeams ?? 0) + " PENDING"
    },
    { 
      href: "/admin/schedule", 
      label: "განრიგის მართვა", 
      desc: "ახალი მატჩების დამატება, ოთახის პაროლები და რედაქტირება", 
      icon: Calendar, 
      color: "text-amber-400",
      borderColor: "hover:border-amber-500/50",
      badgeBg: "bg-amber-500/15 border-amber-500/30 text-amber-400",
    },
    { 
      href: "/admin/results", 
      label: "შედეგების მართვა", 
      desc: "მატჩების შედეგების შეყვანა და სკრინშოტების ატვირთვა", 
      icon: Trophy, 
      color: "text-purple-400",
      borderColor: "hover:border-purple-500/50",
      badgeBg: "bg-purple-500/15 border-purple-500/30 text-purple-400",
    },
    { 
      href: "/admin/leaderboard", 
      label: "Leaderboard მართვა", 
      desc: "საუკეთესო კლანების და მოთამაშეების რეიტინგების დამატება", 
      icon: Trophy, 
      color: "text-emerald-400",
      borderColor: "hover:border-emerald-500/50",
      badgeBg: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
    },
    { 
      href: "/admin/users", 
      label: "მომხმარებლები", 
      desc: "როლების მართვა, ბლოკირება, VIP ადმინისტრირება და ბალანსი", 
      icon: UserCog, 
      color: "text-amber-400",
      borderColor: "hover:border-amber-500/50",
      badgeBg: "bg-amber-500/15 border-amber-500/30 text-amber-400",
      stat: (totalUsers ?? 0) + " USERS"
    },
    { 
      href: "/admin/rules", 
      label: "წესების მართვა", 
      desc: "PUBG Arena-ს წესების და პირობების რედაქტირება", 
      icon: Shield, 
      color: "text-rose-400",
      borderColor: "hover:border-rose-500/50",
      badgeBg: "bg-rose-500/15 border-rose-500/30 text-rose-400",
    },
    { 
      href: "/admin/support", 
      label: "მხარდაჭერის ცენტრი", 
      desc: "მომხმარებლებთან პირდაპირი ჩატი და დახმარება", 
      icon: MessageSquare, 
      color: "text-cyan-400",
      borderColor: "hover:border-cyan-500/50",
      badgeBg: "bg-cyan-500/15 border-cyan-500/30 text-cyan-400",
    },
    { 
      href: "/admin/logs", 
      label: "სისტემური ლოგები", 
      desc: "ნახეთ ყველა მომხმარებლისა და ადმინის მოქმედების ისტორია", 
      icon: Terminal, 
      color: "text-slate-300",
      borderColor: "hover:border-slate-400/50",
      badgeBg: "bg-slate-500/15 border-slate-500/30 text-slate-300",
    },
    { 
      href: "/admin/news", 
      label: "სიახლეების მართვა", 
      desc: "სიახლეების, ტურნირების და განახლებების დამატება", 
      icon: BookOpen, 
      color: "text-emerald-400",
      borderColor: "hover:border-emerald-500/50",
      badgeBg: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
    },
  ]

  return (
    <div className="min-h-screen py-28 sm:py-32 px-4 relative overflow-hidden selection:bg-amber-500/30">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_100%_0%,rgba(245,158,11,0.08),transparent_70%)] pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-0 w-full h-full bg-[radial-gradient(circle_at_0%_100%,rgba(59,130,246,0.08),transparent_70%)] pointer-events-none -z-10" />

      <div className="container mx-auto max-w-7xl relative z-10">
        {/* Header Banner */}
        <div className="mb-14 animate-reveal">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-6">
            <div className="w-20 h-20 rounded-3xl glass border border-amber-500/40 flex items-center justify-center relative group shadow-[0_0_30px_rgba(245,158,11,0.25)]">
              <Shield className="w-10 h-10 text-amber-400 transition-transform group-hover:rotate-12 duration-500" />
              <div className="absolute inset-0 rounded-3xl bg-amber-500/20 blur-xl -z-10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                 <h1 className="text-4xl sm:text-6xl font-black text-white italic tracking-tighter uppercase leading-none">
                   COMMAND <span className="text-gradient-gold">CENTER</span>
                 </h1>
                 <Badge variant="gold" className="px-3.5 py-1 text-[10px] font-black uppercase tracking-widest italic flex items-center gap-1">
                   <Sparkles className="w-3 h-3 text-amber-300" /> ADMIN_LV3
                 </Badge>
              </div>
              <p className="text-slate-400 font-light tracking-wider text-sm sm:text-base italic">
                სრული ადმინისტრაციული კონტროლი PUBG Arena-ს სისტემაზე 🛠️
              </p>
            </div>
          </div>
        </div>

        {/* Telemetry Status Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mb-12 animate-reveal" style={{ animationDelay: '0.1s' }}>
          {stats.map((stat, i) => (
            <div key={i} className={`p-6 rounded-3xl glass border ${stat.border} group hover:-translate-y-1 transition-all duration-300 shadow-xl`}>
               <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-2xl ${stat.bg} flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform`}>
                     <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">TELEMETRY</span>
               </div>
               <div className="text-3xl sm:text-5xl font-black text-white italic tracking-tighter mb-1 group-hover:scale-105 transition-transform">{stat.value}</div>
               <div className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-wider italic">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Control Panels Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 animate-reveal" style={{ animationDelay: '0.2s' }}>
          {adminLinks.map((link, i) => (
            <Link key={i} href={link.href} className="group">
              <div className={`h-full glass-card p-6 sm:p-8 transition-all duration-500 border border-white/10 ${link.borderColor} group-hover:-translate-y-2`}>
                <div className="space-y-5 flex flex-col h-full">
                  <div className="flex items-center justify-between">
                     <div className={`p-4 rounded-2xl bg-white/5 border border-white/10 group-hover:scale-110 transition-transform`}>
                        <link.icon className={`w-7 h-7 ${link.color}`} />
                     </div>
                     {link.stat && (
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black italic tracking-widest border ${link.badgeBg}`}>
                           {link.stat}
                        </span>
                     )}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-xl sm:text-2xl font-black text-white italic tracking-tight uppercase mb-2 group-hover:text-amber-400 transition-colors">{link.label}</h3>
                    <p className="text-xs sm:text-sm text-slate-400 font-light leading-relaxed">{link.desc}</p>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-amber-400 opacity-70 group-hover:opacity-100 transition-all group-hover:translate-x-2 italic">
                     გადასვლა <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Settings Banner */}
        <div className="mt-14 flex flex-col sm:flex-row items-center justify-between gap-6 p-8 sm:p-10 rounded-3xl glass-darker border border-white/15 animate-reveal shadow-2xl" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center gap-5">
               <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <Settings className="w-7 h-7 text-amber-400 animate-spin" style={{ animationDuration: '10s' }} />
               </div>
               <div>
                  <h4 className="text-xl font-black text-white italic uppercase tracking-tight mb-1">სისტემური პარამეტრები</h4>
                  <p className="text-xs text-amber-400 italic font-bold tracking-wider uppercase">Discord ბმული, ოთახის პაროლები და პარამეტრები</p>
               </div>
            </div>
            <Button asChild className="btn-gold h-14 px-8 text-xs font-black uppercase tracking-widest italic rounded-2xl">
               <Link href="/admin/settings">კონფიგურაცია ➔</Link>
            </Button>
        </div>
      </div>
    </div>
  )
}
