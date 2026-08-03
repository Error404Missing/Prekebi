"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { createBrowserClient } from "@/lib/supabase/client"
import { Crown, Star, Sparkles, Clock, X, Wallet, Flame, Zap, Trophy, CheckCircle2, Shield, RefreshCw, Grid } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { LuxuryToast, ToastType } from "@/components/ui/luxury-toast"

type Reward = {
  id: string
  name: string
  description: string
  color: string
  bgColor: string
  borderColor: string
  icon: any
  days: number
  probability: number
  rarity: "common" | "rare" | "epic" | "legendary"
}

type CaseConfig = {
  id: string
  name: string
  price: number
  description: string
  themeColor: string
  rewards: Reward[]
}

// Custom 3D Glowing Metallic Chest Component
function CaseChestGraphic({ type, className = "w-28 h-28" }: { type: string; className?: string }) {
  if (type === "free") {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-cyan-600/40 via-blue-400/20 to-indigo-600/40 blur-xl animate-pulse" />
        <div className="relative w-full h-full rounded-3xl bg-gradient-to-br from-cyan-500/25 via-blue-600/10 to-black/80 border-2 border-cyan-400/60 p-4 shadow-[0_0_30px_rgba(6,182,212,0.35)] flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)]">
            <Sparkles className="w-6 h-6 text-cyan-300 animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <span className="text-[9px] font-black uppercase tracking-widest text-cyan-300 mt-2 italic">MYSTERY</span>
        </div>
      </div>
    )
  }

  if (type === "starter") {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-emerald-600/40 via-teal-400/20 to-emerald-800/40 blur-xl animate-pulse" />
        <div className="relative w-full h-full rounded-3xl bg-gradient-to-br from-emerald-500/25 via-teal-600/10 to-black/80 border-2 border-emerald-400/60 p-4 shadow-[0_0_30px_rgba(16,185,129,0.35)] flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.5)]">
            <Zap className="w-6 h-6 text-emerald-300 animate-bounce" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-widest text-emerald-300 mt-2 italic">STARTER</span>
        </div>
      </div>
    )
  }

  if (type === "pro") {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-purple-600/40 via-pink-400/20 to-indigo-800/40 blur-xl animate-pulse" />
        <div className="relative w-full h-full rounded-3xl bg-gradient-to-br from-purple-500/25 via-fuchsia-600/10 to-black/80 border-2 border-purple-400/60 p-4 shadow-[0_0_30px_rgba(168,85,247,0.4)] flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-400/50 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.5)]">
            <Trophy className="w-6 h-6 text-purple-300 animate-pulse-glow" />
          </div>
          <span className="text-[9px] font-black uppercase tracking-widest text-purple-300 mt-2 italic">PRO VAULT</span>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-amber-500/50 via-yellow-300/30 to-amber-700/50 blur-2xl animate-pulse" />
      <div className="relative w-full h-full rounded-3xl bg-gradient-to-br from-amber-500/30 via-yellow-500/15 to-black/90 border-2 border-amber-400 p-4 shadow-[0_0_40px_rgba(245,158,11,0.5)] flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-xl bg-amber-500/30 border border-amber-300/70 flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.6)]">
          <Crown className="w-7 h-7 text-amber-300 animate-pulse" />
        </div>
        <span className="text-[9px] font-black uppercase tracking-widest text-amber-300 mt-2 italic">SOVEREIGN</span>
      </div>
    </div>
  )
}

// Updated lowered probability configs (Harder to win)
const casesData: CaseConfig[] = [
  {
    id: "free",
    name: "Mystery Case",
    price: 0,
    themeColor: "primary",
    description: "უფასო 2 კვირაში ერთხელ",
    rewards: [
      { id: "nothing", name: "ცარიელი", description: "იღბალი შემდეგ ჯერზე!", color: "text-slate-400", bgColor: "bg-slate-800/60", borderColor: "border-slate-600", icon: X, days: 0, probability: 85, rarity: "common" },
      { id: "vip_1_day", name: "1 დღიანი VIP", description: "VIP სტატუსი 24 საათით", color: "text-emerald-400", bgColor: "bg-emerald-950/60", borderColor: "border-emerald-500", icon: Star, days: 1, probability: 10, rarity: "rare" },
      { id: "vip_3_days", name: "3 დღიანი VIP", description: "VIP სტატუსი 3 დღით", color: "text-cyan-400", bgColor: "bg-cyan-950/60", borderColor: "border-cyan-500", icon: Sparkles, days: 3, probability: 4, rarity: "epic" },
      { id: "vip_1_week", name: "1 კვირიანი VIP", description: "VIP სტატუსი 7 დღით", color: "text-amber-400", bgColor: "bg-amber-950/60", borderColor: "border-amber-500", icon: Crown, days: 7, probability: 1, rarity: "legendary" },
    ]
  },
  {
    id: "starter",
    name: "Starter Case",
    price: 3,
    themeColor: "emerald-400", 
    description: "3 ₾ • უკეთესი შანსები",
    rewards: [
      { id: "nothing", name: "ცარიელი", description: "იღბალი შემდეგ ჯერზე!", color: "text-slate-400", bgColor: "bg-slate-800/60", borderColor: "border-slate-600", icon: X, days: 0, probability: 78, rarity: "common" },
      { id: "vip_3_days", name: "3 დღიანი VIP", description: "VIP სტატუსი 3 დღით", color: "text-cyan-400", bgColor: "bg-cyan-950/60", borderColor: "border-cyan-500", icon: Sparkles, days: 3, probability: 15, rarity: "rare" },
      { id: "vip_1_week", name: "1 კვირიანი VIP", description: "VIP სტატუსი 7 დღით", color: "text-amber-400", bgColor: "bg-amber-950/60", borderColor: "border-amber-500", icon: Crown, days: 7, probability: 5, rarity: "epic" },
      { id: "vip_2_weeks", name: "2 კვირიანი VIP", description: "VIP სტატუსი 14 დღით", color: "text-purple-400", bgColor: "bg-purple-950/60", borderColor: "border-purple-500", icon: Crown, days: 14, probability: 2, rarity: "legendary" },
    ]
  },
  {
    id: "pro",
    name: "Pro Case",
    price: 5,
    themeColor: "purple-400", 
    description: "5 ₾ • მაღალი მოგება",
    rewards: [
      { id: "nothing", name: "ცარიელი", description: "იღბალი შემდეგ ჯერზე!", color: "text-slate-400", bgColor: "bg-slate-800/60", borderColor: "border-slate-600", icon: X, days: 0, probability: 75, rarity: "common" },
      { id: "vip_1_week", name: "1 კვირიანი VIP", description: "VIP სტატუსი 7 დღით", color: "text-amber-400", bgColor: "bg-amber-950/60", borderColor: "border-amber-500", icon: Crown, days: 7, probability: 15, rarity: "rare" },
      { id: "vip_2_weeks", name: "2 კვირიანი VIP", description: "VIP სტატუსი 14 დღით", color: "text-purple-400", bgColor: "bg-purple-950/60", borderColor: "border-purple-500", icon: Crown, days: 14, probability: 7, rarity: "epic" },
      { id: "vip_1_month", name: "1 თვიანი VIP", description: "VIP სტატუსი 30 დღით", color: "text-rose-400", bgColor: "bg-rose-950/60", borderColor: "border-rose-500", icon: Crown, days: 30, probability: 3, rarity: "legendary" },
    ]
  },
  {
    id: "elite",
    name: "Elite Case",
    price: 7,
    themeColor: "amber-400", 
    description: "7 ₾ • ლეგენდარული",
    rewards: [
      { id: "nothing", name: "ცარიელი", description: "იღბალი შემდეგ ჯერზე!", color: "text-slate-400", bgColor: "bg-slate-800/60", borderColor: "border-slate-600", icon: X, days: 0, probability: 70, rarity: "common" },
      { id: "vip_2_weeks", name: "2 კვირიანი VIP", description: "VIP სტატუსი 14 დღით", color: "text-purple-400", bgColor: "bg-purple-950/60", borderColor: "border-purple-500", icon: Crown, days: 14, probability: 18, rarity: "rare" },
      { id: "vip_1_month", name: "1 თვიანი VIP", description: "VIP სტატუსი 30 დღით", color: "text-rose-400", bgColor: "bg-rose-950/60", borderColor: "border-rose-500", icon: Crown, days: 30, probability: 9, rarity: "epic" },
      { id: "vip_1_year", name: "1 წლიანი VIP", description: "VIP სტატუსი 365 დღით", color: "text-amber-300", bgColor: "bg-amber-950/80", borderColor: "border-amber-400", icon: Crown, days: 365, probability: 3, rarity: "legendary" },
    ]
  }
]

// Web Audio API Synthesizers
const playTickSound = () => {
  if (typeof window === "undefined") return
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "triangle"
    osc.frequency.setValueAtTime(500, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.03)
    gain.gain.setValueAtTime(0.12, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.03)
  } catch (e) {}
}

const playFlipSound = () => {
  if (typeof window === "undefined") return
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(320, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(750, ctx.currentTime + 0.07)
    gain.gain.setValueAtTime(0.15, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.07)
  } catch (e) {}
}

const playWinSound = () => {
  if (typeof window === "undefined") return
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const notes = [523.25, 659.25, 783.99, 1046.50]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "sine"
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.08)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.4)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(ctx.currentTime + i * 0.08)
      osc.stop(ctx.currentTime + i * 0.08 + 0.4)
    })
  } catch (e) {}
}

const getRewardDisplayName = (rewardId: string) => {
  if (rewardId === "vip_1_year") return "1 წლიანი VIP"
  if (rewardId === "vip_1_month") return "1 თვიანი VIP"
  if (rewardId === "vip_2_weeks") return "2 კვირიანი VIP"
  if (rewardId === "vip_1_week") return "1 კვირიანი VIP"
  if (rewardId === "vip_3_days") return "3 დღიანი VIP"
  if (rewardId === "vip_1_day") return "1 დღიანი VIP"
  return "VIP სტატუსი"
}

type TileState = {
  id: number
  isFlipped: boolean
  isWinning: boolean
  rewardName?: string
  rewardDays?: number
  rewardColor?: string
}

export default function CaseOpeningPage() {
  const [activeTab, setActiveTab] = useState<"cases" | "tiles">("cases")
  
  const [user, setUser] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [canOpenFreeCase, setCanOpenFreeCase] = useState(false)
  const [nextOpenTime, setNextOpenTime] = useState<Date | null>(null)
  
  const [selectedCaseId, setSelectedCaseId] = useState<string>("free")
  const [isSpinning, setIsSpinning] = useState(false)
  const [wonReward, setWonReward] = useState<Reward | null>(null)
  const [showWinModal, setShowWinModal] = useState(false)
  const [vipStatus, setVipStatus] = useState<{ vip_until: string } | null>(null)
  const [countdown, setCountdown] = useState("")
  const [toast, setToast] = useState<{ message: string, type: ToastType } | null>(null)
  const [recentDrops, setRecentDrops] = useState<Array<{ id: string; reward: string; opened_at: string; username: string }>>([])

  // Carousel Reel States
  const [reelItems, setReelItems] = useState<Reward[]>([])
  const [translateX, setTranslateX] = useState(0)
  const [isReelTransitioning, setIsReelTransitioning] = useState(false)
  const reelViewportRef = useRef<HTMLDivElement>(null)

  // 5x5 Lucky Matrix Tile Game States
  const [tiles, setTiles] = useState<TileState[]>(() =>
    Array.from({ length: 25 }, (_, i) => ({ id: i, isFlipped: false, isWinning: false }))
  )
  const [tileCost] = useState<number>(3) // 3 GEL per flip
  const [isFlippingTile, setIsFlippingTile] = useState(false)

  const supabase = createBrowserClient()
  const selectedCase = casesData.find(c => c.id === selectedCaseId) || casesData[0]

  useEffect(() => {
    if (!isSpinning) {
      const staticReel = Array.from({ length: 15 }, (_, i) => selectedCase.rewards[i % selectedCase.rewards.length])
      setReelItems(staticReel)
      setTranslateX(0)
      setIsReelTransitioning(false)
    }
  }, [selectedCaseId, isSpinning])

  // Fetch Real Recent Drops
  const fetchRecentDrops = useCallback(async () => {
    try {
      const { data: openings } = await supabase
        .from("case_openings")
        .select("id, reward, opened_at, user_id")
        .order("opened_at", { ascending: false })
        .limit(10)

      if (openings && openings.length > 0) {
        const userIds = [...new Set(openings.map(o => o.user_id).filter(Boolean))]
        let userMap: Record<string, string> = {}
        if (userIds.length > 0) {
          const { data: pData } = await supabase.from("profiles").select("id, username").in("id", userIds)
          pData?.forEach(p => { userMap[p.id] = p.username || "Player" })
        }

        const realDrops = openings
          .filter(o => o.reward !== "nothing")
          .map(o => ({
            id: o.id,
            reward: getRewardDisplayName(o.reward),
            opened_at: o.opened_at,
            username: userMap[o.user_id] || "Player"
          }))

        if (realDrops.length > 0) {
          setRecentDrops(realDrops)
        }
      }
    } catch (e) {
      console.warn("Could not fetch real case openings:", e)
    }
  }, [supabase])

  const checkCanOpenFreeCase = useCallback(async (userId: string) => {
    try {
      const { data: lastOpen, error } = await supabase
        .from("case_openings")
        .select("opened_at")
        .eq("user_id", userId)
        .order("opened_at", { ascending: false })
        .limit(1)
        .single()

      if (error && error.code === 'PGRST116') {
        setCanOpenFreeCase(true)
        setNextOpenTime(null)
        return
      }

      if (!lastOpen) {
        setCanOpenFreeCase(true)
        setNextOpenTime(null)
        return
      }

      const lastOpenDate = new Date(lastOpen.opened_at)
      const twoWeeksLater = new Date(lastOpenDate.getTime() + 14 * 24 * 60 * 60 * 1000)
      const now = new Date()

      if (now >= twoWeeksLater) {
        setCanOpenFreeCase(true)
        setNextOpenTime(null)
      } else {
        setCanOpenFreeCase(false)
        setNextOpenTime(twoWeeksLater)
      }
    } catch (err) {
      setCanOpenFreeCase(true)
      setNextOpenTime(null)
    }
  }, [supabase])

  const fetchVipStatus = useCallback(async (userId: string) => {
    try {
      const { data } = await supabase.from("user_vip_status").select("vip_until").eq("user_id", userId).maybeSingle()
      if (data && data.vip_until && new Date(data.vip_until) > new Date()) {
        setVipStatus(data)
      } else {
        setVipStatus(null)
      }
    } catch (e) {
      setVipStatus(null)
    }
  }, [supabase])

  const fetchUserProfile = useCallback(async (userId: string) => {
    try {
      const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle()
      setUserProfile(data)
    } catch (e) {}
  }, [supabase])

  useEffect(() => {
    async function checkUser() {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      if (user) {
        await checkCanOpenFreeCase(user.id)
        await fetchVipStatus(user.id)
        await fetchUserProfile(user.id)
      }

      await fetchRecentDrops()
      setLoading(false)
    }

    checkUser()
  }, [supabase, checkCanOpenFreeCase, fetchVipStatus, fetchUserProfile, fetchRecentDrops])

  useEffect(() => {
    if (!nextOpenTime) return

    const interval = setInterval(() => {
      const now = new Date()
      const diff = nextOpenTime.getTime() - now.getTime()

      if (diff <= 0) {
        setCanOpenFreeCase(true)
        setNextOpenTime(null)
        setCountdown("")
        return
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)

      setCountdown(`${days}d ${hours}h ${minutes}m ${seconds}s`)
    }, 1000)

    return () => clearInterval(interval)
  }, [nextOpenTime])

  const getRandomReward = (rewardsPool: Reward[]): Reward => {
    const random = Math.random() * 100
    let cumulative = 0

    for (const reward of rewardsPool) {
      cumulative += reward.probability
      if (random <= cumulative) {
        return reward
      }
    }

    return rewardsPool[0]
  }

  // Handle CS:GO Case Opening
  const handleOpenCase = async () => {
    if (!user || isSpinning) return

    if (selectedCase.price > 0) {
       if (!userProfile || (userProfile.balance || 0) < selectedCase.price) {
          setToast({ message: "არასაკმარისი ბალანსი!", type: 'error' })
          return
       }
    } else {
       if (!canOpenFreeCase) {
          setToast({ message: "უფასო ქეისი ჯერ არ არის ხელმისაწვდომი", type: 'error' })
          return
       }
    }

    setIsSpinning(true)
    setShowWinModal(false)
    setWonReward(null)

    const finalReward = getRandomReward(selectedCase.rewards)
    
    const sequence: Reward[] = []
    for (let i = 0; i < 55; i++) {
      if (i === 45) {
        sequence.push(finalReward)
      } else {
        const rand = selectedCase.rewards[Math.floor(Math.random() * selectedCase.rewards.length)]
        sequence.push(rand)
      }
    }

    setReelItems(sequence)
    setTranslateX(0)
    setIsReelTransitioning(false)

    try {
      if (selectedCase.price > 0) {
        let success = false

        try {
          const { data: rpcResult, error: rpcError } = await supabase.rpc('deduct_balance', {
            user_id: user.id,
            amount: selectedCase.price
          })

          if (!rpcError && rpcResult !== false) {
            success = true
          }
        } catch (err) {
          console.warn("RPC deduct_balance exception:", err)
        }

        if (!success) {
          const currentBal = Number(userProfile.balance || 0)
          if (currentBal < selectedCase.price) {
            setToast({ message: "არასაკმარისი ბალანსი!", type: 'error' })
            setIsSpinning(false)
            return
          }

          const newBalance = Number((currentBal - selectedCase.price).toFixed(2))
          const { error: updateError } = await supabase
            .from("profiles")
            .update({ balance: newBalance })
            .eq("id", user.id)

          if (updateError) {
            setToast({ message: "ბალანსის ჩამოჭრა ვერ მოხერხდა", type: 'error' })
            setIsSpinning(false)
            return
          }
        }
        
        setUserProfile((prev: any) => ({ ...prev, balance: (prev.balance || 0) - selectedCase.price }))
      }

      await supabase.from("case_openings").insert({
        user_id: user.id,
        reward: finalReward.id,
      })

      await supabase.from("logs").insert({
        user_id: user.id,
        action: `ქეისის გახსნა: ${selectedCase.name}`,
        entity_type: "case",
        details: { case_name: selectedCase.name, price: selectedCase.price, reward: finalReward.name, reward_days: finalReward.days }
      })

      if (selectedCase.price === 0) {
        setCanOpenFreeCase(false)
        setNextOpenTime(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000))
      }

      setTimeout(() => {
        setIsReelTransitioning(true)
        const containerWidth = reelViewportRef.current?.offsetWidth || 800
        const itemWidth = 152
        const randomOffset = Math.floor(Math.random() * 60) - 30
        const targetX = -(45 * itemWidth - (containerWidth / 2 - 76)) + randomOffset

        setTranslateX(targetX)

        let tickInterval = setInterval(() => {
          playTickSound()
        }, 120)

        setTimeout(() => {
          clearInterval(tickInterval)
        }, 3500)

        setTimeout(() => {
          setIsSpinning(false)
          setWonReward(finalReward)
          setShowWinModal(true)
          playWinSound()
          fetchRecentDrops()

          if (finalReward.days > 0) {
            updateVipStatus(finalReward)
          }
        }, 5200)
      }, 100)

    } catch (err) {
      console.error("Unexpected error:", err)
      setIsSpinning(false)
    }
  }

  // Handle 5x5 Matrix Tile Flip Game
  const handleTileFlip = async (tileId: number) => {
    if (!user || isFlippingTile) return
    const targetTile = tiles.find(t => t.id === tileId)
    if (targetTile?.isFlipped) return

    if (!userProfile || (userProfile.balance || 0) < tileCost) {
       setToast({ message: `არასაკმარისი ბალანსი! 1 ბარათი = ${tileCost} ₾`, type: 'error' })
       return
    }

    setIsFlippingTile(true)
    playFlipSound()

    // Low winning odds for 5x5 Tile Flip: 12% total VIP chance, 88% Miss
    const winRoll = Math.random() * 100
    let isWin = false
    let rewardObj: Reward | null = null

    if (winRoll <= 12) {
      isWin = true
      // Pick a VIP reward tier
      if (winRoll <= 1) {
        rewardObj = { id: "vip_1_month", name: "1 თვიანი VIP", description: "30 დღე", color: "text-amber-400", bgColor: "bg-amber-950", borderColor: "border-amber-400", icon: Crown, days: 30, probability: 1, rarity: "legendary" }
      } else if (winRoll <= 4) {
        rewardObj = { id: "vip_1_week", name: "1 კვირიანი VIP", description: "7 დღე", color: "text-purple-400", bgColor: "bg-purple-950", borderColor: "border-purple-400", icon: Crown, days: 7, probability: 3, rarity: "epic" }
      } else {
        rewardObj = { id: "vip_3_days", name: "3 დღიანი VIP", description: "3 დღე", color: "text-cyan-400", bgColor: "bg-cyan-950", borderColor: "border-cyan-400", icon: Sparkles, days: 3, probability: 8, rarity: "rare" }
      }
    }

    try {
      // Deduct balance using deduct_balance RPC
      let success = false
      try {
        const { data: rpcResult, error: rpcError } = await supabase.rpc('deduct_balance', {
          user_id: user.id,
          amount: tileCost
        })

        if (!rpcError && rpcResult !== false) {
          success = true
        }
      } catch (err) {
        console.warn("RPC deduct_balance exception:", err)
      }

      if (!success) {
        const currentBal = Number(userProfile.balance || 0)
        if (currentBal < tileCost) {
          setToast({ message: "არასაკმარისი ბალანსი!", type: 'error' })
          setIsFlippingTile(false)
          return
        }

        const newBal = Number((currentBal - tileCost).toFixed(2))
        const { error: updateError } = await supabase
          .from("profiles")
          .update({ balance: newBal })
          .eq("id", user.id)

        if (updateError) {
          setToast({ message: "ბალანსის ჩამოჭრა ვერ მოხერხდა", type: 'error' })
          setIsFlippingTile(false)
          return
        }
      }

      setUserProfile((prev: any) => ({ ...prev, balance: (prev.balance || 0) - tileCost }))

      if (isWin && rewardObj) {
        await supabase.from("case_openings").insert({
          user_id: user.id,
          reward: rewardObj.id,
        })
        await updateVipStatus(rewardObj)
        setWonReward(rewardObj)
        setShowWinModal(true)
        playWinSound()
        fetchRecentDrops()
      } else {
        await supabase.from("case_openings").insert({
          user_id: user.id,
          reward: "nothing",
        })
      }

      setTiles(prev => prev.map(t => t.id === tileId ? {
        ...t,
        isFlipped: true,
        isWinning: isWin,
        rewardName: isWin && rewardObj ? rewardObj.name : "ცარიელი",
        rewardDays: isWin && rewardObj ? rewardObj.days : 0,
        rewardColor: isWin && rewardObj ? rewardObj.color : "text-slate-400"
      } : t))

    } catch (err) {
      console.error("Tile flip error:", err)
    } finally {
      setIsFlippingTile(false)
    }
  }

  const handleResetTiles = () => {
    setTiles(Array.from({ length: 25 }, (_, i) => ({ id: i, isFlipped: false, isWinning: false })))
    setToast({ message: "ბარათების დაფა განახლდა!", type: 'info' })
  }

  const updateVipStatus = async (reward: Reward) => {
    if (!user) return
    try {
      const { data: existingVip } = await supabase
        .from("user_vip_status")
        .select("vip_until")
        .eq("user_id", user.id)
        .maybeSingle()

      let newVipUntil: Date
      if (existingVip && existingVip.vip_until && new Date(existingVip.vip_until) > new Date()) {
        newVipUntil = new Date(new Date(existingVip.vip_until).getTime() + reward.days * 24 * 60 * 60 * 1000)
      } else {
        newVipUntil = new Date(Date.now() + reward.days * 24 * 60 * 60 * 1000)
      }

      await supabase.from("user_vip_status").upsert({
        user_id: user.id,
        vip_until: newVipUntil.toISOString(),
        updated_at: new Date().toISOString(),
      })

      setVipStatus({ vip_until: newVipUntil.toISOString() })
    } catch (err) {
      console.error("Error in updateVipStatus:", err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="glass-card p-12 max-w-md w-full text-center animate-reveal border-amber-500/30">
            <CaseChestGraphic type="free" className="w-32 h-32 mx-auto mb-6" />
            <h2 className="text-3xl font-black text-white italic mb-4 uppercase tracking-tighter">CASE OPENING</h2>
            <p className="text-slate-400 font-light mb-8 text-base">გთხოვთ გაიაროთ ავტორიზაცია ქეისების გასახსნელად</p>
            <Button asChild className="btn-gold w-full py-4 text-base font-black italic">
              <Link href="/auth/login">შესვლა</Link>
            </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-28 sm:py-32 px-4 overflow-hidden relative selection:bg-amber-500/30">
      {toast && <LuxuryToast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      {/* Real Database Recent Drops Ticker Bar */}
      <div className="max-w-7xl mx-auto mb-8 overflow-hidden glass-darker border border-white/10 rounded-2xl p-2.5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-widest italic border border-amber-500/30 flex-shrink-0">
            <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" /> RECENT DROPS
          </div>
          <div className="flex items-center gap-4 overflow-x-auto no-scrollbar text-xs font-bold text-slate-300 whitespace-nowrap italic">
            {recentDrops && recentDrops.length > 0 ? (
              recentDrops.map((drop) => (
                <span key={drop.id} className="flex items-center gap-1.5 text-amber-300 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/20">
                  <Crown className="w-3.5 h-3.5 text-amber-400" /> <span className="text-white font-black">{drop.username}</span> მოიგო <span className="text-amber-300 font-black">{drop.reward}</span>
                </span>
              ))
            ) : (
              <span className="text-slate-400 text-xs italic">ბოლო მოგებები გამოჩნდება აქ live რეჟიმში...</span>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-6xl">
        {/* Header & Balance Banner */}
        <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-6 animate-reveal">
          <div>
            <h1 className="text-4xl sm:text-7xl font-black mb-2 text-white tracking-tighter italic uppercase">
              ARENA <span className="text-gradient-gold">CASES & MATRIX</span>
            </h1>
            <p className="text-slate-400 font-black tracking-widest uppercase text-xs italic">გამოცადე იღბალი ქეისებში ან 5x5 ბარათების ამოტრიალებაში!</p>
          </div>
          
          {userProfile && (
             <div className="glass-card-gold px-7 py-3.5 flex items-center gap-4 border-amber-500/30 group">
                <div className="w-11 h-11 bg-amber-500/20 rounded-xl flex items-center justify-center text-amber-300 group-hover:scale-110 transition-transform">
                   <Wallet className="w-5 h-5" />
                </div>
                <div>
                   <div className="text-[9px] font-black uppercase text-amber-300/60 tracking-widest italic">ბალანსი</div>
                   <div className="text-2xl font-black text-white italic">{userProfile.balance || 0} ₾</div>
                </div>
             </div>
          )}
        </div>

        {/* Dual Mode Switcher Tabs */}
        <div className="flex justify-center mb-12">
          <div className="glass-darker p-1.5 rounded-2xl border border-white/15 flex items-center gap-2 max-w-md w-full shadow-2xl">
            <button
              onClick={() => setActiveTab("cases")}
              className={`flex-1 py-3 px-5 rounded-xl font-black text-xs uppercase tracking-widest italic transition-all duration-300 flex items-center justify-center gap-2 ${
                activeTab === "cases"
                  ? "bg-amber-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.5)] scale-105"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Gift className="w-4 h-4" />
              CS:GO CASES
            </button>
            <button
              onClick={() => setActiveTab("tiles")}
              className={`flex-1 py-3 px-5 rounded-xl font-black text-xs uppercase tracking-widest italic transition-all duration-300 flex items-center justify-center gap-2 ${
                activeTab === "tiles"
                  ? "bg-cyan-500 text-black shadow-[0_0_20px_rgba(6,182,212,0.5)] scale-105"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Grid className="w-4 h-4" />
              5x5 LUCKY TILES
            </button>
          </div>
        </div>

        {/* MODE 1: CS:GO CASE OPENING */}
        {activeTab === "cases" && (
          <div className="animate-reveal">
            {/* 3D Case Chest Selection Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-14">
               {casesData.map(c => {
                 const isSelected = selectedCaseId === c.id
                 
                 return (
                   <button
                      key={c.id}
                      disabled={isSpinning}
                      onClick={() => {
                         setSelectedCaseId(c.id)
                         setShowWinModal(false)
                         setWonReward(null)
                      }}
                      className={`relative p-5 rounded-3xl border transition-all duration-300 flex flex-col items-center gap-3 group overflow-hidden active:scale-95 ${
                         isSelected 
                         ? `border-amber-400 bg-amber-500/15 scale-105 shadow-[0_0_40px_rgba(245,158,11,0.35)]` 
                         : `border-white/10 bg-black/50 hover:bg-white/5 hover:border-white/20 opacity-70 hover:opacity-100`
                      }`}
                   >
                      <CaseChestGraphic type={c.id} className="w-24 h-24 group-hover:scale-110 transition-transform duration-300" />
                      
                      <div className="text-center mt-1">
                         <h3 className={`font-black uppercase tracking-tight italic text-base ${isSelected ? `text-amber-400` : 'text-white'}`}>{c.name}</h3>
                         <span className={`text-[10px] font-black uppercase tracking-widest ${isSelected ? 'text-white' : 'text-slate-400'}`}>
                            {c.price === 0 ? 'FREE' : `${c.price} GEL`}
                         </span>
                      </div>
                   </button>
                 )
               })}
            </div>

            {/* CS:GO Casino Horizontal Rolling Reel */}
            <div className="relative mb-14">
              <div className="max-w-4xl mx-auto">
                 <div className="relative">
                    {/* Pointer Line */}
                    <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-1 bg-amber-400 z-30 shadow-[0_0_20px_#f59e0b] pointer-events-none" />
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 border-x-8 border-x-transparent border-t-8 border-t-amber-400 z-30 pointer-events-none" />
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 border-x-8 border-x-transparent border-b-8 border-b-amber-400 z-30 pointer-events-none" />

                    {/* Outer Frame Glow */}
                    <div className={`absolute -inset-1 bg-gradient-to-r from-amber-500 via-purple-500 to-amber-500 rounded-3xl blur-xl opacity-30 ${isSpinning ? 'animate-pulse' : ''}`} />

                    {/* Reel Viewport Container */}
                    <div 
                      ref={reelViewportRef}
                      className="glass-darker p-4 rounded-3xl border-2 border-amber-500/40 relative overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.9)]"
                    >
                      <div 
                        className="flex gap-3 transition-transform"
                        style={{
                          transform: `translateX(${translateX}px)`,
                          transitionDuration: isReelTransitioning ? '5200ms' : '0ms',
                          transitionTimingFunction: 'cubic-bezier(0.08, 0.85, 0.15, 1)'
                        }}
                      >
                        {reelItems.map((reward, index) => {
                          const rarityBorder = 
                            reward.rarity === "legendary" ? "border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.5)]" :
                            reward.rarity === "epic" ? "border-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.4)]" :
                            reward.rarity === "rare" ? "border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)]" :
                            "border-slate-700 opacity-60"

                          return (
                            <div
                              key={index}
                              className={`w-[140px] h-[170px] flex-shrink-0 rounded-2xl glass p-3 border-2 ${rarityBorder} flex flex-col items-center justify-center text-center relative overflow-hidden bg-gradient-to-b from-white/10 via-black/40 to-black/80`}
                            >
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${reward.bgColor}`}>
                                 {reward.days > 0 ? <Crown className={`w-7 h-7 ${reward.color}`} /> : <X className="w-6 h-6 text-slate-400" />}
                              </div>
                              <div className={`text-xs font-black uppercase italic tracking-tight ${reward.color}`}>
                                 {reward.name}
                              </div>
                              <div className="text-[8px] font-black uppercase tracking-widest text-slate-400 mt-1">
                                 {reward.rarity}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                 </div>
              </div>

              {/* Action Button & Cooldown */}
              <div className="text-center mt-10 flex flex-col items-center">
                 {selectedCase.price === 0 && !canOpenFreeCase ? (
                    <div className="glass-card p-6 sm:p-8 inline-block border-amber-500/20">
                       <div className="flex flex-col sm:flex-row items-center gap-5">
                          <div className="w-12 h-12 rounded-2xl glass border border-white/15 flex items-center justify-center">
                             <Clock className="w-6 h-6 text-amber-400 animate-pulse" />
                          </div>
                          <div className="text-left">
                             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">შემდეგი უფასო გახსნა</div>
                             <div className="text-2xl sm:text-3xl font-black text-white italic tracking-tight">{countdown}</div>
                          </div>
                       </div>
                    </div>
                 ) : (
                    <Button
                      onClick={handleOpenCase}
                      disabled={isSpinning || (selectedCase.price > 0 && (!userProfile || (userProfile?.balance || 0) < selectedCase.price))}
                      className="btn-gold h-16 sm:h-20 px-12 sm:px-16 text-xl sm:text-2xl group relative overflow-hidden font-black italic uppercase tracking-widest rounded-3xl disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSpinning ? 'რულეტკა ტრიალებს...' : `გახსენი (${selectedCase.price === 0 ? 'FREE' : `${selectedCase.price} ₾`})`}
                    </Button>
                 )}

                 {selectedCase.price > 0 && userProfile && (userProfile?.balance || 0) < selectedCase.price && !isSpinning && (
                    <div className="mt-6 text-red-400 font-black uppercase tracking-widest text-xs italic animate-pulse">
                       არასაკმარისი ბალანსი. (მიმდინარე: {userProfile.balance || 0} ₾)
                    </div>
                 )}
              </div>
            </div>

            {/* Probabilities & Drop Chances Grid */}
            <div className="mt-20">
               <h3 className="text-2xl font-black text-white italic tracking-tighter uppercase mb-8 text-center">ალბათობები / Case Odds</h3>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                   {selectedCase.rewards.map((reward, idx) => (
                     <div
                       key={reward.id}
                       className="glass-card p-6 text-center group border-white/10 hover:scale-105 transition-all"
                     >
                       <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl glass border border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform ${reward.bgColor}`}>
                          {reward.days > 0 ? <Crown className={`w-7 h-7 ${reward.color}`} /> : <X className="w-6 h-6 text-slate-400" />}
                       </div>
                       <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{reward.probability}% CHANCE</div>
                       <div className={`text-base font-black italic tracking-tight ${reward.color}`}>{reward.name}</div>
                     </div>
                   ))}
               </div>
            </div>
          </div>
        )}

        {/* MODE 2: 5x5 LUCKY TILES MATRIX GAME */}
        {activeTab === "tiles" && (
          <div className="animate-reveal max-w-3xl mx-auto text-center">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-black uppercase tracking-widest mb-3 border border-cyan-500/30">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> 5x5 VIP MATRIX GAME
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-white italic uppercase tracking-tighter">
                ამოატრიალე <span className="text-gradient-cyan">ბარათი</span>
              </h2>
              <p className="text-slate-400 font-light text-sm italic mt-2">
                აირჩიე ნებისმიერი ბარათი 5x5 ბადეში. 1 ამოტრიალება = {tileCost} ₾
              </p>
            </div>

            {/* 5x5 Grid Container */}
            <div className="p-6 sm:p-8 glass-darker border-2 border-cyan-500/30 rounded-3xl shadow-[0_0_60px_rgba(6,182,212,0.15)] mb-8">
              <div className="grid grid-cols-5 gap-3 sm:gap-4 aspect-square max-w-lg mx-auto">
                {tiles.map((tile) => (
                  <button
                    key={tile.id}
                    disabled={tile.isFlipped || isFlippingTile}
                    onClick={() => handleTileFlip(tile.id)}
                    className={`relative w-full h-full rounded-2xl sm:rounded-3xl border transition-all duration-500 flex flex-col items-center justify-center p-2 group [perspective:1000px] ${
                      tile.isFlipped
                        ? tile.isWinning
                          ? "bg-amber-500/20 border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.5)] scale-105"
                          : "bg-slate-900/90 border-red-500/30 opacity-70"
                        : "bg-[#161c2e] border-white/10 hover:border-cyan-400/60 hover:bg-cyan-500/10 hover:scale-105 active:scale-95 shadow-lg"
                    }`}
                  >
                    {tile.isFlipped ? (
                      <div className="flex flex-col items-center justify-center animate-reveal">
                        {tile.isWinning ? (
                          <>
                            <Crown className="w-6 h-6 sm:w-8 sm:h-8 text-amber-300 mb-1 animate-pulse" />
                            <span className="text-[9px] sm:text-xs font-black uppercase italic tracking-tight text-amber-300">
                              {tile.rewardName}
                            </span>
                          </>
                        ) : (
                          <>
                            <X className="w-6 h-6 sm:w-8 sm:h-8 text-slate-500 mb-1" />
                            <span className="text-[8px] sm:text-[10px] font-bold text-slate-400 uppercase">
                              ცარიელი
                            </span>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center group-hover:scale-110 transition-transform">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 group-hover:text-cyan-300 group-hover:border-cyan-400/40">
                          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 opacity-40 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Reset Board & Info Actions */}
            <div className="flex items-center justify-between gap-4">
              <Button
                onClick={handleResetTiles}
                variant="outline"
                className="h-12 px-6 rounded-2xl glass border-white/15 hover:bg-white/10 text-white font-black text-xs uppercase tracking-widest italic gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                ახალი ბადე / RESET
              </Button>

              <div className="text-right">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block italic">ღირებულება</span>
                <span className="text-lg font-black text-cyan-300 italic">{tileCost} ₾ / flip</span>
              </div>
            </div>
          </div>
        )}

        {/* Victory Celebration Modal */}
        {showWinModal && wonReward && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-2xl animate-reveal">
             <div className="relative glass-card-gold p-8 sm:p-12 max-w-lg w-full text-center border-amber-400/60 shadow-[0_0_100px_rgba(245,158,11,0.5)]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(245,158,11,0.2),transparent_70%)] animate-pulse pointer-events-none" />

                <div className="relative z-10">
                   <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-widest mb-6 border border-amber-500/40">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" /> CONGRATULATIONS!
                   </div>

                   <div className={`w-36 h-36 mx-auto mb-6 rounded-3xl glass border-4 ${wonReward.borderColor} flex items-center justify-center shadow-[0_0_60px_rgba(245,158,11,0.4)] animate-float-subtle`}>
                      {wonReward.days > 0 ? <Crown className={`w-20 h-20 ${wonReward.color}`} /> : <X className="w-16 h-16 text-slate-400" />}
                   </div>

                   <h3 className={`text-3xl sm:text-4xl font-black italic uppercase tracking-tighter mb-2 ${wonReward.color}`}>
                      {wonReward.name}
                   </h3>

                   <p className="text-slate-300 text-sm font-light uppercase tracking-widest mb-8">
                      {wonReward.description}
                   </p>

                   <Button
                      onClick={() => setShowWinModal(false)}
                      className="btn-gold w-full py-4 text-base font-black italic uppercase tracking-widest rounded-2xl"
                   >
                      <CheckCircle2 className="w-5 h-5 mr-2" /> მიღება / გაგრძელება
                   </Button>
                </div>
             </div>
          </div>
        )}

        {/* VIP Status Banner */}
        {vipStatus && (
           <div className="mt-20 mb-10 animate-reveal">
              <div className="glass p-8 rounded-3xl border border-amber-500/30 bg-amber-500/5 flex items-center gap-6 justify-between flex-wrap shadow-xl">
                 <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl glass border border-amber-500/30 flex items-center justify-center shadow-[0_0_30px_rgba(245,158,11,0.2)]">
                       <Crown className="w-7 h-7 text-amber-400 animate-pulse" />
                    </div>
                    <div>
                       <h3 className="text-xl sm:text-2xl font-black text-white italic tracking-tight uppercase">VIP STATUS ACTIVE</h3>
                       <p className="text-slate-400 font-light text-sm">მოქმედებს: <span className="text-white font-bold">{new Date(vipStatus.vip_until).toLocaleDateString("ka-GE")}</span></p>
                    </div>
                 </div>
                 <Badge variant="gold" className="py-2 px-5 text-xs font-black italic tracking-widest">PREMIUM MEMBER</Badge>
              </div>
           </div>
        )}
      </div>
    </div>
  )
}
