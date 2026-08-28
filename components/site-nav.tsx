"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, GraduationCap } from "lucide-react"
import { cn } from "@/lib/utils"
import { usePortfolio } from "@/lib/store/portfolio"
import { useAvatar } from "@/lib/store/avatar"
import { Button } from "@/components/ui/button"
import { InvestLogo } from "@/components/logo"
import { LivePresence } from "@/components/live-presence"
import { NavBalance } from "@/components/nav-balance"
import {
  IconMarkets,
  IconLeaderboard,
  IconLearn,
  IconPortfolio,
} from "@/components/nav-icons"

const APP_STORE = "https://apps.apple.com/us/app/invest-stock-simulator/id6761500263"

// Feed, News and Advisor are off the nav. The feed's AI investors read as a
// novelty rather than a reason to return; News was the least reliable tab; and
// Advisor was a locked upsell — a nav slot that could only disappoint, since
// every visitor who clicked it hit a paywall for something not yet shipped.
// The useful part of News survives as the headlines strip on the home page,
// and the advisor is now sold where it can actually be bought: the University
// plan on the teachers page. Teachers takes the freed slot.
const NAV = [
  { href: "/", label: "Markets", Icon: IconMarkets },
  { href: "/portfolio", label: "Portfolio", Icon: IconPortfolio },
  { href: "/leaderboard", label: "Leaderboard", Icon: IconLeaderboard },
  { href: "/learn", label: "Learn", Icon: IconLearn },
  { href: "/stock-market-simulator-for-universities", label: "Teachers", Icon: GraduationCap },
]

export function SiteNav() {
  const pathname = usePathname()
  const { hydrated, isOnboarded, account } = usePortfolio()
  const { avatar } = useAvatar()

  // Logged-in users get a personal Home (dashboard) as their landing surface.
  const loggedIn = hydrated && isOnboarded
  const nav = loggedIn ? [{ href: "/home", label: "Home", Icon: Home }, ...NAV] : NAV

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-black/70 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center px-6">
        {/* Left — logo + live count */}
        <div className="flex flex-1 items-center gap-4">
          <Link href={loggedIn ? "/home" : "/"} className="flex items-center gap-2">
            <InvestLogo size={20} className="text-foreground" />
            <span className="hidden text-sm font-semibold text-foreground sm:inline">Invest</span>
          </Link>
          <LivePresence className="hidden lg:flex" />
        </div>

        {/* Center — nav links */}
        <nav className="flex items-center gap-0.5 text-sm sm:gap-1">
          {nav.map(({ href, label, Icon }) => {
            // "/" matches every path under startsWith, so home is active only
            // on an exact match.
            const active =
              href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/")
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon size={17} />
                <span className="hidden xl:inline">{label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Right — balance, account */}
        <div className="flex flex-1 items-center justify-end gap-2">
          <NavBalance className="hidden sm:flex" />
          {hydrated && isOnboarded && account ? (
            <Link
              href="/profile"
              aria-label="Profile"
              className={cn(
                "flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-white text-xs font-bold text-black",
                pathname.startsWith("/profile") && "ring-2 ring-white/40"
              )}
            >
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                account.username.slice(0, 2).toUpperCase()
              )}
            </Link>
          ) : (
            <a href={APP_STORE} target="_blank" rel="noreferrer">
              <Button size="sm">Get the app</Button>
            </a>
          )}
        </div>
      </div>
    </header>
  )
}
