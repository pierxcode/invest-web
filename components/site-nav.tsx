"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { usePortfolio } from "@/lib/store/portfolio"
import { Button } from "@/components/ui/button"
import { InvestLogo } from "@/components/logo"
import { LivePresence } from "@/components/live-presence"
import {
  IconMarkets,
  IconLeaderboard,
  IconLearn,
  IconPortfolio,
  IconNews,
  IconAdvisor,
} from "@/components/nav-icons"

const APP_STORE = "https://apps.apple.com/us/app/invest-stock-simulator/id6761500263"

const NAV = [
  { href: "/portfolio", label: "Portfolio", Icon: IconPortfolio },
  { href: "/market", label: "Markets", Icon: IconMarkets },
  { href: "/news", label: "News", Icon: IconNews },
  { href: "/advisor", label: "Advisor", Icon: IconAdvisor },
  { href: "/leaderboard", label: "Leaderboard", Icon: IconLeaderboard },
  { href: "/learn", label: "Learn", Icon: IconLearn },
]

export function SiteNav() {
  const pathname = usePathname()
  const { hydrated, isOnboarded, account } = usePortfolio()

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-black/70 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <InvestLogo size={20} className="text-foreground" />
          <span className="text-sm font-semibold text-foreground">Invest</span>
        </Link>

        <nav className="flex items-center gap-0.5 text-sm sm:gap-1">
          {NAV.map(({ href, label, Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/")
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
                <span className="hidden lg:inline">{label}</span>
              </Link>
            )
          })}
          <LivePresence className="ml-2 hidden xl:flex" />
          {hydrated && isOnboarded && account ? (
            <Link
              href="/profile"
              aria-label="Profile"
              className={cn(
                "ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-bold text-black sm:ml-2",
                pathname.startsWith("/profile") && "ring-2 ring-white/40"
              )}
            >
              {account.username.slice(0, 2).toUpperCase()}
            </Link>
          ) : (
            <a href={APP_STORE} className="ml-1 sm:ml-2" target="_blank" rel="noreferrer">
              <Button size="sm">Get the app</Button>
            </a>
          )}
        </nav>
      </div>
    </header>
  )
}
