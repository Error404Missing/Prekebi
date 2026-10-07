"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { 
  Menu, X, KeyRound, Users, Shield, LogOut, Wallet, Plus, Home, 
  Calendar, Trophy, Gift, Zap, Newspaper, FileText, 
  Phone, Ban, Sparkles, Crown, ChevronRight, LayoutGrid, Flame
} from "lucide-react"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { NotificationBell } from "@/components/notification-bell"

export function Navigation() {
  const pathname = usePathname()
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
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

  // Auto-close drawer on route change
  useEffect(() => {
    setIsDrawerOpen(false)
  }, [pathname])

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

  // Primary tabs for mobile iOS bottom tab bar
  const bottomTabs = [
    { href: "/", label: "მთავარი", icon: Home },
    { href: "/schedule", label: "განრიგი", icon: Calendar },
    { href: "/teams", label: "გუნდები", icon: Users },
    { href: "/case-opening", label: "კეისები", icon: Gift, isSpecial: true },
  ]

  return (
    <>
      {/* ============================================================== */}
      {/* 1. DESKTOP FLOATING NAVIGATION BAR (xl and above)              */}
      {/* ============================================================== */}
      <nav className="hidden xl:block fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-[96%] max-w-7xl">
        <div className="ios-glass border border-white/12 rounded-3xl px-6 py-2.5 shadow-[0_15px_40px_rgba(0,0,0,0.8)] backdrop-blur-3xl">
          <div className="flex h-14 items-center justify-between">
            {/* Logo & Live Status */}
            <div className="flex items-center gap-2.5">
              <Link href="/" className="flex items-center gap-2 group">
                <div className="text-2xl font-black tracking-tighter text-white group-hover:scale-105 transition-transform duration-300 flex items-center gap-1.5 italic">
                  PUBG<span className="text-gradient-cyan">ARENA</span>
                  <span className="text-[9px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/30 font-black not-italic">V2.0</span>
                </div>
              </Link>

              {liveInfo?.isLive && (
                <Link
                  href={liveInfo.url}
                  target="_blank"
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-500 text-white text-[9px] font-black uppercase tracking-widest animate-pulse border border-rose-400/60 hover:bg-rose-600 transition-all shadow-[0_0_15px_rgba(244,63,94,0.5)] italic"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_white]" />
                  LIVE
                </Link>
              )}
            </div>

            {/* Desktop Nav Items */}
            <div className="flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    className={`px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 relative group overflow-hidden ${
                      item.label === "ROOM INFO" 
                        ? "text-red-500 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 scale-105 font-black" 
                        : isActive 
                          ? 'text-primary font-black bg-primary/10 border border-primary/20' 
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span className="relative z-10">{item.label}</span>
                    {item.special === 'case' && (
                      <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping" />
                    )}
                  </Link>
                )
              })}
            </div>

            {/* Desktop Right Profile & Wallet Actions */}
            <div className="flex items-center gap-3">
              {user && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs font-black italic">
                  <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                  {balance} ₾
                </div>
              )}

              {isAdmin && (
                <Link 
                  href="/admin" 
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-all group"
                >
                  <Shield className="w-3 h-3 text-amber-400 group-hover:rotate-12 transition-transform" />
                  მართვა
                </Link>
              )}
              
              {user && userId && (
                <NotificationBell userId={userId} />
              )}

              {user ? (
                <div className="flex items-center gap-2">
                  <Link 
                    href="/topup"
                    title="ბალანსის შევსება"
                    className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 hover:bg-emerald-500/30 transition-all active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                  </Link>

                  <Link 
                    href="/profile" 
                    title="ჩემი პროფილი"
                    className={`w-9 h-9 rounded-full border ios-glass flex items-center justify-center transition-all group overflow-hidden ${isOwner ? 'border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'border-white/15 hover:border-primary/50'}`}
                  >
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
                <div className="flex items-center gap-2">
                  <Link href="/auth/login" className="px-4 py-2 text-xs font-bold text-white hover:bg-white/5 rounded-xl transition-all uppercase tracking-widest">
                    შესვლა
                  </Link>
                  <Link href="/auth/register" className="btn-premium px-5 py-2 text-xs text-white font-black uppercase tracking-widest">
                    რეგისტრაცია
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* ============================================================== */}
      {/* 2. MOBILE TOP DYNAMIC ISLAND HEADER (< xl)                     */}
      {/* ============================================================== */}
      <header className="xl:hidden fixed top-2.5 left-1/2 -translate-x-1/2 z-[80] w-[94%] max-w-lg">
        <div className="ios-glass rounded-2xl px-3.5 py-2 border border-white/15 shadow-[0_10px_30px_rgba(0,0,0,0.7)] flex items-center justify-between">
          {/* Mobile Logo */}
          <Link href="/" className="flex items-center gap-2 active:scale-95 transition-transform">
            <div className="text-lg font-black tracking-tighter text-white italic flex items-center gap-1">
              PUBG<span className="text-gradient-cyan">ARENA</span>
              <span className="text-[8px] bg-blue-500/20 text-blue-400 px-1.5 py-0.2 rounded-full border border-blue-500/30 font-black not-italic">V2</span>
            </div>
          </Link>

          {/* Right Mobile Status Controls */}
          <div className="flex items-center gap-2">
            {liveInfo?.isLive && (
              <Link
                href={liveInfo.url}
                target="_blank"
                className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500 text-white text-[8px] font-black uppercase tracking-widest animate-pulse border border-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.5)] italic"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                LIVE
              </Link>
            )}

            {user ? (
              <>
                <Link
                  href="/topup"
                  className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-black italic active:scale-95 transition-transform"
                >
                  <Wallet className="w-3 h-3 text-emerald-400" />
                  <span>{balance} ₾</span>
                  <Plus className="w-3 h-3 text-emerald-300 ml-0.5" />
                </Link>

                {userId && <NotificationBell userId={userId} />}

                <Link
                  href="/profile"
                  className={`w-8 h-8 rounded-full border ios-glass flex items-center justify-center active:scale-95 transition-transform ${isOwner ? 'border-red-500/50 text-red-500' : 'border-white/15 text-slate-300'}`}
                >
                  <Users className="w-3.5 h-3.5" />
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/auth/login"
                  className="px-3 py-1 rounded-xl glass text-[11px] font-black text-white uppercase tracking-wider active:scale-95 transition-transform"
                >
                  შესვლა
                </Link>
                <Link
                  href="/auth/register"
                  className="btn-premium px-3 py-1 rounded-xl text-[11px] font-black text-white uppercase tracking-wider active:scale-95 transition-transform"
                >
                  რეგისტრაცია
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ============================================================== */}
      {/* 3. MOBILE FLOATING iOS BOTTOM TAB BAR DOCK (< xl)              */}
      {/* ============================================================== */}
      <nav className="xl:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-[85] w-[94%] max-w-md">
        <div className="ios-glass-dock rounded-[2.2rem] px-2 py-1.5 shadow-[0_15px_45px_rgba(0,0,0,0.85)] flex items-center justify-around">
          {bottomTabs.map((tab) => {
            const Icon = tab.icon
            const isActive = tab.href === "/" 
              ? pathname === "/" 
              : pathname.startsWith(tab.href)

            return (
              <Link
                key={tab.href}
                href={tab.href}
                prefetch={true}
                className={`relative flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl ios-touch ${
                  isActive
                    ? tab.isSpecial 
                      ? "text-amber-400 bg-amber-500/20 border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.25)] font-black"
                      : "text-primary bg-primary/20 border border-primary/30 shadow-[0_0_15px_rgba(59,130,246,0.25)] font-black"
                    : "text-slate-400 hover:text-white font-medium"
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                <span className="text-[10px] mt-0.5 tracking-wider uppercase font-black">{tab.label}</span>
                {tab.isSpecial && (
                  <div className="absolute top-1 right-2 w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping" />
                )}
              </Link>
            )
          })}

          {/* Tab 5: "მეტი / More" (Opens iOS Action Sheet) */}
          <button
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            className={`relative flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl ios-touch ${
              isDrawerOpen
                ? "text-white bg-white/20 border border-white/30 shadow-[0_0_15px_rgba(255,255,255,0.2)] font-black"
                : "text-slate-400 hover:text-white font-medium"
            }`}
            aria-label="მენიუს გახსნა"
          >
            {isDrawerOpen ? (
              <X className="w-5 h-5 text-amber-400" />
            ) : (
              <LayoutGrid className="w-5 h-5" />
            )}
            <span className="text-[10px] mt-0.5 tracking-wider uppercase font-black">
              {isDrawerOpen ? "დახურვა" : "მეტი"}
            </span>
          </button>
        </div>
      </nav>

      {/* ============================================================== */}
      {/* 4. iOS ACTION SHEET DRAWER MODAL (< xl)                       */}
      {/* ============================================================== */}
      {isDrawerOpen && (
        <>
          {/* Backdrop Blur Overlay */}
          <div 
            onClick={() => setIsDrawerOpen(false)}
            className="xl:hidden fixed inset-0 bg-black/75 backdrop-blur-md z-[90] animate-fadeIn transition-opacity duration-300"
          />

          {/* Bottom Slide-up Sheet */}
          <div className="xl:hidden fixed bottom-0 left-0 right-0 max-h-[86vh] z-[95] ios-glass-sheet rounded-t-[2.5rem] p-5 pb-12 overflow-y-auto no-scrollbar shadow-[0_-20px_60px_rgba(0,0,0,0.95)] animate-reveal">
            {/* iOS Grabber Pill */}
            <div className="w-12 h-1.5 bg-white/25 rounded-full mx-auto mb-5" />

            {/* Header in Drawer */}
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-xs font-black uppercase tracking-widest text-slate-300 italic">
                  iOS Hub & Navigation
                </span>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="w-8 h-8 rounded-full ios-glass border-white/15 flex items-center justify-center text-slate-400 active:scale-90"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Logged In User Card */}
            {user && (
              <div className="ios-glass-card p-4 mb-4 border-primary/20 bg-primary/5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-black">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-white truncate max-w-[170px]">
                        {user.email || "PUBG Player"}
                      </div>
                      <div className="text-[10px] text-primary uppercase font-bold tracking-wider">
                        {isOwner ? "👑 მფლობელი" : isAdmin ? "🛡️ ადმინისტრატორი" : userRole === "manager" ? "⚡ მენეჯერი" : "🎮 მოთამაშე"}
                      </div>
                    </div>
                  </div>

                  <Link
                    href="/profile"
                    onClick={() => setIsDrawerOpen(false)}
                    className="p-2 rounded-xl ios-glass border-white/15 text-slate-300 active:scale-95"
                    title="პროფილზე გადასვლა"
                  >
                    <ChevronRight className="w-4 h-4 text-primary" />
                  </Link>
                </div>

                {/* Balance & Topup Strip */}
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/10">
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-black">
                    <Wallet className="w-4 h-4" />
                    ბალანსი: <span className="text-white text-sm font-black">{balance} ₾</span>
                  </div>
                  <Link
                    href="/topup"
                    onClick={() => setIsDrawerOpen(false)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 active:scale-95"
                  >
                    <Plus className="w-3 h-3" /> შევსება
                  </Link>
                </div>
              </div>
            )}

            {/* Priority Alert: Room Info for Managers / Admins */}
            {(userRole === "manager" || isAdmin) && (
              <Link
                href="/room-info"
                onClick={() => setIsDrawerOpen(false)}
                className="mb-3 p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-300 flex items-center justify-between active:scale-95 transition-transform"
              >
                <div className="flex items-center gap-2.5 font-black text-xs uppercase tracking-wider">
                  <KeyRound className="w-4 h-4 text-rose-400 animate-pulse" />
                  <span>ROOM INFO & PASSWORDS</span>
                </div>
                <ChevronRight className="w-4 h-4 text-rose-400" />
              </Link>
            )}

            {/* Priority Admin Hub */}
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setIsDrawerOpen(false)}
                className="mb-3 p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-300 flex items-center justify-between active:scale-95 transition-transform"
              >
                <div className="flex items-center gap-2.5 font-black text-xs uppercase tracking-wider">
                  <Shield className="w-4 h-4 text-amber-400" />
                  <span>ადმინისტრატორის მართვის პანელი</span>
                </div>
                <ChevronRight className="w-4 h-4 text-amber-400" />
              </Link>
            )}

            {/* Esports & Tournament Group */}
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2 mt-2">
              🏆 ტურნირები და სერვისები
            </div>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {[
                { href: "/schedule", label: "განრიგი", icon: Calendar, color: "text-blue-400" },
                { href: "/teams", label: "გუნდები", icon: Users, color: "text-emerald-400" },
                { href: "/leaderboard", label: "Leaderboard", icon: Crown, color: "text-amber-400" },
                { href: "/results", label: "შედეგები", icon: Trophy, color: "text-purple-400" },
                { href: "/vip", label: "VIP სტატუსი", icon: Zap, color: "text-yellow-400" },
                { href: "/case-opening", label: "კეისები", icon: Gift, color: "text-rose-400" },
              ].map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsDrawerOpen(false)}
                    className={`p-3 rounded-2xl border text-xs font-black uppercase tracking-wider flex items-center gap-2.5 ios-touch ${
                      isActive 
                        ? "bg-primary/20 border-primary/40 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                        : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${item.color}`} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                )
              })}
            </div>

            {/* Community & Rules Group */}
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-2">
              ℹ️ წესები და მხარდაჭერა
            </div>
            <div className="grid grid-cols-2 gap-2 mb-5">
              {[
                { href: "/news", label: "სიახლეები", icon: Newspaper, color: "text-sky-400" },
                { href: "/rules", label: "წესები", icon: FileText, color: "text-cyan-400" },
                { href: "/blocked", label: "დაბლოკილები", icon: Ban, color: "text-rose-400" },
                { href: "/contact", label: "კონტაქტი", icon: Phone, color: "text-indigo-400" },
              ].map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsDrawerOpen(false)}
                    className={`p-3 rounded-2xl border text-xs font-black uppercase tracking-wider flex items-center gap-2.5 ios-touch ${
                      isActive 
                        ? "bg-primary/20 border-primary/40 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                        : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${item.color}`} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                )
              })}
            </div>

            {/* Auth / Logout Drawer Actions */}
            <div className="pt-3 border-t border-white/10">
              {user ? (
                <button
                  onClick={() => { handleLogout(); setIsDrawerOpen(false); }}
                  className="w-full p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-transform"
                >
                  <LogOut className="w-4 h-4" />
                  სისტემიდან გასვლა
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/auth/login"
                    onClick={() => setIsDrawerOpen(false)}
                    className="p-3.5 rounded-2xl ios-glass border-white/15 text-white text-xs font-black uppercase tracking-widest text-center active:scale-95"
                  >
                    შესვლა
                  </Link>
                  <Link
                    href="/auth/register"
                    onClick={() => setIsDrawerOpen(false)}
                    className="btn-premium p-3.5 rounded-2xl text-white font-black uppercase tracking-widest text-center text-xs active:scale-95"
                  >
                    რეგისტრაცია
                  </Link>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  )
}
