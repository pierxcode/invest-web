import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { SECTORS, getSector } from "@/lib/sectors"
import { getStocks } from "@/lib/market"
import { SiteNav } from "@/components/site-nav"
import { StockCard } from "@/components/stock-card"

export const revalidate = 120

interface Props {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return SECTORS.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const sector = getSector(slug)
  if (!sector) return { title: "Sector — Invest" }
  return { title: `${sector.name} stocks — Invest`, description: sector.blurb }
}

export default async function SectorPage({ params }: Props) {
  const { slug } = await params
  const sector = getSector(slug)
  if (!sector) notFound()

  const stocks = await getStocks(sector.stocks)

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-5xl px-6 pb-24 pt-12">
        <Link href="/market" className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={14} /> Markets
        </Link>

        <div className="mb-8 flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.05] text-3xl">{sector.emoji}</span>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-white">{sector.name}</h1>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">{sector.blurb}</p>
          </div>
        </div>

        <div className="grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stocks.map((s) => (
            <StockCard key={s.symbol} s={s} />
          ))}
        </div>
      </div>
    </main>
  )
}
