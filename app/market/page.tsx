import { redirect } from "next/navigation"

/**
 * The market *is* the home page now. Kept as a permanent redirect rather than a
 * duplicate render so the two URLs never compete for the same query.
 */
export default async function MarketPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string }>
}) {
  const { region } = await searchParams
  redirect(region ? `/?region=${encodeURIComponent(region)}` : "/")
}
