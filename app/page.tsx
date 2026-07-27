"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { Trophy, Users, Calendar, Shield, Zap, Target, Award, Crown, Gift, ChevronRight, ArrowRight, Flame, Crosshair, Sparkles } from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { LiveSection } from "@/components/live-section"
import { NewsSection } from "@/components/news-section"
import { Badge } from "@/components/ui/badge"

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

  return (
    <div className="flex flex-col min-h-screen selection:bg-primary/30 selection:text-white">
      {/* Hero Section */}
      <section className="relative min-h-[92vh] flex items-center justify-center pt-24 pb-16 px-4 overflow-hidden hero-gradient-new">
        {/* Animated Orbs & Background Lighting */}
        <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-[15%] left-[10%] w-[500px] h-[500px] bg-blue-500/15 rounded-full blur-[140px] animate-float-subtle" />
          <div className="absolute bottom-[10%] right-[10%] w-[450px] h-[450px] bg-purple-500/15 rounded-full blur-[140px] animate-float-subtle" style={{ animationDelay: '2.5s' }} />
          <div className="absolute top-[40%] right-[25%] w-[300px] h-[300px] bg-amber-500/10 rounded-full blur-[100px] animate-pulse-glow" />
        </div>

        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center animate-reveal">
            {/* Live Scrims Pill */}
            <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full glass border border-amber-500/30 mb-8 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
              </span>
              <span className="text-amber-400 text-xs font-black uppercase tracking-widest italic flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" /> LIVE SCRIMS ARE ACTIVE
              </span>
            </div>

            {/* Giant Gaming Title */}
            <h1 className="text-6xl sm:text-7xl md:text-9xl font-black mb-8 tracking-tighter leading-none italic uppercase">
              <span className="text-white drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]">PUBG</span>{" "}
              <span className="text-gradient-cyan text-glow italic">
                ARENA
              </span>
            </h1>

            <p className="text-lg sm:text-xl md:text-2xl text-slate-300/90 mb-12 max-w-2xl mx-auto leading-relaxed font-light italic">
              გადადი შემდეგ დონეზე. შემოუერთდი საქართველოს ყველაზე ელიტურ PUBG პლატფორმას და იბრძოლე ჩემპიონობისთვის! 🏆🔥
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
              <Button
                onClick={handleGetStarted}
                className="btn-premium h-16 px-10 text-base font-black tracking-widest italic group active:scale-95 transition-transform"
              >
                <Crosshair className="w-5 h-5 mr-2 text-white group-hover:rotate-90 transition-transform duration-500" />
                დაიწყე თამაში
                <ChevronRight className="w-5 h-5 ml-1 group-hover:translate-x-1 transition-transform" />
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-16 px-10 text-base rounded-2xl glass border-white/15 hover:bg-white/10 hover:border-primary/40 group active:scale-95 transition-all"
              >
                <Link href="/teams" className="flex items-center gap-2.5 text-white font-black tracking-wider italic">
                  <Users className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                  ნახე გუნდები
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Live Stream Section */}
      <LiveSection />

      {/* News Section */}
      <NewsSection />

      {/* Stats Banner Section */}
      <section className="py-16 border-y border-white/10 relative bg-black/40 backdrop-blur-md">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            {[
              { label: "რეგისტრირებული გუნდი", value: "500+", icon: Users, color: "text-blue-400", borderColor: "border-blue-500/20" },
              { label: "აქტიური მოთამაშე", value: "2000+", icon: Trophy, color: "text-amber-400", borderColor: "border-amber-500/20" },
              { label: "ჩატარებული ტურნირი", value: "100+", icon: Award, color: "text-purple-400", borderColor: "border-purple-500/20" },
              { label: "სისტემის სტატუსი", value: "24/7 ONLINE", icon: Zap, color: "text-emerald-400", borderColor: "border-emerald-500/20" },
            ].map((stat, i) => (
              <div key={i} className={`p-6 rounded-2xl glass border ${stat.borderColor} text-center group hover:-translate-y-1 transition-all duration-300`}>
                <div className="mb-3 mx-auto w-12 h-12 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 group-hover:scale-110 transition-transform">
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div className="text-3xl sm:text-4xl font-black text-white mb-1 tracking-tight italic group-hover:scale-105 transition-transform">{stat.value}</div>
                <div className="text-muted-foreground uppercase text-[10px] sm:text-xs tracking-widest font-black italic">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Features */}
      <section className="py-28 px-4">
        <div className="container mx-auto">
          <div className="max-w-3xl mx-auto text-center mb-16 animate-reveal">
            <Badge variant="gold" className="px-4 py-1.5 mb-4 text-[10px] font-black uppercase tracking-widest italic">
              Elite Experience
            </Badge>
            <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight italic uppercase">
              რატომ ავირჩიოთ <span className="text-gradient-cyan">PUBG ARENA?</span>
            </h2>
            <p className="text-slate-400 font-light mt-3 text-base sm:text-lg italic">
              ჩვენ ვქმნით პროფესიონალურ ელიტურ გარემოს ყველა ქართველი მოთამაშისთვის.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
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
              <div key={i} className={`glass-card p-8 group border ${feat.borderColor} transition-all duration-500`}>
                <div className={`mb-6 w-16 h-16 rounded-2xl bg-gradient-to-br ${feat.bgColor} flex items-center justify-center border border-white/10 group-hover:rotate-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feat.icon className={`w-8 h-8 ${feat.color}`} />
                </div>
                <h3 className="text-2xl font-black text-white mb-3 italic tracking-tight uppercase">{feat.title}</h3>
                <p className="text-slate-400 leading-relaxed font-light text-sm sm:text-base">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community / Discord Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="relative overflow-hidden rounded-3xl glass-darker p-10 md:p-16 text-center border-white/10 shadow-[0_0_60px_rgba(88,101,242,0.15)]">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#5865F2]/20 to-transparent -z-10 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-purple-500/15 blur-[120px] -z-10 pointer-events-none" />
            
            <div className="max-w-2xl mx-auto animate-reveal">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-[#5865F2] mb-6 shadow-[0_0_40px_rgba(88,101,242,0.5)] hover:scale-110 transition-transform duration-300">
                <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-white mb-6 tracking-tighter italic uppercase">
                შემოუერთდი <span className="text-[#5865F2]">DISCORD</span> კომიუნითის
              </h2>
              <p className="text-base sm:text-lg text-slate-300 mb-8 font-light leading-relaxed">
                მიიღე ინფორმაცია ახალ ტურნირებზე, ოთახის პაროლებზე და სიახლეებზე ჩვენს სერვერზე.
              </p>
              <Button asChild className="h-14 px-10 text-base rounded-2xl bg-[#5865F2] hover:bg-[#4752C4] text-white font-black tracking-widest uppercase italic shadow-[0_10px_30px_rgba(88,101,242,0.4)] active:scale-95 transition-all">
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
      <section className="py-24 px-4 relative overflow-hidden">
        <div className="container mx-auto">
          <div className="glass-card-gold p-8 sm:p-14 relative overflow-hidden flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 animate-reveal z-10">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-widest mb-6 border border-amber-500/30">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" /> FREE MYSTERY CASE
              </div>
              <h2 className="text-4xl sm:text-6xl font-black text-white mb-6 tracking-tighter italic leading-none uppercase">
                გახსენი <br />
                <span className="text-gradient-gold text-glow-gold">MYSTERY CASE</span>
              </h2>
              <p className="text-slate-300 mb-8 font-light max-w-lg leading-relaxed text-base">
                გამოსცადე იღბალი ყოველ 2 კვირაში ერთხელ უფასოდ ან გახსენი ფასიანი VIP ქეისები და მოიგე პრიზები!
              </p>
              <Button asChild className="btn-gold h-14 px-10 text-base font-black tracking-widest italic group">
                <Link href="/case-opening" className="flex items-center gap-3">
                  გახსენი CASE
                  <Gift className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                </Link>
              </Button>
            </div>

            <div className="relative animate-float-subtle z-10">
              <div className="w-60 h-60 sm:w-72 sm:h-72 rounded-3xl bg-gradient-to-br from-amber-500/30 via-amber-500/10 to-transparent border border-amber-500/40 flex items-center justify-center p-4 shadow-[0_0_50px_rgba(245,158,11,0.3)]">
                <div className="w-full h-full rounded-2xl glass-darker flex items-center justify-center">
                  <Gift className="w-28 h-28 text-amber-400 animate-pulse-glow" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 border-t border-white/10 bg-black/60 backdrop-blur-2xl">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className="text-3xl font-black text-white tracking-tighter italic">PUBG</span>
            <span className="text-3xl font-black text-primary italic">ARENA</span>
            <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-full border border-primary/30 font-black">V2.0</span>
          </div>
          <p className="text-slate-400 text-xs font-light mb-8 italic">
            &copy; {new Date().getFullYear()} PUBG Scrim Arena. All rights reserved. <br />
            საქართველოს #1 PUBG Esports პლატფორმა.
          </p>
          <div className="flex justify-center gap-8">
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
