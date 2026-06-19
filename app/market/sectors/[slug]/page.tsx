import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { INDUSTRIES, getIndustry } from "@/lib/industries"
import { getStocks } from "@/lib/market"
import { SiteNav } from "@/components/site-nav"
import { StockCard } from "@/components/stock-card"

export const revalidate = 120

interface Props {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ slug: i.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const ind = getIndustry(slug)
  if (!ind) return { title: "Industry — Invest" }
  return { title: `${ind.name} stocks — Invest`, description: ind.blurb }
}

export default async function IndustryPage({ params }: Props) {
  const { slug } = await params
  const ind = getIndustry(slug)
  if (!ind) notFound()

  const stocks = await getStocks(ind.stocks)

  return (
    <main className="min-h-screen bg-background text-foreground antialiased">
      <SiteNav />
      <div className="mx-auto max-w-5xl px-6 pb-24 pt-12">
        <Link href="/market" className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={14} /> Markets
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-white">{ind.name}</h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">{ind.blurb}</p>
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
