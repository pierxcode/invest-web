"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Newspaper, LineChart, Building2, Trophy, GraduationCap, Wallet, User, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { usePortfolio } from "@/lib/store/portfolio"
import { InvestLogo } from "@/components/logo"

const ITEMS = [
  { href: "/feed", label: "Feed", Icon: Newspaper },
  { href: "/market", label: "Markets", Icon: LineChart },
  { href: "/companies", label: "Companies", Icon: Building2 },
  { href: "/leaderboard", label: "Leaderboard", Icon: Trophy },
  { href: "/learn", label: "Learn", Icon: GraduationCap },
  { href: "/portfolio", label: "Portfolio", Icon: Wallet },
]

export function FeedSidebar() {
  const pathname = usePathname()
  const { hydrated, isOnboarded, account } = usePortfolio()

  return (
    <>
    {/* Mobile bottom tab bar */}
    <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-border bg-black/85 px-2 py-2 backdrop-blur sm:hidden">
      {ITEMS.map(({ href, label, Icon }) => {
        const active = pathname === href || pathname.startsWith(href + "/")
        return (
          <Link key={href} href={href} aria-label={label} className={cn("flex h-10 w-10 items-center justify-center rounded-full", active ? "text-foreground" : "text-muted-foreground")}>
            <Icon size={22} />
          </Link>
        )
      })}
    </nav>

    <aside className="sticky top-0 hidden h-screen w-[68px] shrink-0 flex-col justify-between border-r border-border px-2 py-4 sm:flex xl:w-60 xl:px-3">
      <div>
        <Link href="/" className="mb-4 flex h-11 items-center gap-2 rounded-full px-2.5 xl:px-3">
          <InvestLogo size={24} className="text-foreground" />
          <span className="hidden text-lg font-bold text-foreground xl:inline">Invest</span>
        </Link>

        <nav className="flex flex-col gap-1">
          {ITEMS.map(({ href, label, Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/")
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-4 rounded-full px-3 py-2.5 text-base transition-colors hover:bg-white/[0.06]",
                  active ? "font-bold text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon size={22} className="shrink-0" />
                <span className="hidden xl:inline">{label}</span>
              </Link>
            )
          })}
        </nav>

        <Link
          href="/market"
          className="mt-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-black transition-opacity hover:opacity-90 xl:h-auto xl:w-full xl:py-3"
          aria-label="Trade"
        >
          <Plus size={20} className="xl:hidden" />
          <span className="hidden text-sm font-bold xl:inline">Trade</span>
        </Link>
      </div>

      {/* Account */}
      <Link
        href={hydrated && isOnboarded ? "/profile" : "/onboarding"}
        className="flex items-center gap-3 rounded-full p-2 transition-colors hover:bg-white/[0.06]"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-foreground">
          <User size={18} />
        </span>
        <span className="hidden min-w-0 flex-1 xl:block">
          <span className="block truncate text-sm font-semibold text-foreground">
            {hydrated && isOnboarded && account ? account.username : "Guest"}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {hydrated && isOnboarded ? "View profile" : "Sign up free"}
          </span>
        </span>
      </Link>
    </aside>
    </>
  )
}
