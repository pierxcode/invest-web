import Link from "next/link"
import {
  Wallet,
  Sparkles,
  GraduationCap,
  Trophy,
  LineChart,
  Compass,
  Repeat,
  Newspaper,
  Share2,
  Award,
} from "lucide-react"

function Cell({
  href,
  className,
  iconClass,
  Icon,
  title,
  children,
  illustration,
}: {
  href: string
  className?: string
  iconClass: string
  Icon: typeof Wallet
  title: string
  children: React.ReactNode
  illustration?: React.ReactNode
}) {
  return (
    <Link href={href} className={`group relative flex flex-col overflow-hidden rounded-2xl border p-6 transition-colors ${className ?? ""}`}>
      <span className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${iconClass}`}>
        <Icon size={18} />
      </span>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{children}</p>
      {illustration}
    </Link>
  )
}

export function FeatureBento() {
  return (
    <section id="features" className="border-t border-border py-20">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-12 text-center">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">Everything in one place</p>
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">A market to learn in</h2>
          <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
            Built for self-learners, the curious, and classrooms — practise with real prices and zero risk.
          </p>
        </div>

        <div className="grid auto-rows-[170px] grid-flow-row-dense grid-cols-2 gap-3 lg:grid-cols-4">
          {/* Hero — €1M */}
          <Cell
            href="/onboarding"
            className="col-span-2 row-span-2 border-success/20 bg-success/[0.05] hover:border-success/40"
            iconClass="bg-success/15 text-success"
            Icon={Wallet}
            title="€1,000,000 to invest"
            illustration={
              <div className="mt-auto">
                <svg viewBox="0 0 400 90" className="w-full" aria-hidden>
                  <defs>
                    <linearGradient id="bento-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2ed3a0" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#2ed3a0" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d="M0 70 L40 64 L80 66 L120 50 L160 56 L200 38 L240 44 L280 24 L320 30 L360 14 L400 20 L400 90 L0 90 Z" fill="url(#bento-fill)" />
                  <path d="M0 70 L40 64 L80 66 L120 50 L160 56 L200 38 L240 44 L280 24 L320 30 L360 14 L400 20" fill="none" stroke="#2ed3a0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            }
          >
            Trade thousands of real stocks at live market prices — risk-free virtual cash, the full investing experience.
          </Cell>

          <Cell href="/advisor" className="border-vercel-purple/25 bg-vercel-purple/[0.05] hover:border-vercel-purple/40" iconClass="bg-vercel-purple/15 text-vercel-purple" Icon={Sparkles} title="AI advisor">
            An analyst that knows your portfolio and explains the market in plain English.
          </Cell>

          <Cell href="/learn" className="border-vercel-blue/25 bg-vercel-blue/[0.05] hover:border-vercel-blue/40" iconClass="bg-vercel-blue/15 text-vercel-blue" Icon={GraduationCap} title="30 lessons + quizzes">
            A full investing course with quizzes and streaks — a ready-made curriculum for classrooms.
          </Cell>

          <Cell
            href="/leaderboard"
            className="col-span-2 border-warning/25 bg-warning/[0.05] hover:border-warning/40"
            iconClass="bg-warning/15 text-warning"
            Icon={Trophy}
            title="Leaderboard & leagues"
          >
            Compete on the global leaderboard — or spin up a private league for your class or friends.
          </Cell>

          <Cell href="/market" className="border-border bg-card hover:border-zinc-700" iconClass="bg-vercel-cyan/15 text-vercel-cyan" Icon={LineChart} title="Charts & financials">
            Live charts, revenue & EPS, and AI timelines on every stock.
          </Cell>

          <Cell href="/market" className="border-border bg-card hover:border-zinc-700" iconClass="bg-white/[0.06] text-foreground" Icon={Compass} title="Markets explorer">
            Browse industries, ETFs, and world indices. Search thousands of tickers.
          </Cell>

          <Cell href="/news" className="col-span-2 border-border bg-card hover:border-zinc-700" iconClass="bg-white/[0.06] text-foreground" Icon={Newspaper} title="News & community">
            Global geopolitics headlines plus the hottest investing subreddits, in one feed.
          </Cell>

          <Cell href="/market" className="border-vercel-pink/25 bg-vercel-pink/[0.05] hover:border-vercel-pink/40" iconClass="bg-vercel-pink/15 text-vercel-pink" Icon={Repeat} title="Auto & limit orders">
            Set limit orders that fill automatically when your price hits.
          </Cell>

          <Cell href="/portfolio" className="border-border bg-card hover:border-zinc-700" iconClass="bg-vercel-blue/15 text-vercel-blue" Icon={Share2} title="Shareable portfolios">
            A beautiful public page for your portfolio — share your returns anywhere.
          </Cell>

          <Cell href="/achievements" className="col-span-2 border-success/20 bg-success/[0.04] hover:border-success/40" iconClass="bg-success/15 text-success" Icon={Award} title="Achievements & streaks">
            Earn badges, climb levels, and keep a daily learning streak as you master the market.
          </Cell>
        </div>
      </div>
    </section>
  )
}
