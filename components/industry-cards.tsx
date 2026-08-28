import Link from "next/link"
import {
  Cpu, HeartPulse, ShieldCheck, FlaskConical, Zap, Landmark, Home, ShoppingCart,
  Bitcoin, Leaf, Car, Wrench, CircuitBoard, Code2, Lock, Gamepad2, ShoppingBag, CreditCard,
} from "lucide-react"
import { INDUSTRIES } from "@/lib/industries"

const ICONS: Record<string, typeof Cpu> = {
  cpu: Cpu, health: HeartPulse, shield: ShieldCheck, flask: FlaskConical, zap: Zap,
  bank: Landmark, home: Home, cart: ShoppingCart, bitcoin: Bitcoin, leaf: Leaf,
  car: Car, wrench: Wrench, chip: CircuitBoard, code: Code2, lock: Lock,
  gamepad: Gamepad2, bag: ShoppingBag, card: CreditCard,
}

/**
 * A low-alpha tint per theme. Carries the category at a glance so eighteen
 * cards stay scannable instead of turning into a wall of identical panels —
 * strong enough to distinguish, weak enough not to read as a rainbow.
 */
const TINT: Record<string, string> = {
  ai: "124,77,255",
  semiconductors: "0,112,243",
  biotech: "80,227,194",
  healthcare: "46,211,160",
  energy: "245,166,35",
  "clean-energy": "46,211,160",
  financials: "0,112,243",
  fintech: "46,211,160",
  crypto: "245,166,35",
  software: "124,77,255",
  cybersecurity: "255,77,77",
  defense: "161,161,161",
  evs: "80,227,194",
  gaming: "255,0,128",
  consumer: "255,0,128",
  retail: "245,166,35",
  industrials: "161,161,161",
  "real-estate": "245,166,35",
}

/** Industries as full cards in a scrollable rail, rather than a grid of chips. */
export function IndustryCards({ changes }: { changes: Record<string, number | null> }) {
  return (
    <>
      {INDUSTRIES.map((ind) => {
        const Icon = ICONS[ind.icon] ?? Cpu
        const ch = changes[ind.slug]
        const up = (ch ?? 0) >= 0
        const rgb = TINT[ind.slug] ?? "161,161,161"
        const leaders = ind.stocks.slice(0, 3).map((s) => s.symbol)

        return (
          <Link
            key={ind.slug}
            href={`/market/sectors/${ind.slug}`}
            className="group flex w-[220px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-zinc-700 sm:w-[240px]"
          >
            <div
              className="relative flex h-[104px] items-end p-4"
              style={{ background: `radial-gradient(120% 100% at 0% 0%, rgba(${rgb},0.28) 0%, transparent 70%)` }}
            >
              <span
                className="flex h-11 w-11 items-center justify-center rounded-xl text-foreground"
                style={{ background: `rgba(${rgb},0.16)`, border: `1px solid rgba(${rgb},0.28)` }}
              >
                <Icon size={20} />
              </span>
              {ch != null && (
                <span
                  className={`absolute right-3 top-3 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    up ? "bg-success/15 text-success" : "bg-danger/15 text-danger"
                  }`}
                >
                  {up ? "+" : ""}
                  {ch.toFixed(1)}%
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col gap-1.5 p-4 pt-3">
              <p className="text-[15px] font-semibold text-white">{ind.name}</p>
              <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{ind.blurb}</p>
              <p className="mt-auto pt-2 font-mono text-[11px] text-muted-foreground/80">
                {leaders.join(" · ")} +{ind.stocks.length - leaders.length}
              </p>
            </div>
          </Link>
        )
      })}
    </>
  )
}
