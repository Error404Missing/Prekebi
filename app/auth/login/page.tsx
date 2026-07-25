"use client"

import type React from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { User, Lock, ArrowRight, ShieldCheck } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      router.push("/profile")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "შეცდომა მოხდა")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDiscordAuth = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "discord",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/profile`,
        },
      })
      if (error) throw error
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Discord ავტორიზაციის შეცდომა")
      setIsLoading(false)
    }
  }


  const searchParams = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "")
  const msgFromUrl = searchParams.get("message")
  const errFromUrl = searchParams.get("error")

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,180,0,0.05),transparent_50%)]" />
      
      <div className="w-full max-w-xl relative animate-reveal">
        <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-[2rem] glass border border-primary/20 mb-8 animate-float-subtle">
               <ShieldCheck className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-5xl font-black text-white italic tracking-tighter uppercase mb-4">Secure <span className="text-primary tracking-normal">Access</span></h1>
            <p className="text-muted-foreground font-light tracking-widest uppercase text-xs">შეიყვანეთ თქვენი მონაცემები ანგარიშში შესასვლელად</p>
        </div>

        <div className="glass-card p-1 shadow-[0_0_100px_rgba(255,200,0,0.05)]">
           <div className="p-10 lg:p-14">
              <form onSubmit={handleLogin} className="space-y-8">
                 <div className="space-y-6">
                    <div className="group relative">
                       <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground mb-3 block px-1 group-focus-within:text-primary transition-colors">Protocol: Email</label>
                       <div className="relative">
                          <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-primary transition-colors" />
                          <Input
                            id="email"
                            type="email"
                            placeholder="OPERATOR_EMAIL@GMAIL.COM"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            className="bg-white/5 border-white/5 h-16 pl-14 text-white placeholder:text-white/10 focus:border-primary/50 focus:bg-white/10 transition-all rounded-2xl font-bold tracking-tight"
                          />
                       </div>
                    </div>

                     <div className="group relative">
                        <div className="flex justify-between items-center mb-3">
                           <label className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground block px-1 group-focus-within:text-primary transition-colors">Credential: Password</label>
                           <Link href="/auth/forgot-password"  className="text-[9px] font-black uppercase tracking-widest text-primary/50 hover:text-primary transition-colors">დაგავიწყდათ პაროლი?</Link>
                        </div>
                        <div className="relative">
                           <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-primary transition-colors" />
                           <Input
                             id="password"
                             type="password"
                             placeholder="••••••••"
                             required
                             value={password}
                             onChange={(e) => setPassword(e.target.value)}
                             autoComplete="current-password"
                             className="bg-white/5 border-white/5 h-16 pl-14 text-white placeholder:text-white/10 focus:border-primary/50 focus:bg-white/10 transition-all rounded-2xl font-bold tracking-tight"
                           />
                        </div>
                     </div>
                 </div>

                 {(error || errFromUrl) && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-bold animate-reveal">
                       {error || (errFromUrl === 'Invalid_Code' ? 'ბმული არასწორია' : errFromUrl)}
                    </div>
                 )}

                 {msgFromUrl && (
                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-sm font-bold animate-reveal">
                       {msgFromUrl === 'Password_Reset_Success' ? 'პაროლი წარმატებით შეიცვალა' : msgFromUrl}
                    </div>
                 )}

                 <Button 
                    type="submit" 
                    variant="premium"
                    className="w-full h-16 text-lg group" 
                    disabled={isLoading}
                 >
                    {isLoading ? (
                       <span className="flex items-center gap-3">
                          <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                          Authorizing...
                       </span>
                    ) : (
                       <span className="flex items-center gap-3">
                          Access Account
                          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                       </span>
                    )}
                 </Button>

                 <div className="relative flex items-center justify-center my-6">
                    <div className="border-t border-white/10 w-full" />
                    <span className="bg-[#0f172a] px-3 text-[10px] font-black uppercase tracking-widest text-muted-foreground whitespace-nowrap">
                       ან გაგრძელება
                    </span>
                    <div className="border-t border-white/10 w-full" />
                 </div>

                 <Button
                    type="button"
                    onClick={handleDiscordAuth}
                    disabled={isLoading}
                    className="w-full h-16 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold text-base rounded-2xl transition-all shadow-lg hover:shadow-[#5865F2]/20 flex items-center justify-center gap-3 group"
                 >
                    <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                       <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z"/>
                    </svg>
                    <span>Discord-ით შესვლა</span>
                 </Button>

                 <div className="text-center pt-4">
                    <p className="text-sm text-muted-foreground font-light">
                       არ გაქვთ ანგარიში?{" "}
                       <Link href="/auth/register" className="text-primary font-black uppercase tracking-widest text-[10px] ml-2 hover:underline underline-offset-4">
                          რეგისტრაცია
                       </Link>
                    </p>
                 </div>
              </form>
           </div>
        </div>
        
        <div className="mt-12 text-center opacity-30">
           <div className="text-[8px] font-black uppercase tracking-[0.5em] text-muted-foreground">PUBG SCRIM ARENA // AUTH_SUBSYSTEM_V2.0</div>
        </div>
      </div>
    </div>
  )
}
