import type { Investor } from "@/lib/investors"

/** Colored circle with the investor's initials. Server-renderable. */
export function InvestorAvatar({ investor, size = 44 }: { investor: Pick<Investor, "name" | "color">; size?: number }) {
  const initials = investor.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full font-bold text-black"
      style={{ width: size, height: size, background: investor.color, fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  )
}
