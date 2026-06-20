import Link from "next/link"
import { Cpu, HeartPulse, ShieldCheck, FlaskConical, Zap, Landmark, Home, ShoppingCart, Bitcoin, Leaf, Car, Wrench, CircuitBoard, Code2, Lock, Gamepad2, ShoppingBag, CreditCard } from "lucide-react"
import { INDUSTRIES } from "@/lib/industries"

const ICONS: Record<string, typeof Cpu> = {
  cpu: Cpu,
  health: HeartPulse,
  shield: ShieldCheck,
  flask: FlaskConical,
  zap: Zap,
  bank: Landmark,
  home: Home,
  cart: ShoppingCart,
  bitcoin: Bitcoin,
  leaf: Leaf,
  car: Car,
  wrench: Wrench,
  chip: CircuitBoard,
  code: Code2,
  lock: Lock,
  gamepad: Gamepad2,
  bag: ShoppingBag,
  card: CreditCard,
}

export function IndustryTiles({ changes }: { changes: Record<string, number | null> }) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
      {INDUSTRIES.map((ind) => {
        const Icon = ICONS[ind.icon] ?? Cpu
        const ch = changes[ind.slug]
        const up = (ch ?? 0) >= 0
        return (
          <Link
            key={ind.slug}
            href={`/market/sectors/${ind.slug}`}
            className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 text-center transition-colors hover:border-zinc-700"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.05] text-foreground">
              <Icon size={20} />
            </span>
            <span className="text-sm font-semibold text-foreground">{ind.name}</span>
            {ch != null ? (
              <span className={`text-xs font-semibold tabular-nums ${up ? "text-success" : "text-danger"}`}>
                {up ? "+" : ""}
                {ch.toFixed(1)}%
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">—</span>
            )}
          </Link>
        )
      })}
    </div>
  )
}
