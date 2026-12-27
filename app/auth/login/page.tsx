"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ShieldCheck, Zap, Trophy, Users, Loader2, ArrowLeft } from "lucide-react"

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  )
}

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null)
  const [urlError, setUrlError] = useState<string | null>(null)
  const [urlMessage, setUrlMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setUrlError(params.get("error"))
    setUrlMessage(params.get("message"))
  }, [])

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
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Discord ავტორიზაციის შეცდომა")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center px-4 pt-24 pb-32 sm:py-24 relative overflow-hidden">
      <div className="w-full max-w-md relative z-10 animate-reveal">
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-[1.5rem] liquid-icon mb-5">
            <ShieldCheck className="w-8 h-8 text-sky-400" strokeWidth={2} />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2">
            შესვლა <span className="text-gradient-cyan">Arena</span>-ში
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm font-medium">
            ავტორიზაცია ხორციელდება მხოლოდ Discord-ით
          </p>
        </div>

        <div className="ios-glass-card p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-3 gap-2.5 relative z-10">
            {[
              { icon: Zap, label: "სწრაფი", color: "text-amber-300" },
              { icon: Users, label: "გუნდები", color: "text-sky-300" },
              { icon: Trophy, label: "ტურნირები", color: "text-emerald-300" },
            ].map((item, i) => {
              const Icon = item.icon
              return (
                <div key={i} className="ios-pill rounded-2xl py-3 px-2 flex flex-col items-center gap-1.5">
                  <Icon className={`w-4 h-4 ${item.color}`} strokeWidth={2.2} />
                  <span className="text-[10px] font-bold text-slate-300 tracking-wide">{item.label}</span>
                </div>
              )
            })}
          </div>

          {(error || urlError) && (
            <div className="relative z-10 p-3.5 rounded-2xl bg-rose-500/12 border border-rose-500/25 text-rose-300 text-xs font-semibold text-center">
              {error || (urlError === "Invalid_Code" ? "ავტორიზაციის კოდი არასწორია" : urlError)}
            </div>
          )}

          {urlMessage && (
            <div className="relative z-10 p-3.5 rounded-2xl bg-emerald-500/12 border border-emerald-500/25 text-emerald-300 text-xs font-semibold text-center">
              {urlMessage}
            </div>
          )}

          <div className="relative z-10 space-y-3">
            <Button
              type="button"
              onClick={handleDiscordAuth}
              disabled={isLoading}
              className="w-full h-14 rounded-full bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold text-sm sm:text-base transition-all active:scale-[0.97] shadow-[0_14px_36px_-10px_rgba(88,101,242,0.7),inset_0_1px_0_rgba(255,255,255,0.28)] flex items-center justify-center gap-3"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>გადამისამართება...</span>
                </>
              ) : (
                <>
                  <DiscordIcon className="w-5 h-5" />
                  <span>Discord-ით შესვლა</span>
                </>
              )}
            </Button>

            <p className="text-[11px] text-slate-400/90 text-center leading-relaxed px-2">
              შესვლით თქვენი Discord პროფილი და ავატარი ავტომატურად დაუკავშირდება PUBG Arena-ს ანგარიშს.
            </p>
          </div>

          <div className="relative z-10 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-semibold">
            <Link href="/" className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" />
              მთავარი
            </Link>
            <Link href="/auth/register" className="text-sky-400 hover:text-sky-300 transition-colors">
              ახალი ანგარიში
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
