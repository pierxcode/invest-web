import type { Metadata } from "next"
import Link from "next/link"
import { Check, X, ArrowRight, GraduationCap } from "lucide-react"
import { SiteNav } from "@/components/site-nav"
import { Button } from "@/components/ui/button"

const UPDATED = "June 2026"
const URL = "https://stocksimulator.io/stock-market-simulator-for-universities"

export const metadata: Metadata = {
  title: "Stock Market Simulator for Universities: The Complete Guide for Professors (2026)",
  description:
    "How to use a stock market simulator in university and college classes. Benefits, drawbacks, audiences, curriculum ideas, running a class competition, and a step-by-step setup guide for professors and teachers.",
  alternates: { canonical: URL },
  openGraph: {
    title: "Stock Market Simulator for Universities — The Complete Guide for Professors",
    description: "The ultimate guide to teaching investing with a stock market simulator: benefits, curriculum ideas, class competitions, and how to start free.",
    type: "article",
    url: URL,
  },
}

const TOC = [
  ["what", "What is a stock market simulator?"],
  ["why", "Why use one in university classes?"],
  ["pros", "Benefits for teaching"],
  ["cons", "Limitations to be aware of"],
  ["who", "Who is it for?"],
  ["curriculum", "Fitting it into your curriculum"],
  ["competition", "Running a class competition"],
  ["start", "How to get started in 5 steps"],
  ["checklist", "What to look for in a simulator"],
  ["faq", "FAQ for educators"],
]

function H({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-24 border-t border-border pt-10 text-2xl font-semibold tracking-tight text-white">
      {children}
    </h2>
  )
}

const FAQ = [
  {
    q: "Is a stock market simulator free for universities?",
    a: "Many are. Invest gives every student €1,000,000 in virtual cash for free, with no credit card required, and lets a professor spin up a private class league at no cost. Always confirm pricing and any per-seat limits before committing a class.",
  },
  {
    q: "Do students need to download anything?",
    a: "With a web-based simulator like Invest, students just open a link in any browser — no installs, no app-store accounts. There's also a native iOS app for students who prefer mobile.",
  },
  {
    q: "How long does it take to set up a class competition?",
    a: "A few minutes. Create a private league, share the invite link with your students, and everyone who joins competes on a live leaderboard ranked by portfolio value.",
  },
  {
    q: "What courses is a stock market simulator good for?",
    a: "Introductory finance and investments, corporate finance, behavioral finance, economics, personal finance, business and MBA electives, and even high-school economics. It also works well for finance clubs and investment societies.",
  },
  {
    q: "Are the prices real?",
    a: "Yes — a good simulator uses real market prices and charts. Students experience genuine volatility and news-driven moves, just without risking real money.",
  },
]

export default function UniversitiesGuide() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Invest", item: "https://stocksimulator.io" },
          { "@type": "ListItem", position: 2, name: "Stock Market Simulator for Universities", item: URL },
        ],
      },
      {
        "@type": "Article",
        headline: "Stock Market Simulator for Universities: The Complete Guide for Professors",
        description: metadata.description,
        author: { "@type": "Organization", name: "Invest" },
        publisher: { "@type": "Organization", name: "Invest" },
        dateModified: "2026-06-19",
        mainEntityOfPage: URL,
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteNav />
      <main className="min-h-screen bg-background text-foreground antialiased">
        <article className="mx-auto max-w-3xl px-6 pb-24 pt-12">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground">
              <GraduationCap size={18} />
            </span>
            <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">For educators · updated {UPDATED}</span>
          </div>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
            Stock Market Simulator for Universities
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            The complete guide for professors and teachers: what a stock market simulator is, why it works in the
            classroom, the trade-offs, who it&apos;s for, and exactly how to run a risk-free trading competition for your
            students — start to finish.
          </p>

          {/* TOC */}
          <nav className="mt-8 rounded-2xl border border-border bg-card p-5">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">On this page</p>
            <ol className="grid gap-2 sm:grid-cols-2">
              {TOC.map(([id, label], i) => (
                <li key={id}>
                  <a href={`#${id}`} className="flex items-baseline gap-2 text-sm text-foreground/80 transition-colors hover:text-foreground">
                    <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                    {label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="prose-invest mt-10 space-y-4 text-[15px] leading-relaxed text-foreground/85">
            <H id="what">What is a stock market simulator?</H>
            <p>
              A stock market simulator is a tool that lets people buy and sell real stocks using virtual money. Prices,
              charts, and news come from live markets, but no real cash is ever at risk. Students get a starting balance
              — Invest gives each one <strong className="text-foreground">€1,000,000</strong> — and build a portfolio
              exactly as they would with a real brokerage account.
            </p>
            <p>
              The result is a hands-on sandbox: learners feel what a 20% drawdown does to their gut, watch an earnings
              report move a stock, and discover that timing the market is harder than it looks — all without financial
              consequences. It turns abstract finance concepts into lived experience.
            </p>

            <H id="why">Why use a stock market simulator in university classes?</H>
            <p>
              Lectures explain <em>what</em> a P/E ratio is; a simulator shows students <em>why</em> it matters when their
              own portfolio is on the line. Decades of education research point to the same thing: people remember what
              they <em>do</em> far better than what they hear. A simulator converts passive theory into active practice,
              which is why business schools, economics departments, and finance clubs around the world use them.
            </p>
            <p>
              It also solves a very practical problem. You can&apos;t ethically have 200 undergraduates trade real money,
              and most have none to trade. A simulator removes the barrier entirely while keeping the realism that makes
              the lesson stick.
            </p>

            <H id="pros">Benefits for teaching</H>
            <ul className="space-y-2">
              {[
                "Risk-free, real-price practice — students learn from mistakes without losing money.",
                "Higher engagement — a live leaderboard turns the course into a friendly competition.",
                "Concrete grounding for theory — diversification, valuation, and risk become tangible.",
                "Behavioral lessons — students experience fear, greed, and FOMO firsthand.",
                "Easy assessment — assign reflections on trades, a strategy memo, or final-portfolio analysis.",
                "Zero setup cost — web-based tools need no installs, hardware, or lab time.",
                "Inclusive — every student starts equal, regardless of personal finances.",
              ].map((p) => (
                <li key={p} className="flex items-start gap-2.5">
                  <Check size={16} className="mt-0.5 shrink-0 text-success" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>

            <H id="cons">Limitations to be aware of</H>
            <p>A good educator names the trade-offs. Simulators are powerful, but they are not the real thing:</p>
            <ul className="space-y-2">
              {[
                "No real emotional stakes — virtual losses sting less than real ones.",
                "Short horizons can reward gambling — a one-week contest favours risk-taking over sound long-term habits, so frame the rules carefully.",
                "Simplifications — most simulators skip taxes, some fees, and complex order types.",
                "Survivorship and recency bias — a single semester is a tiny, possibly unrepresentative slice of market history.",
              ].map((c) => (
                <li key={c} className="flex items-start gap-2.5">
                  <X size={16} className="mt-0.5 shrink-0 text-danger" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
            <p>
              The fix is pedagogical: grade on <strong className="text-foreground">process and reflection</strong>, not
              just returns, and run the competition long enough (or weight it lightly enough) that pure luck doesn&apos;t
              dominate.
            </p>

            <H id="who">Who is it for?</H>
            <p>Stock market simulators fit a wide range of courses and groups:</p>
            <ul className="space-y-2">
              {[
                ["University finance & investments courses", "The classic use case — pair with valuation, portfolio theory, and risk lectures."],
                ["Economics departments", "Demonstrate markets, supply and demand, and price discovery in real time."],
                ["MBA & executive electives", "Time-efficient, applied practice for busy professionals."],
                ["Business & entrepreneurship programs", "Build financial literacy that complements accounting and strategy."],
                ["High-school economics & personal finance", "An approachable, gamified entry point for younger students."],
                ["Investment clubs & finance societies", "Run an ongoing league and a recurring competition."],
              ].map(([t, d]) => (
                <li key={t} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/50" />
                  <span><strong className="text-foreground">{t}.</strong> {d}</span>
                </li>
              ))}
            </ul>

            <H id="curriculum">Fitting it into your curriculum</H>
            <p>A simulator is most effective when it&apos;s tied to learning outcomes rather than bolted on. Some proven patterns:</p>
            <ul className="space-y-2">
              {[
                "Semester-long portfolio project — students build and manage a portfolio, then write a final analysis of their decisions and results.",
                "Themed assignments — a 'value vs. growth' week, an earnings-season exercise, or a diversification challenge.",
                "Trade journals — require a one-paragraph rationale for each trade, graded on reasoning, not outcome.",
                "Strategy memo — students define a thesis and exit plan up front, then evaluate whether they stuck to it.",
                "Capstone debate — pit teams running different strategies against each other and discuss what the results reveal (and don't).",
              ].map((c) => (
                <li key={c} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-vercel-blue" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>

            <H id="competition">Running a class competition</H>
            <p>
              The competition is what makes a simulator come alive. With Invest you can create a{" "}
              <Link href="/leaderboard" className="text-foreground underline-offset-2 hover:underline">private league</Link>{" "}
              for your class in seconds: name it, share the invite link, and every student who joins appears on a live
              leaderboard ranked by total portfolio value. There&apos;s no manual roster to maintain and no spreadsheet to
              update — rankings update automatically as the market moves.
            </p>
            <p>
              To keep it educational rather than a pure gamble, consider grading partly on a written reflection, running
              the league across the whole term, and rewarding consistency (e.g., best risk-adjusted return) alongside the
              raw winner.
            </p>

            <H id="start">How to get started in 5 steps</H>
            <ol className="space-y-3">
              {[
                ["Pick a web-based simulator", "Choose one with real prices, free access, and a competition/league feature. Invest is free and runs in any browser."],
                ["Create a class league", "Open the leaderboard, create a league, and give it a clear name like “FIN 201 — Fall 2026.”"],
                ["Share the invite link", "Drop the link into your LMS, syllabus, or first lecture. Students sign up and join in one click."],
                ["Set the rules", "Define the time window, starting rules, and how it factors into the grade — emphasise reflection over raw returns."],
                ["Debrief", "At the end, discuss what worked, what was luck, and what students would do differently. This is where the learning lands."],
              ].map(([t, d], i) => (
                <li key={t} className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-xs font-bold text-foreground">{i + 1}</span>
                  <span><strong className="text-foreground">{t}.</strong> {d}</span>
                </li>
              ))}
            </ol>

            <H id="checklist">What to look for in a simulator</H>
            <ul className="space-y-2">
              {[
                "Real market prices and charts (not random or delayed-by-days data).",
                "Free access with a generous virtual balance and no credit card.",
                "Private leagues / competitions with a shareable invite link.",
                "A live leaderboard that ranks by portfolio value automatically.",
                "Works in the browser — no installs or app-store accounts required.",
                "Educational extras: lessons, financials, news, and clear analytics.",
                "Honest framing — it should be labelled as a simulator, not promoted as real trading.",
              ].map((c) => (
                <li key={c} className="flex items-start gap-2.5">
                  <Check size={16} className="mt-0.5 shrink-0 text-success" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>

            <H id="faq">FAQ for educators</H>
            <div className="space-y-5">
              {FAQ.map((f) => (
                <div key={f.q}>
                  <h3 className="text-base font-semibold text-white">{f.q}</h3>
                  <p className="mt-1 text-[15px] text-muted-foreground">{f.a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Plans */}
          <div className="mt-16">
            <h2 className="scroll-mt-24 border-t border-border pt-10 text-2xl font-semibold tracking-tight text-white">Plans for educators</h2>
            <p className="mt-2 text-muted-foreground">Start free for a single class, or license Invest for your whole institution.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {/* Classroom — Free */}
              <div className="flex flex-col rounded-2xl border border-border bg-card p-6">
                <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Classroom</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-white">Free</p>
                <p className="mt-1 text-sm text-muted-foreground">For a single class or league.</p>
                <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                  {[
                    "€1,000,000 virtual cash per student",
                    "Real stocks at live market prices",
                    "One private league with a live leaderboard",
                    "30 free lessons and quizzes",
                    "No credit card, set up in minutes",
                  ].map((t) => (
                    <li key={t} className="flex gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-success" /> {t}
                    </li>
                  ))}
                </ul>
                <Link href="/onboarding" className="mt-6 block"><Button className="w-full">Get started free</Button></Link>
              </div>

              {/* University — €1,999 / year */}
              <div className="flex flex-col rounded-2xl border border-white/20 bg-card p-6 ring-1 ring-white/10">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold uppercase tracking-wide text-foreground">University</p>
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white">Whole institution</span>
                </div>
                <p className="mt-2 text-3xl font-bold tracking-tight text-white">
                  €1,999<span className="text-base font-medium text-muted-foreground">/year</span>
                </p>
                <p className="mt-1 text-sm text-muted-foreground">Up to 1,000 students across your university.</p>
                <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                  {[
                    "Everything in Classroom, for up to 1,000 students",
                    "AI investing advisor for every student — portfolio-aware, in plain English",
                    "Unlimited leagues for multiple courses & cohorts",
                    "Instructor dashboard to track participation",
                    "Priority support and onboarding help",
                    "Invoicing and a single annual bill",
                  ].map((t) => (
                    <li key={t} className="flex gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-success" /> {t}
                    </li>
                  ))}
                </ul>
                <Link href="/support" className="mt-6 block"><Button className="w-full">Talk to us</Button></Link>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-muted-foreground/70">More than 1,000 students? Get in touch for institution-wide pricing.</p>
          </div>

          {/* CTA */}
          <div className="mt-12 rounded-2xl border border-border bg-card p-8 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-white">Start a free class league</h2>
            <p className="mx-auto mt-2 max-w-md text-muted-foreground">
              Give your students €1,000,000 in virtual cash, real market prices, and a live leaderboard — set up in
              minutes, free for your whole class.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/onboarding"><Button size="lg">Get started free</Button></Link>
              <Link href="/leaderboard"><Button variant="outline" size="lg">Create a league <ArrowRight size={16} /></Button></Link>
            </div>
          </div>
        </article>
      </main>
    </>
  )
}
