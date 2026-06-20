/**
 * Forecast fan: from today's price (left) the lines spread out to the bull,
 * base and bear 12-month targets (right), with the bull–bear range shaded so
 * the spread is obvious at a glance. Pure inline SVG — server-renderable.
 */
export function ScenarioRange({
  price,
  bear,
  base,
  bull,
  height = 220,
}: {
  price: number
  bear: number
  base: number
  bull: number
  height?: number
}) {
  const W = 720
  const H = height
  const padTop = 18
  const padBot = 22
  const xL = 56
  const xR = W - 96

  const hi = Math.max(bull, price)
  const lo = Math.min(bear, price)
  const pad = (hi - lo) * 0.12 || hi * 0.1
  const top = hi + pad
  const bot = Math.max(0, lo - pad)
  const span = Math.max(top - bot, 1e-6)
  const y = (v: number) => padTop + (1 - (v - bot) / span) * (H - padTop - padBot)

  const usd = (n: number) => "$" + n.toLocaleString("en-US", { maximumFractionDigits: n < 50 ? 2 : 0 })
  const chg = (n: number) => `${n >= price ? "+" : ""}${(((n - price) / price) * 100).toFixed(1)}%`

  const yNow = y(price)
  const COLOR_BULL = "#2ed3a0"
  const COLOR_BASE = "#ededed"
  const COLOR_BEAR = "#ff4d4d"

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="xMidYMid meet" aria-hidden>
      {/* shaded bull↔bear cone */}
      <path d={`M${xL} ${yNow} L${xR} ${y(bull)} L${xR} ${y(bear)} Z`} fill="#2ed3a0" fillOpacity={0.06} />

      {/* scenario lines */}
      <line x1={xL} y1={yNow} x2={xR} y2={y(bull)} stroke={COLOR_BULL} strokeWidth={2} />
      <line x1={xL} y1={yNow} x2={xR} y2={y(base)} stroke={COLOR_BASE} strokeWidth={2} strokeDasharray="1 0" />
      <line x1={xL} y1={yNow} x2={xR} y2={y(bear)} stroke={COLOR_BEAR} strokeWidth={2} />

      {/* now marker */}
      <circle cx={xL} cy={yNow} r={4} fill="#fff" />
      <text x={xL} y={yNow - 10} fill="#a1a1a1" fontSize={11} textAnchor="middle">Now</text>
      <text x={xL} y={yNow + 18} fill="#ededed" fontSize={11} fontWeight={700} textAnchor="middle">{usd(price)}</text>

      {/* endpoint labels */}
      {[
        { v: bull, c: COLOR_BULL, label: "Bull" },
        { v: base, c: COLOR_BASE, label: "Base" },
        { v: bear, c: COLOR_BEAR, label: "Bear" },
      ].map((s) => (
        <g key={s.label}>
          <circle cx={xR} cy={y(s.v)} r={3.5} fill={s.c} />
          <text x={xR + 8} y={y(s.v) - 3} fill={s.c} fontSize={12} fontWeight={700}>{usd(s.v)}</text>
          <text x={xR + 8} y={y(s.v) + 12} fill="#a1a1a1" fontSize={10}>{s.label} · {chg(s.v)}</text>
        </g>
      ))}

      {/* x labels */}
      <text x={xL} y={H - 4} fill="#71717a" fontSize={10} textAnchor="middle">today</text>
      <text x={xR} y={H - 4} fill="#71717a" fontSize={10} textAnchor="middle">12 months</text>
    </svg>
  )
}
