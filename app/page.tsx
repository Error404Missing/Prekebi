"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { 
  Trophy, Users, Calendar, Shield, Zap, Target, Award, Crown, Gift, 
  ChevronRight, ArrowRight, Flame, Crosshair, Sparkles, LayoutGrid
} from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { LiveSection } from "@/components/live-section"
import { NewsSection } from "@/components/news-section"
import { Badge } from "@/components/ui/badge"
import { Reveal, AnimatedNumber } from "@/components/motion/reveal"

export default function HomePage() {
  const [discordLink, setDiscordLink] = useState("https://discord.gg/your-invite-link")
  const [user, setUser] = useState<any>(null)
  const supabase = createBrowserClient()
  const router = useRouter()

  useEffect(() => {
    async function fetchDiscordLink() {
      try {
        const { data, error } = await supabase.from("site_settings").select("value").eq("key", "discord_invite_link").single()
        if (!error && data) {
          setDiscordLink(data.value)
        }
      } catch (err) {
        console.log("Failed to fetch discord link, using default")
      }
    }

    async function checkUser() {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }

    fetchDiscordLink()
    checkUser()
  }, [])

  const handleGetStarted = () => {
    if (user) {
      toast.info("თქვენ უკვე გავლილი გაქვთ ავტორიზაცია. გადადით განრიგში და აირჩიეთ პრეკი!", {
        duration: 4000,
        action: {
          label: "განრიგი ➔",
          onClick: () => router.push("/schedule")
        },
      })
    } else {
      router.push("/auth/register")
    }
  }

  const stats: {
    label: string
    value?: number
    text?: string
    suffix: string
    icon: typeof Users
    color: string
    borderColor: string
  }[] = [
    { label: "რეგისტრირებული გუნდი", value: 500, suffix: "+", icon: Users, color: "text-blue-400", borderColor: "border-blue-500/20" },
    { label: "აქტიური მოთამაშე", value: 2000, suffix: "+", icon: Trophy, color: "text-amber-400", borderColor: "border-amber-500/20" },
    { label: "ჩატარებული ტურნირი", value: 100, suffix: "+", icon: Award, color: "text-purple-400", borderColor: "border-purple-500/20" },
    { label: "სისტემის სტატუსი", text: "24/7", suffix: " ONLINE", icon: Zap, color: "text-emerald-400", borderColor: "border-emerald-500/20" },
  ]

  return (
    <div className="flex flex-col min-h-[100dvh] selection:bg-primary/30 selection:text-white">
      {/* Hero Section */}
      <section className="relative min-h-[88svh] flex items-center justify-center pt-24 sm:pt-32 pb-12 sm:pb-16 px-3.5 sm:px-4 overflow-hidden hero-gradient-new">
        {/* Animated Orbs & Background Lighting */}
        <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-[15%] left-[10%] w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] bg-blue-500/15 rounded-full blur-[140px] animate-float-subtle" />
          <div className="absolute bottom-[10%] right-[10%] w-[300px] sm:w-[450px] h-[300px] sm:h-[450px] bg-purple-500/15 rounded-full blur-[140px] animate-float-subtle" style={{ animationDelay: '2.5s' }} />
          <div className="absolute top-[40%] right-[25%] w-[250px] sm:w-[300px] h-[250px] sm:h-[300px] bg-amber-500/10 rounded-full blur-[100px] animate-pulse-glow" />
        </div>

        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center animate-reveal">
            {/* Live Scrims Pill */}
            <div className="inline-flex items-center gap-2 px-4 sm:px-5 py-1.5 sm:py-2 rounded-full ios-glass border border-amber-500/30 mb-6 sm:mb-8 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
              <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-amber-500"></span>
              </span>
              <span className="text-amber-400 text-[11px] sm:text-xs font-black uppercase tracking-widest italic flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" /> LIVE SCRIMS ARE ACTIVE
              </span>
            </div>

            {/* Gaming Title */}
            <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black mb-6 sm:mb-8 tracking-tighter leading-none italic uppercase">
              <span className="text-white drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]">PUBG</span>{" "}
              <span className="text-gradient-cyan text-glow italic">
                ARENA
              </span>
            </h1>

            <p className="text-base sm:text-xl md:text-2xl text-slate-300/90 mb-8 sm:mb-12 max-w-2xl mx-auto leading-relaxed font-light italic px-2">
              გადადი შემდეგ დონეზე. შემოუერთდი საქართველოს ყველაზე ელიტურ PUBG პლატფორმას და იბრძოლე ჩემპიონობისთვის! 🏆🔥
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-col sm:flex-row gap-3.5 sm:gap-5 justify-center items-center mb-10 sm:mb-14">
              <Button
                onClick={handleGetStarted}
                className="btn-premium w-full sm:w-auto h-14 sm:h-16 px-8 sm:px-10 text-sm sm:text-base font-black tracking-widest italic group active:scale-95 transition-transform"
              >
                <Crosshair className="w-5 h-5 mr-2 text-white group-hover:rotate-90 transition-transform duration-500" />
                დაიწყე თამაში
                <ChevronRight className="w-5 h-5 ml-1 group-hover:translate-x-1 transition-transform" />
              </Button>

              <Button
                asChild
                variant="outline"
                className="w-full sm:w-auto h-14 sm:h-16 px-8 sm:px-10 text-sm sm:text-base rounded-2xl ios-glass border-white/15 hover:bg-white/10 hover:border-primary/40 group active:scale-95 transition-all"
              >
                <Link href="/teams" className="flex items-center justify-center gap-2.5 text-white font-black tracking-wider italic">
                  <Users className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                  ნახე გუნდები
                </Link>
              </Button>
            </div>

            {/* iOS Mobile Bento Quick Action Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-3xl mx-auto text-left">
              <Link
                href="/schedule"
                className="ios-glass-card p-4 sm:p-5 flex flex-col justify-between group border-blue-500/20 hover:border-blue-500/40 active:scale-95 transition-all"
              >
                <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-3 group-hover:scale-110 transition-transform">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-white font-black text-sm uppercase tracking-wide flex items-center justify-between">
                    განრიგი
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div className="text-[11px] text-slate-400 font-medium">სკრიმების სლოტები</div>
                </div>
              </Link>

              <Link
                href="/vip"
                className="ios-glass-card p-4 sm:p-5 flex flex-col justify-between group border-amber-500/20 hover:border-amber-500/40 active:scale-95 transition-all"
              >
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-3 group-hover:scale-110 transition-transform">
                  <Crown className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-white font-black text-sm uppercase tracking-wide flex items-center justify-between">
                    VIP კლუბი
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div className="text-[11px] text-slate-400 font-medium">პრივილეგიები</div>
                </div>
              </Link>

              <Link
                href="/case-opening"
                className="ios-glass-card p-4 sm:p-5 flex flex-col justify-between group border-purple-500/20 hover:border-purple-500/40 active:scale-95 transition-all"
              >
                <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-3 group-hover:scale-110 transition-transform">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-white font-black text-sm uppercase tracking-wide flex items-center justify-between">
                    კეისები
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div className="text-[11px] text-slate-400 font-medium">უფასო & VIP Case</div>
                </div>
              </Link>

              <Link
                href="/leaderboard"
                className="ios-glass-card p-4 sm:p-5 flex flex-col justify-between group border-emerald-500/20 hover:border-emerald-500/40 active:scale-95 transition-all"
              >
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3 group-hover:scale-110 transition-transform">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-white font-black text-sm uppercase tracking-wide flex items-center justify-between">
                    TOP რეიტინგი
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div className="text-[11px] text-slate-400 font-medium">საუკეთესო გუნდები</div>
                </div>
              </Link>
            </div>

            {/* subtle scroll cue on phones */}
            <div className="mt-8 flex justify-center lg:hidden">
              <ChevronRight className="w-5 h-5 text-slate-500 rotate-90 animate-bounce" />
            </div>
          </div>
        </div>
      </section>

      {/* Live Stream Section */}
      <LiveSection />

      {/* News Section */}
      <NewsSection />

      {/* Stats Banner Section */}
      <section className="py-12 sm:py-16 border-y border-white/10 relative bg-black/30 backdrop-blur-md">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 stagger">
            {stats.map((stat, i) => (
              <Reveal key={i} delay={i * 70}>
                <div className={`h-full p-4 sm:p-6 rounded-2xl app-card border ${stat.borderColor} text-center group`}>
                  <div className="mb-2.5 sm:mb-3 mx-auto w-10 sm:w-12 h-10 sm:h-12 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 transition-transform duration-500 group-hover:scale-110">
                    <stat.icon className={`w-5 sm:w-6 h-5 sm:h-6 ${stat.color}`} />
                  </div>
                  <div className="text-2xl sm:text-4xl font-black text-white mb-1 tracking-tight italic tabular-nums">
                    {typeof stat.value === "number" ? (
                      <AnimatedNumber value={stat.value} suffix={stat.suffix} />
                    ) : (
                      <>{stat.text}{stat.suffix}</>
                    )}
                  </div>
                  <div className="text-muted-foreground uppercase text-[9px] sm:text-xs tracking-widest font-black italic">{stat.label}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Features */}
      <section className="py-14 sm:py-28 px-4">
        <div className="container mx-auto">
          <div className="max-w-3xl mx-auto text-center mb-10 sm:mb-16 animate-reveal">
            <Badge variant="gold" className="px-4 py-1.5 mb-4 text-[10px] font-black uppercase tracking-widest italic">
              Elite Experience
            </Badge>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight italic uppercase">
              რატომ ავირჩიოთ <span className="text-gradient-cyan">PUBG ARENA?</span>
            </h2>
            <p className="text-slate-400 font-light mt-3 text-sm sm:text-lg italic px-2">
              ჩვენ ვქმნით პროფესიონალურ ელიტურ გარემოს ყველა ქართველი მოთამაშისთვის.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                title: "ელიტური კონკურენცია",
                desc: "იბრძოლე საუკეთესო ქართული გუნდების წინააღმდეგ ყოველდღიურ სკრიმებში.",
                icon: Target,
                color: "text-blue-400",
                bgColor: "from-blue-500/20 to-transparent",
                borderColor: "border-blue-500/30"
              },
              {
                title: "ავტომატური სლოტები",
                desc: "მარტივი და სწრაფი რეგისტრაცია, სლოტის მყისიერი მინიჭება და ოთახის ინფო.",
                icon: Zap,
                color: "text-amber-400",
                bgColor: "from-amber-500/20 to-transparent",
                borderColor: "border-amber-500/30"
              },
              {
                title: "სამართლიანი თამაში",
                desc: "მკაცრი ანტი-ჩით კონტროლი, ბლოკირების სისტემა და გამოცდილი მოდერატორები.",
                icon: Shield,
                color: "text-emerald-400",
                bgColor: "from-emerald-500/20 to-transparent",
                borderColor: "border-emerald-500/30"
              }
            ].map((feat, i) => (
              <Reveal key={i} delay={i * 90}>
                <div className={`app-card h-full p-5 sm:p-8 group border ${feat.borderColor}`}>
                  <div className={`mb-5 sm:mb-6 w-14 sm:w-16 h-14 sm:h-16 rounded-2xl bg-gradient-to-br ${feat.bgColor} flex items-center justify-center border border-white/10 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110`}>
                    <feat.icon className={`w-7 sm:w-8 h-7 sm:h-8 ${feat.color}`} />
                  </div>
                  <h3 className="text-lg sm:text-2xl font-black text-white mb-2 sm:mb-3 italic tracking-tight uppercase">{feat.title}</h3>
                  <p className="text-slate-400 leading-relaxed font-light text-xs sm:text-base">{feat.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Community / Discord Section */}
      <section className="py-10 sm:py-16 px-3.5 sm:px-4">
        <div className="container mx-auto">
          <div className="relative overflow-hidden rounded-3xl app-card p-6 sm:p-16 text-center border-white/15 shadow-[0_0_60px_rgba(88,101,242,0.15)]">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#5865F2]/20 to-transparent -z-10 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-purple-500/15 blur-[120px] -z-10 pointer-events-none" />
            
            <div className="max-w-2xl mx-auto animate-reveal">
              <div className="inline-flex items-center justify-center w-16 sm:w-20 h-16 sm:h-20 rounded-3xl bg-[#5865F2] mb-5 sm:mb-6 shadow-[0_0_40px_rgba(88,101,242,0.5)] hover:scale-110 transition-transform duration-300">
                <svg className="w-8 sm:w-10 h-8 sm:h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
              </div>
              <h2 className="text-2xl sm:text-5xl font-black text-white mb-4 sm:mb-6 tracking-tighter italic uppercase">
                შემოუერთდი <span className="text-[#5865F2]">DISCORD</span> კომიუნითის
              </h2>
              <p className="text-sm sm:text-lg text-slate-300 mb-6 sm:mb-8 font-light leading-relaxed">
                მიიღე ინფორმაცია ახალ ტურნირებზე, ოთახის პაროლებზე და სიახლეებზე ჩვენს სერვერზე.
              </p>
              <Button asChild className="h-12 sm:h-14 px-8 sm:px-10 text-sm sm:text-base rounded-2xl bg-[#5865F2] hover:bg-[#4752C4] text-white font-black tracking-widest uppercase italic shadow-[0_10px_30px_rgba(88,101,242,0.4)] active:scale-95 transition-all">
                <Link href={discordLink} target="_blank" className="flex items-center gap-3">
                  DISCORD-ზე გადასვლა
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Case Showcase Section */}
      <section className="py-10 sm:py-24 px-3.5 sm:px-4 relative overflow-hidden">
        <div className="container mx-auto">
          <div className="app-card p-5 sm:p-14 relative overflow-hidden flex flex-col md:flex-row items-center gap-6 sm:gap-12 border-amber-500/30 bg-amber-500/5">
            <div className="flex-1 animate-reveal z-10 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-widest mb-4 sm:mb-6 border border-amber-500/30">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" /> FREE MYSTERY CASE
              </div>
              <h2 className="text-3xl sm:text-6xl font-black text-white mb-4 sm:mb-6 tracking-tighter italic leading-none uppercase">
                გახსენი <br className="hidden sm:inline" />
                <span className="text-gradient-gold text-glow-gold">MYSTERY CASE</span>
              </h2>
              <p className="text-slate-300 mb-6 sm:mb-8 font-light max-w-lg leading-relaxed text-sm sm:text-base">
                გამოსცადე იღბალი ყოველ 2 კვირაში ერთხელ უფასოდ ან გახსენი ფასიანი VIP ქეისები და მოიგე პრიზები!
              </p>
              <Button asChild className="btn-gold h-12 sm:h-14 px-8 sm:px-10 text-sm sm:text-base font-black tracking-widest italic group active:scale-95 transition-transform">
                <Link href="/case-opening" className="flex items-center gap-3">
                  გახსენი CASE
                  <Gift className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                </Link>
              </Button>
            </div>

            <div className="relative animate-float-subtle z-10">
              <div className="w-48 h-48 sm:w-72 sm:h-72 rounded-3xl bg-gradient-to-br from-amber-500/30 via-amber-500/10 to-transparent border border-amber-500/40 flex items-center justify-center p-4 shadow-[0_0_50px_rgba(245,158,11,0.3)]">
                <div className="w-full h-full rounded-2xl ios-glass flex items-center justify-center">
                  <Gift className="w-20 sm:w-28 h-20 sm:h-28 text-amber-400 animate-pulse-glow" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 sm:py-16 border-t border-white/10 bg-black/60 backdrop-blur-2xl">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4 sm:mb-6">
            <span className="text-2xl sm:text-3xl font-black text-white tracking-tighter italic">PUBG</span>
            <span className="text-2xl sm:text-3xl font-black text-primary italic">ARENA</span>
            <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full border border-primary/30 font-black">V2.0</span>
          </div>
          <p className="text-slate-400 text-xs font-light mb-6 sm:mb-8 italic">
            &copy; {new Date().getFullYear()} PUBG Scrim Arena. All rights reserved. <br />
            საქართველოს #1 PUBG Esports პლატფორმა.
          </p>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-8">
             <Link href="/rules" className="text-xs font-bold text-slate-400 hover:text-primary transition-colors uppercase tracking-widest italic">წესები</Link>
             <Link href="/contact" className="text-xs font-bold text-slate-400 hover:text-primary transition-colors uppercase tracking-widest italic">კონტაქტი</Link>
             <Link href="/teams" className="text-xs font-bold text-slate-400 hover:text-primary transition-colors uppercase tracking-widest italic">გუნდები</Link>
             <Link href="/schedule" className="text-xs font-bold text-slate-400 hover:text-primary transition-colors uppercase tracking-widest italic">განრიგი</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
