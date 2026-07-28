"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { 
  Menu, X, KeyRound, Users, Shield, LogOut, Wallet, Plus, Home, 
  Calendar, Radio, User, Trophy, Gift, Zap, Newspaper, FileText, 
  Phone, Ban, Sparkles, Crown, ChevronRight
} from "lucide-react"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { NotificationBell } from "@/components/notification-bell"

export function Navigation() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isOwner, setIsOwner] = useState(false)
  const [userRole, setUserRole] = useState<string | null>(null)
  const [balance, setBalance] = useState<number>(0)
  const [hasApprovedTeam, setHasApprovedTeam] = useState(false)
  const [liveInfo, setLiveInfo] = useState<{ isLive: boolean; url: string } | null>(null)

  const supabase = createClient()

  const fetchLiveStatus = async () => {
    const { data } = await supabase
      .from("site_settings")
      .select("key, value")
      .in("key", ["is_live", "live_url"])
    
    if (data) {
      setLiveInfo({
        isLive: data.find(s => s.key === "is_live")?.value === "true",
        url: data.find(s => s.key === "live_url")?.value || ""
      })
    }
  }

  const checkUserStatus = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    setUser(user)
    if (user) {
      setUserId(user.id)
      const { data } = await supabase.from("profiles").select("is_admin, is_owner, role, balance").eq("id", user.id).single()
      setIsAdmin(data?.is_admin || false)
      setIsOwner(data?.is_owner || false)
      setUserRole(data?.role || null)
      setBalance(data?.balance || 0)

      const { data: teamData } = await supabase
        .from("teams")
        .select("id, status")
        .eq("leader_id", user.id)
        .eq("status", "approved")
        .single()

      setHasApprovedTeam(!!teamData)
    }
  }

  useEffect(() => {
    checkUserStatus()
    fetchLiveStatus()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null)
      if (session?.user) {
        checkUserStatus()
      } else {
        setIsAdmin(false)
        setIsOwner(false)
        setUserRole(null)
        setBalance(0)
        setHasApprovedTeam(false)
      }
    })

    const channel = supabase
      .channel('site-settings-nav')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'site_settings' 
      }, () => {
        fetchLiveStatus()
      })
      .subscribe()

    return () => {
      subscription.unsubscribe()
      supabase.removeChannel(channel)
    }
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = "/"
  }

  const baseNavItems = [
    { href: "/", label: "მთავარი", icon: Home },
    { href: "/schedule", label: "განრიგი", icon: Calendar },
    { href: "/teams", label: "გუნდები", icon: Users },
    { href: "/results", label: "შედეგები", icon: Trophy },
    { href: "/leaderboard", label: "Leaderboard", icon: Crown },
    { href: "/case-opening", label: "კეისები", icon: Gift, special: "case" },
    { href: "/vip", label: "VIP", icon: Zap, special: "vip" },
    { href: "/blocked", label: "დაბლოკილები", icon: Ban },
    { href: "/news", label: "სიახლეები", icon: Newspaper },
    { href: "/rules", label: "წესები", icon: FileText },
    { href: "/contact", label: "კონტაქტი", icon: Phone },
  ]

  const navItems = [...baseNavItems]
  
  if (userRole === "manager" || isAdmin) {
    navItems.splice(4, 0, { href: "/room-info", label: "ROOM INFO", icon: KeyRound })
  }

  return (
    <nav className="fixed top-3 sm:top-4 left-1/2 -translate-x-1/2 z-[100] w-[96%] max-w-7xl">
      <div className="glass-darker border border-white/15 rounded-3xl px-4 sm:px-6 py-2.5 shadow-[0_15px_40px_rgba(0,0,0,0.8)] backdrop-blur-3xl">
        <div className="flex h-13 sm:h-14 items-center justify-between">
          {/* Logo & Live Status */}
          <div className="flex items-center gap-2.5">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="text-xl sm:text-3xl font-black tracking-tighter text-white group-hover:scale-105 transition-transform duration-300 flex items-center gap-1.5 italic">
                PUBG<span className="text-gradient-cyan">ARENA</span>
                <span className="text-[8px] sm:text-[9px] bg-blue-500/20 text-blue-400 px-1.5 sm:px-2 py-0.5 rounded-full border border-blue-500/30 font-black not-italic">V2.0</span>
              </div>
            </Link>

            {liveInfo?.isLive && (
              <Link
                href={liveInfo.url}
                target="_blank"
                className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-500 text-white text-[8px] sm:text-[9px] font-black uppercase tracking-widest animate-pulse border border-rose-400/60 hover:bg-rose-600 transition-all shadow-[0_0_15px_rgba(244,63,94,0.5)] italic"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_white]" />
                LIVE
              </Link>
            )}
          </div>

          {/* Nav Items - Desktop (xl) */}
          <div className="hidden xl:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-300 relative group overflow-hidden ${
                    item.label === "ROOM INFO" 
                      ? "text-red-500 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 scale-105" 
                      : isActive 
                        ? 'text-primary font-black' 
                        : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="relative z-10">{item.label}</span>
                  {isActive && item.label !== "ROOM INFO" && (
                    <div className="absolute inset-0 bg-primary/10 -z-0" />
                  )}
                  {item.special === 'case' && (
                     <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping" />
                  )}
                </Link>
              )
            })}
          </div>

          {/* Action Buttons & Mobile Bar */}
          <div className="flex items-center gap-2 sm:gap-3">
             {/* Balance Badge on Mobile Top Header */}
             {user && (
               <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs font-black italic">
                   <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                   {balance} ₾
               </div>
             )}

             {isAdmin && (
                <Link 
                  href="/admin" 
                  className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-all group"
                >
                  <Shield className="w-3 h-3 text-amber-400 group-hover:rotate-12 transition-transform" />
                  მართვა
                </Link>
             )}
             
             {/* Notification Bell */}
             {user && userId && (
               <NotificationBell userId={userId} />
             )}

             {/* Desktop Profile Actions */}
             {user ? (
               <div className="hidden xl:flex items-center gap-2">
                 <Link 
                   href="/topup"
                   className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 hover:bg-emerald-500/30 transition-all active:scale-95"
                 >
                   <Plus className="w-4 h-4" />
                 </Link>

                 <Link href="/profile" className={`w-9 h-9 rounded-full border glass flex items-center justify-center transition-all group overflow-hidden ${isOwner ? 'border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'border-white/10 hover:border-primary/50'}`}>
                    <Users className={`w-4 h-4 transition-colors ${isOwner ? 'text-red-500' : 'text-slate-400 group-hover:text-primary'}`} />
                 </Link>
                 
                 <button 
                   onClick={handleLogout}
                   className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 hover:text-red-400 transition-colors px-2.5 py-2 uppercase tracking-widest"
                 >
                   <LogOut className="w-3.5 h-3.5" />
                   გასვლა
                 </button>
               </div>
             ) : (
               <div className="hidden xl:flex items-center gap-2">
                 <Link href="/auth/login" className="px-4 py-2 text-xs font-bold text-white hover:bg-white/5 rounded-xl transition-all uppercase tracking-widest">
                   შესვლა
                 </Link>
                 <Link href="/auth/register" className="btn-premium px-5 py-2 text-xs text-white font-black uppercase tracking-widest">
                   რეგისტრაცია
                 </Link>
               </div>
             )}

             {/* Mobile Drawer Hamburger Button */}
             <button
              onClick={() => setIsOpen(!isOpen)}
              className="xl:hidden p-2.5 text-white glass rounded-2xl active:scale-95 border-white/15"
              aria-label="Toggle Mobile App Drawer"
             >
              {isOpen ? <X size={20} className="text-amber-400" /> : <Menu size={20} />}
             </button>
          </div>
        </div>
      </div>

      {/* Native Mobile Slide-Out App Drawer */}
      {isOpen && (
        <div className="xl:hidden mt-3 glass-darker border border-white/15 rounded-3xl p-5 sm:p-6 animate-reveal max-h-[85vh] overflow-y-auto no-scrollbar shadow-[0_20px_60px_rgba(0,0,0,0.95)]">
           {/* Mobile App Navigation Grid */}
           <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-3">მენიუ / App Navigation</div>
           <div className="grid grid-cols-2 gap-2.5">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`p-3.5 rounded-2xl border text-xs font-black uppercase tracking-wider flex items-center gap-3 transition-all active:scale-95 ${
                      item.label === "ROOM INFO" 
                        ? "bg-red-500/20 border-red-500/40 text-red-400 animate-pulse" 
                        : isActive
                          ? "bg-primary/20 border-primary/40 text-primary shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                          : "bg-white/[0.04] border-white/10 text-white hover:bg-white/10"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                )
              })}
           </div>
           
           {/* Mobile User Profile & Balance Drawer Actions */}
           <div className="flex flex-col gap-2.5 mt-6 pt-5 border-t border-white/10">
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setIsOpen(false)}
                  className="p-3.5 rounded-2xl glass border border-amber-500/30 text-amber-300 text-xs font-black uppercase tracking-widest text-center flex justify-between items-center bg-amber-500/10"
                >
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-amber-400" />
                    ადმინისტრატორის მართვა
                  </div>
                  <ChevronRight className="w-4 h-4 text-amber-400" />
                </Link>
              )}

              {user ? (
                 <>
                   <div className="flex items-center gap-2">
                      <div className="flex-1 p-3.5 rounded-2xl glass border border-emerald-500/30 text-emerald-300 text-xs font-black uppercase tracking-widest flex items-center justify-between bg-emerald-500/10">
                        <div className="flex items-center gap-2">
                          <Wallet className="w-4 h-4 text-emerald-400" />
                          ბალანსი: <span className="text-white text-sm font-black">{balance} ₾</span>
                        </div>
                      </div>
                      <Link
                        href="/topup"
                        onClick={() => setIsOpen(false)}
                        className="px-4 py-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-black text-xs uppercase tracking-widest"
                      >
                        <Plus className="w-4 h-4 mr-1" /> შევსება
                      </Link>
                   </div>

                   <Link
                     href="/profile"
                     onClick={() => setIsOpen(false)}
                     className="p-3.5 rounded-2xl glass border border-blue-500/30 text-blue-300 text-xs font-black uppercase tracking-widest flex justify-between items-center bg-blue-500/10"
                   >
                     <div className="flex items-center gap-2">
                       <Users className="w-4 h-4 text-blue-400" />
                       ჩემი პროფილი
                     </div>
                     <ChevronRight className="w-4 h-4 text-blue-400" />
                   </Link>

                   <button 
                    onClick={() => { handleLogout(); setIsOpen(false); }}
                    className="p-3.5 rounded-2xl glass border border-rose-500/30 text-rose-400 text-xs font-black uppercase tracking-widest text-center flex justify-center items-center gap-2 bg-rose-500/10 active:scale-95"
                   >
                     <LogOut className="w-4 h-4" />
                     სისტემიდან გასვლა
                   </button>
                 </>
              ) : (
                 <div className="grid grid-cols-2 gap-3 pt-2">
                    <Link
                      href="/auth/login"
                      onClick={() => setIsOpen(false)}
                      className="p-3.5 rounded-2xl glass border border-white/10 text-white text-xs font-black uppercase tracking-widest text-center"
                    >
                      შესვლა
                    </Link>
                    <Link
                      href="/auth/register"
                      onClick={() => setIsOpen(false)}
                      className="btn-premium p-3.5 rounded-2xl text-white font-black uppercase tracking-widest text-center text-xs"
                    >
                      რეგისტრაცია
                    </Link>
                 </div>
              )}
           </div>
        </div>
      )}
    </nav>
  )
}
