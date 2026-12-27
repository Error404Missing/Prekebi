import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Navigation } from "@/components/navigation"
import { SupportChat } from "@/components/support-chat"
import { UserActivity } from "@/components/user-activity"
import { AuthShieldClient } from "@/components/auth-shield-client"
import { PageTransition } from "@/components/motion/page-transition"
import { SwipeNav } from "@/components/motion/swipe-nav"
import { InstallPrompt } from "@/components/install-prompt"
import { Toaster } from "sonner"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#030408",
}

export const metadata: Metadata = {
  title: "ARENA | Cyber-Luxury Scrims",
  description: "ელიტარული PUBG ტურნირები და სკრიმები. შექმენი შენი გუნდი და გახდი ჩემპიონი.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "PUBG Arena",
  },
  icons: {
    icon: "/favicon.png",
    apple: "/icon-512.png",
    shortcut: "/favicon.png",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ka" className="dark">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="PUBG Arena" />
        <link rel="apple-touch-icon" href="/icon-512.png" />
        <meta name="theme-color" content="#030408" />
      </head>
      <body className={`font-sans antialiased bg-background min-h-[100dvh] relative overflow-x-hidden selection:bg-primary/30 selection:text-white`}>
        <div className="fixed inset-0 bg-mesh -z-20 opacity-50 pointer-events-none" />
        {/* ambient aurora light field refracted by Liquid Glass surfaces */}
        <div className="fixed inset-0 -z-20 pointer-events-none overflow-hidden">
          <div className="aurora-layer absolute -top-36 -left-24 w-[78vw] h-[78vw] max-w-[560px] max-h-[560px] rounded-full bg-sky-500/24 blur-[120px]" />
          <div
            className="aurora-layer absolute top-[28%] -right-28 w-[72vw] h-[72vw] max-w-[520px] max-h-[520px] rounded-full bg-indigo-500/20 blur-[130px]"
            style={{ animationDelay: "-6s" }}
          />
          <div
            className="aurora-layer absolute -bottom-24 left-[18%] w-[64vw] h-[64vw] max-w-[460px] max-h-[460px] rounded-full bg-cyan-500/14 blur-[130px]"
            style={{ animationDelay: "-11s" }}
          />
        </div>
        <UserActivity />
        <Navigation />
        <SwipeNav />
        <main className="relative z-10 app-main">
          <AuthShieldClient>
            <PageTransition>{children}</PageTransition>
          </AuthShieldClient>
        </main>
        <SupportChat />
        <InstallPrompt />
        <Analytics />
        <Toaster position="top-right" theme="dark" richColors closeButton />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js');
                });
              }
            `,
          }}
        />
      </body>
    </html>
  )
}
