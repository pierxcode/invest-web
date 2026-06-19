import { ImageResponse } from "next/og"
import { getPublicPortfolio } from "@/lib/public-portfolio"

export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const alt = "Invest portfolio"

const eur = (n: number) => "€" + n.toLocaleString("en-US", { maximumFractionDigits: 0 })

export default async function Image(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params
  const p = await getPublicPortfolio(id)
  const username = p?.username ?? "A trader"
  const value = p ? eur(p.totalValue) : "€1,000,000"
  const ret = p ? `${p.totalReturn >= 0 ? "+" : ""}${p.totalReturnPct.toFixed(1)}%` : "+0.0%"
  const up = (p?.totalReturn ?? 0) >= 0

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#000000",
          padding: "70px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", width: 44, height: 44, borderRadius: 12, background: "#0a0a0a", border: "1px solid #1f1f1f", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 26, fontWeight: 700 }}>
            I
          </div>
          <div style={{ display: "flex", color: "#a1a1a1", fontSize: 28, fontWeight: 600 }}>Invest · shared portfolio</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", color: "#a1a1a1", fontSize: 36, marginBottom: 8 }}>{username}&apos;s portfolio</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 24 }}>
            <div style={{ display: "flex", color: "#fff", fontSize: 110, fontWeight: 800, letterSpacing: "-3px" }}>{value}</div>
            <div style={{ display: "flex", color: up ? "#2ed3a0" : "#ff4d4d", fontSize: 54, fontWeight: 700, marginBottom: 18 }}>{ret}</div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", color: "#71717a", fontSize: 28 }}>Build your own €1,000,000 portfolio — risk-free</div>
          <div style={{ display: "flex", background: "#fff", color: "#000", fontSize: 26, fontWeight: 700, padding: "14px 28px", borderRadius: 12 }}>
            stocksimulator.io
          </div>
        </div>
      </div>
    ),
    size
  )
}
