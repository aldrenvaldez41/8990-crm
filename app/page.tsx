"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  TrendingUp,
  ClipboardList,
  Banknote,
  BarChart2,
  FileText,
  Menu,
  X,
  ArrowRight,
  Check,
  ChevronDown,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Nav Bar
// ---------------------------------------------------------------------------

function NavBar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="bg-white/95 backdrop-blur-sm border-b border-slate-100 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="h-8 w-8 rounded-lg bg-[#0F2850] flex items-center justify-center">
              <LayoutDashboard className="h-4 w-4 text-amber-400" />
            </div>
            <span className="font-bold text-[#0F2850] text-base tracking-tight">
              DECA 8990 CRM
            </span>
          </div>

          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-6">
            <a
              href="#features"
              className="text-sm font-medium text-slate-600 hover:text-[#0F2850] transition-colors duration-150"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-600 hover:text-[#0F2850] transition-colors duration-150"
            >
              How It Works
            </a>
            <a
              href="#solution"
              className="text-sm font-medium text-slate-600 hover:text-[#0F2850] transition-colors duration-150"
            >
              About
            </a>
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-lg px-4 py-2 bg-[#0F2850] hover:bg-[#1A3A6B] text-white font-semibold text-sm transition-all duration-150"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors duration-150"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="md:hidden bg-white border-b border-slate-100 shadow-md">
          <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col gap-3">
            <a
              href="#features"
              onClick={() => setOpen(false)}
              className="text-sm font-medium text-slate-700 hover:text-[#0F2850] py-2 transition-colors duration-150"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setOpen(false)}
              className="text-sm font-medium text-slate-700 hover:text-[#0F2850] py-2 transition-colors duration-150"
            >
              How It Works
            </a>
            <a
              href="#solution"
              onClick={() => setOpen(false)}
              className="text-sm font-medium text-slate-700 hover:text-[#0F2850] py-2 transition-colors duration-150"
            >
              About
            </a>
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center rounded-lg px-4 py-2.5 bg-[#0F2850] hover:bg-[#1A3A6B] text-white font-semibold text-sm transition-all duration-150 mt-1"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

// ---------------------------------------------------------------------------
// Hero
// ---------------------------------------------------------------------------

function Hero() {
  return (
    <section className="bg-white py-16 lg:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 bg-amber-50 border border-amber-200 mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
              Built for 8990 Holdings &amp; Urban Deca Agents
            </span>
          </div>

          {/* H1 */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight text-slate-900 mb-6">
            Close More Deals.{" "}
            <span className="text-[#0F2850]">Never Lose a Lead Again.</span>
          </h1>

          {/* Subheadline */}
          <p className="text-base sm:text-lg leading-relaxed text-slate-500 mb-8 max-w-2xl mx-auto">
            DECA 8990 CRM gives real estate sales agents a smarter, faster way
            to track leads, manage follow-ups, and hit their reservation targets
            — no more digging through cluttered Excel files.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 bg-amber-600 hover:bg-amber-500 text-white font-semibold text-base shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.98] w-full sm:w-auto"
            >
              Get Started with DECA 8990 CRM
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-[#0F2850] font-semibold text-base hover:bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all duration-150 w-full sm:w-auto"
            >
              See how it works
              <ChevronDown className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Hero visual placeholder */}
        <div className="mt-14 rounded-2xl bg-slate-50 border border-slate-200 h-64 sm:h-80 lg:h-96 flex items-center justify-center shadow-inner">
          <div className="text-center">
            <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-[#0F2850]/10 mb-3">
              <LayoutDashboard className="h-7 w-7 text-[#0F2850]" />
            </div>
            <p className="text-slate-400 text-sm font-medium">
              [ Dashboard Preview ]
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Social Proof Bar
// ---------------------------------------------------------------------------

const socialProofStats = [
  { stat: "2", label: "Agents Onboarded" },
  { stat: "500+", label: "Leads Tracked" },
  { stat: "8990 &\nUrban Deca", label: "Built For", multi: true },
  { stat: "Zero", label: "Excel Files" },
];

function SocialProofBar() {
  return (
    <section className="bg-slate-900 py-12 lg:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div className="col-span-2 lg:col-span-4 mb-2 lg:mb-4">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400 text-center">
              Trusted by Filipino Real Estate Agents
            </p>
          </div>
          {socialProofStats.map(({ stat, label, multi }) => (
            <div key={label} className="flex flex-col items-center text-center gap-1">
              <span className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tabular-nums text-white leading-none">
                {multi ? (
                  <span className="text-2xl sm:text-3xl lg:text-4xl">
                    8990 &amp; Urban Deca
                  </span>
                ) : (
                  stat
                )}
              </span>
              <span className="text-sm text-slate-400 font-medium">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Problem — "Sound Familiar?"
// ---------------------------------------------------------------------------

const problems = [
  {
    icon: FileText,
    title: "Your Excel file is a mess.",
    body: "Dozens of tabs, broken formulas, overwritten rows — and you still can't tell which leads are hot.",
  },
  {
    icon: ClipboardList,
    title: "You forget to follow up.",
    body: "A promising buyer called last Tuesday. You got busy. Now they've gone cold — or signed with someone else.",
  },
  {
    icon: BarChart2,
    title: "You don't know where your best leads come from.",
    body: "Facebook? Referrals? Walk-ins? You're spending on ads without knowing what converts.",
  },
  {
    icon: Banknote,
    title: "Month-end reports are a nightmare.",
    body: "Hours compiling numbers that should take minutes. Time you could spend closing deals.",
  },
];

function ProblemSection() {
  return (
    <section className="bg-amber-50 py-16 lg:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-3">
            Sound Familiar?
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-snug tracking-tight text-slate-900">
            The Pain Every Agent Knows
          </h2>
        </div>

        {/* Problem cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
          {problems.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="group flex flex-col gap-4 p-6 rounded-xl bg-white border border-orange-100 hover:border-orange-300 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <div className="inline-flex items-center justify-center h-10 w-10 rounded-lg bg-orange-50 group-hover:bg-orange-100 transition-colors duration-200 shrink-0">
                <Icon className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base mb-1">
                  {title}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Solution Intro
// ---------------------------------------------------------------------------

function SolutionIntro() {
  return (
    <section id="solution" className="bg-[#0F2850] py-16 lg:py-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-4">
          The Solution
        </p>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-snug tracking-tight text-white mb-6">
          A CRM Built for Filipino Real Estate Agents
        </h2>
        <p className="text-base sm:text-lg leading-relaxed text-slate-300">
          DECA 8990 CRM was built specifically for 8990 Holdings and Urban Deca
          sales agents — not a generic tool retrofitted for real estate. Every
          feature exists because a field agent needed it.
        </p>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Features Grid
// ---------------------------------------------------------------------------

const features = [
  {
    icon: LayoutDashboard,
    title: "Live Dashboard",
    body: "See every active lead, follow-up, and reservation status at a glance — updated in real time.",
  },
  {
    icon: TrendingUp,
    title: "Smart Lead Scoring",
    body: "Automatically rank your leads by conversion likelihood so you always call the right person first.",
  },
  {
    icon: ClipboardList,
    title: "Activity Log",
    body: "Every call, message, and meeting logged in one place — never lose track of a conversation again.",
  },
  {
    icon: Banknote,
    title: "Commission Tracker",
    body: "Know exactly where you stand on your monthly targets and projected earnings at any point.",
  },
  {
    icon: BarChart2,
    title: "Source Analytics",
    body: "See which lead channels — Facebook, referrals, walk-ins — are actually producing reservations.",
  },
  {
    icon: FileText,
    title: "Automated Reports",
    body: "Month-end summaries generated automatically. Share with your broker in one click.",
  },
];

function FeaturesGrid() {
  return (
    <section id="features" className="bg-white py-16 lg:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-3">
            Everything You Need
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-snug tracking-tight text-slate-900">
            Built for How Agents Actually Work
          </h2>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="group flex flex-col gap-4 p-6 rounded-xl bg-white border border-slate-100 hover:border-blue-100 shadow-sm hover:shadow-lg transition-all duration-200"
            >
              <div className="inline-flex items-center justify-center h-10 w-10 rounded-lg bg-blue-50 group-hover:bg-blue-100 transition-colors duration-200 shrink-0">
                <Icon className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base mb-1">
                  {title}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Feature Deep-Dive
// ---------------------------------------------------------------------------

function FeatureDeepDive() {
  return (
    <section id="how-it-works" className="divide-y divide-slate-100">
      {/* Row 1 — Smart Lead Scoring: text left, visual right */}
      <div className="bg-white py-16 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Text */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-3">
                Smart Lead Scoring
              </p>
              <h3 className="text-xl lg:text-2xl font-bold leading-snug text-slate-900 mb-4">
                Stop Guessing. Start Closing.
              </h3>
              <p className="text-base sm:text-lg leading-relaxed text-slate-500 mb-6">
                The CRM automatically ranks every lead based on activity,
                engagement, and buying signals. Your hottest prospects rise to
                the top — so you never waste a call on someone who isn&apos;t ready.
              </p>
              <ul className="flex flex-col gap-3">
                {[
                  "Automatic scoring based on behavior and timeline",
                  "Color-coded priority: hot, warm, cold",
                  "Score history so you know when a lead is warming up",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-blue-50 shrink-0 mt-0.5">
                      <Check className="h-3 w-3 text-blue-600" />
                    </span>
                    <span className="text-sm text-slate-600 leading-relaxed">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Visual */}
            <div className="rounded-xl bg-slate-100 border border-slate-200 h-64 lg:h-80 flex items-center justify-center text-slate-400 text-sm font-medium">
              [ Lead Scoring Preview ]
            </div>
          </div>
        </div>
      </div>

      {/* Row 2 — Live Dashboard: visual left, text right */}
      <div className="bg-slate-50 py-16 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Visual — comes first on mobile, first on desktop (lg:order-first) */}
            <div className="rounded-xl bg-slate-100 border border-slate-200 h-64 lg:h-80 flex items-center justify-center text-slate-400 text-sm font-medium lg:order-first">
              [ Dashboard Preview ]
            </div>

            {/* Text — second on mobile, second on desktop (lg:order-last) */}
            <div className="lg:order-last">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-3">
                Live Dashboard
              </p>
              <h3 className="text-xl lg:text-2xl font-bold leading-snug text-slate-900 mb-4">
                Your Entire Pipeline, at a Glance.
              </h3>
              <p className="text-base sm:text-lg leading-relaxed text-slate-500 mb-6">
                See total leads, hot leads, reservations, and tasks due today
                the moment you open the app. No manual refresh. No digging
                through rows.
              </p>
              <ul className="flex flex-col gap-3">
                {[
                  "5 live KPI cards updated on every load",
                  "Funnel chart showing status breakdown",
                  "Agent vs agent comparison table",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-blue-50 shrink-0 mt-0.5">
                      <Check className="h-3 w-3 text-blue-600" />
                    </span>
                    <span className="text-sm text-slate-600 leading-relaxed">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// CTA Banner
// ---------------------------------------------------------------------------

function CTABanner() {
  return (
    <section className="bg-[#0F2850] py-16 lg:py-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-snug tracking-tight text-white mb-4">
          Ready to Close More Deals?
        </h2>
        <p className="text-base sm:text-lg leading-relaxed text-slate-300 mb-8">
          Built for Filipino real estate agents who are done losing deals to a
          spreadsheet.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 bg-amber-600 hover:bg-amber-500 text-white font-semibold text-base shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.98] w-full sm:w-auto"
          >
            Get Started with DECA 8990 CRM
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <p className="mt-4 text-sm text-slate-400 font-medium">
          No setup fees. Built for your team.
        </p>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Footer
// ---------------------------------------------------------------------------

function Footer() {
  return (
    <footer className="bg-slate-900 py-12 lg:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-7 w-7 rounded-lg bg-[#0F2850] border border-slate-700 flex items-center justify-center">
                <LayoutDashboard className="h-3.5 w-3.5 text-amber-400" />
              </div>
              <span className="font-bold text-white text-sm tracking-tight">
                DECA 8990 CRM
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              The real estate CRM built for Filipino agents.
            </p>
          </div>

          {/* Product */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">
              Product
            </p>
            <ul className="flex flex-col gap-2.5">
              {[
                { label: "Features", href: "#features" },
                { label: "How It Works", href: "#how-it-works" },
                { label: "Get Started", href: "/dashboard" },
              ].map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="text-sm text-slate-400 hover:text-white transition-colors duration-150"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">
              Company
            </p>
            <ul className="flex flex-col gap-2.5">
              {[
                { label: "About", href: "#solution" },
                { label: "Contact", href: "#" },
                { label: "Support", href: "#" },
              ].map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="text-sm text-slate-400 hover:text-white transition-colors duration-150"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">
              Legal
            </p>
            <ul className="flex flex-col gap-2.5">
              {[
                { label: "Privacy Policy", href: "#" },
                { label: "Terms of Service", href: "#" },
              ].map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="text-sm text-slate-400 hover:text-white transition-colors duration-150"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider + copyright */}
        <div className="border-t border-slate-800 pt-6">
          <p className="text-xs text-slate-500 text-center">
            &copy; 2026 DECA 8990 CRM. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

// ---------------------------------------------------------------------------
// Page root
// ---------------------------------------------------------------------------

export default function LandingPage() {
  return (
    <div className="min-h-screen antialiased">
      <NavBar />
      <main>
        <Hero />
        <SocialProofBar />
        <ProblemSection />
        <SolutionIntro />
        <FeaturesGrid />
        <FeatureDeepDive />
        <CTABanner />
      </main>
      <Footer />
    </div>
  );
}
