"use client"

import { useState, useEffect } from "react"
import { X, Download, Smartphone, Share, PlusSquare, ChevronDown, Zap, Bell, Maximize2, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export function InstallPrompt() {
   const [show, setShow] = useState(false)
   const [platform, setPlatform] = useState<"ios" | "android" | "desktop">("desktop")
   const [showIOSGuide, setShowIOSGuide] = useState(false)

   useEffect(() => {
      // Don't show if already dismissed or already in standalone mode
      const dismissed = localStorage.getItem("install_prompt_dismissed")
      const isStandalone = window.matchMedia("(display-mode: standalone)").matches || 
                           (window.navigator as any).standalone === true
      
      if (dismissed || isStandalone) return

      // Detect platform
      const ua = navigator.userAgent.toLowerCase()
      const isIOS = /iphone|ipad|ipod/.test(ua)
      const isAndroid = /android/.test(ua)
      const isMobile = isIOS || isAndroid

      if (isIOS) setPlatform("ios")
      else if (isAndroid) setPlatform("android")
      else setPlatform("desktop")

      // Show after 2 seconds (only on mobile or first desktop visit)
      const timer = setTimeout(() => {
         if (isMobile) setShow(true)
         else {
            // On desktop, show only once
            const desktopSeen = localStorage.getItem("install_prompt_desktop_seen")
            if (!desktopSeen) {
               setShow(true)
               localStorage.setItem("install_prompt_desktop_seen", "true")
            }
         }
      }, 2000)

      return () => clearTimeout(timer)
   }, [])

   const handleDismiss = () => {
      setShow(false)
   }

   const handleNeverShow = () => {
      localStorage.setItem("install_prompt_dismissed", "true")
      setShow(false)
   }

   const handleDownloadAPK = () => {
      window.open("/PUBG_Arena_v1.0.apk", "_blank")
      handleDismiss()
   }

   if (!show) return null

   return (
      <>
         {/* Backdrop */}
         <div 
            data-swipe-ignore
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[200] animate-in fade-in duration-300"
            onClick={handleDismiss}
         />

         {/* Modal */}
         <div data-swipe-ignore className="fixed bottom-0 left-0 right-0 z-[201] p-4 pb-safe sm:p-0 sm:flex sm:items-center sm:justify-center sm:inset-0">
            <div className="w-full max-w-md mx-auto ios-glass-card rounded-[2rem] overflow-hidden shadow-2xl shadow-primary/15 animate-in slide-in-from-bottom-10 duration-500">
               
               {/* Header with gradient */}
               <div className="relative p-8 pb-6 text-center overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-primary/5 to-transparent -z-10" />
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-primary/20 rounded-full blur-[80px] -z-10" />
                  
                  <button 
                     onClick={handleDismiss}
                     className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all"
                  >
                     <X className="w-4 h-4" />
                  </button>

                  {/* App Icon */}
                  <div className="w-20 h-20 mx-auto mb-5 rounded-[1.5rem] overflow-hidden border-2 border-white/10 shadow-lg shadow-primary/20">
                     <img src="/icon-512.png" alt="PUBG Arena" className="w-full h-full object-cover" />
                  </div>

                  <h2 className="text-2xl font-black text-white tracking-tight mb-2">
                     PUBG <span className="text-primary italic">ARENA</span>
                  </h2>
                  <p className="text-sm text-white/50 font-light">
                     აპლიკაცია უკეთესი გამოცდილებისთვის
                  </p>
               </div>

               {/* Content */}
               <div className="px-8 pb-8 space-y-4">
                  
                  {/* Features */}
                  <div className="grid grid-cols-3 gap-3 mb-6">
                     {[
                        { icon: Zap, label: "სწრაფი", color: "text-amber-300" },
                        { icon: Bell, label: "შეტყობინებები", color: "text-sky-300" },
                        { icon: Maximize2, label: "სრული ეკრანი", color: "text-emerald-300" },
                     ].map((f, i) => {
                        const Icon = f.icon
                        return (
                           <div key={i} className="flex flex-col items-center gap-2 p-3 rounded-2xl ios-pill">
                              <Icon className={`w-5 h-5 ${f.color}`} />
                              <span className="text-[10px] font-bold text-white/75 uppercase tracking-wider">{f.label}</span>
                           </div>
                        )
                     })}
                  </div>

                  {platform === "android" && (
                     <Button 
                        onClick={handleDownloadAPK}
                        className="w-full h-14 bg-primary hover:bg-primary/90 text-black font-black text-sm rounded-2xl gap-3 group"
                     >
                        <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
                        APK გადმოწერა (Android)
                     </Button>
                  )}

                  {platform === "ios" && (
                     <>
                        <Button 
                           onClick={() => setShowIOSGuide(!showIOSGuide)}
                           className="w-full h-14 bg-white hover:bg-white/90 text-black font-black text-sm rounded-2xl gap-3 group"
                        >
                           <Smartphone className="w-5 h-5" />
                           მთავარ ეკრანზე დამატება
                           <ChevronDown className={`w-4 h-4 transition-transform ${showIOSGuide ? 'rotate-180' : ''}`} />
                        </Button>

                        {showIOSGuide && (
                           <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4 animate-in slide-in-from-top-2 duration-300">
                              <p className="text-[11px] font-bold text-white/40 uppercase tracking-widest text-center">3 მარტივი ნაბიჯი</p>
                              <div className="space-y-3">
                                 <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5">
                                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center shrink-0">
                                       <Share className="w-5 h-5 text-blue-400" />
                                    </div>
                                    <div>
                                       <p className="text-sm font-bold text-white">1. დააჭირე Share ღილაკს</p>
                                       <p className="text-xs text-white/45">ქვემოთ Safari-ს ზოლში (Share)</p>
                                    </div>
                                 </div>
                                 <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5">
                                    <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center shrink-0">
                                       <PlusSquare className="w-5 h-5 text-green-400" />
                                    </div>
                                    <div>
                                       <p className="text-sm font-bold text-white">2. "Add to Home Screen"</p>
                                       <p className="text-xs text-white/40">ჩამოსქროლეთ და აირჩიეთ</p>
                                    </div>
                                 </div>
                                 <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/25 flex items-center justify-center shrink-0">
                                       <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                    </div>
                                    <div>
                                       <p className="text-sm font-bold text-white">3. დააჭირე "Add"</p>
                                       <p className="text-xs text-white/40">აპლიკაცია ეკრანზე გამოჩნდება!</p>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        )}
                     </>
                  )}

                  {platform === "desktop" && (
                     <div className="space-y-3">
                        <Button 
                           onClick={handleDownloadAPK}
                           className="w-full h-14 bg-green-600 hover:bg-green-700 text-white font-black text-sm rounded-2xl gap-3 group"
                        >
                           <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
                           Android APK გადმოწერა
                        </Button>
                        <p className="text-center text-[10px] text-white/30 font-bold uppercase tracking-widest">
                           iOS მომხმარებლებმა Safari-ში გახსენით
                        </p>
                     </div>
                  )}

                  {/* Dismiss options */}
                  <div className="flex items-center justify-between pt-2">
                     <button 
                        onClick={handleNeverShow}
                        className="text-[10px] font-bold text-white/20 uppercase tracking-widest hover:text-white/40 transition-colors"
                     >
                        აღარ მაჩვენო
                     </button>
                     <button 
                        onClick={handleDismiss}
                        className="text-[10px] font-bold text-white/30 uppercase tracking-widest hover:text-white/50 transition-colors"
                     >
                        მოგვიანებით
                     </button>
                  </div>
               </div>
            </div>
         </div>
      </>
   )
}
