import { NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") ?? "/profile"

  if (code) {
    const supabase = await createServerClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      // Auto-create / sync user profile with Discord name & avatar on OAuth signup
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const meta = user.user_metadata || {}
          const discordName = meta.global_name || meta.full_name || meta.name || meta.username || user.email?.split('@')[0] || "User"
          const discordAvatar = meta.avatar_url || meta.picture || "https://api.dicebear.com/7.x/bottts/svg?seed=PUBGArena"

          const { data: existingProfile } = await supabase
            .from("profiles")
            .select("username, avatar_url")
            .eq("id", user.id)
            .maybeSingle()

          const isDefaultName = !existingProfile?.username || existingProfile.username === "OPERATOR" || existingProfile.username === "ოპერატორი"
          const isDefaultAvatar = !existingProfile?.avatar_url || existingProfile.avatar_url.includes("default-avatar-dark.png")

          if (!existingProfile || isDefaultName || isDefaultAvatar) {
            await supabase.from("profiles").upsert({
              id: user.id,
              email: user.email || "",
              username: isDefaultName ? discordName : existingProfile.username,
              discord_username: discordName,
              avatar_url: isDefaultAvatar ? discordAvatar : existingProfile.avatar_url,
              updated_at: new Date().toISOString()
            })
          }
        }
      } catch (err) {
        console.error("[OAuth Profile Sync Error]", err)
      }

      return NextResponse.redirect(`${origin}${next}`)
    } else {
      console.error("[OAuth Callback Error]", error.message)
      return NextResponse.redirect(`${origin}/auth/login?error=${encodeURIComponent(error.message)}`)
    }
  }

  // Error case: go to login
  return NextResponse.redirect(`${origin}/auth/login?error=Invalid_Code`)
}
