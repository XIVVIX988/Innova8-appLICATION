import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  FlaskConical,
  FolderKanban,
  Lightbulb,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { AnimatedBrandLogo, BrandLockup } from './brand/AnimatedBrandLogo';
import { usePlatform } from '../context/PlatformContext';
import { LAB_STAGES, NavDestination } from '../types/innova8';

export const LandingView: React.FC = () => {
  const {
    currentUser,
    setShowLanding,
    setActiveNav,
    setAuthModalOpen,
    db,
  } = usePlatform();

  const enterDestination = (nav: NavDestination) => {
    setShowLanding(false);
    setActiveNav(nav);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const publicShowcase = db.projects.filter(
    (p) => p.visibility === 'public' && p.showcase.published && p.showcase.ownerConsentConfirmed
  );
  const activeOpportunities = db.opportunities.filter(
    (o) => o.status === 'Active' || o.status === 'Closing Soon'
  );

  return (
    <div className="min-h-screen bg-white text-[#0A0A2E] overflow-x-hidden">
      {/* Top Navbar inspired directly by existing INNOVA8 website */}
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-8 py-3.5">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="cursor-pointer focus:outline-none"
          >
            <BrandLockup compact />
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-700">
            <a href="#pillars" className="hover:text-[#7B2FFF] transition">Platform Pillars</a>
            <a href="#lab-stages" className="hover:text-[#7B2FFF] transition">8-Stage Lab</a>
            <a href="#showcase" className="hover:text-[#7B2FFF] transition">Public Showcase</a>
            <a href="#opportunities" className="hover:text-[#7B2FFF] transition">Curated Opportunities</a>
          </nav>

          <div className="flex items-center gap-2.5">
            {currentUser ? (
              <button
                type="button"
                onClick={() => enterDestination('home')}
                className="innova8-gradient inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition cursor-pointer"
              >
                Open Command Center
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => enterDestination('ideas')}
                  className="hidden sm:inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-[#0A0A2E] hover:border-[#7B2FFF] hover:text-[#7B2FFF] transition cursor-pointer"
                >
                  Explore Public Hub
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="innova8-gradient inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition cursor-pointer"
                >
                  Sign In / Join Pilot
                  <ArrowRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section blending existing site aesthetic + Official Animated Logo + Platform Workflow */}
      <section className="relative innova8-grid-bg overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-24 h-[440px] w-[440px] rounded-full bg-[#7B2FFF]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 h-[380px] w-[380px] rounded-full bg-[#00D4FF]/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#7B2FFF]/20 bg-[#7B2FFF]/5 px-4 py-1.5 text-xs font-semibold text-[#7B2FFF] mb-6">
            <span className="h-2 w-2 rounded-full innova8-gradient" />
            Guided Innovation Platform • Discover. Develop. Collaborate. Build.
          </div>

          {/* Official Animated INNOVA8 Brand Asset (16:9 preserved, never stretched/cropped) */}
          <div className="mx-auto mb-8 max-w-xl rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_20px_60px_rgba(10,10,46,0.06)]">
            <AnimatedBrandLogo autoPlayOnce showReplayControl />
          </div>

          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.06] text-[#0A0A2E] max-w-4xl mx-auto">
            Ideas don&apos;t have to{' '}
            <span className="innova8-gradient-text">end at ideas.</span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Move from a raw spark to structured problem framing, real-world validation, skill-matched team formation, milestone execution, and verified grant &amp; programme opportunities.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => enterDestination(currentUser ? 'home' : 'ideas')}
              className="innova8-gradient inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm sm:text-base font-semibold text-white shadow-lg shadow-[#7B2FFF]/20 hover:opacity-95 transition cursor-pointer"
            >
              {currentUser ? 'Go to My Command Center' : 'Start Exploring INNOVA8'}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => enterDestination('opportunities')}
              className="inline-flex items-center gap-2 rounded-full border-2 border-slate-200 bg-white px-7 py-3.5 text-sm sm:text-base font-semibold text-[#0A0A2E] hover:border-[#7B2FFF] hover:text-[#7B2FFF] transition cursor-pointer"
            >
              Browse Curated Opportunities ({activeOpportunities.length})
            </button>
          </div>

          {/* Trust & Privacy Strip */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-left">
            <div className="rounded-xl border border-slate-200/80 bg-white/90 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7B2FFF]">
                <Lock className="h-4 w-4" />
                Privacy by Default
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Keep drafts Private, invite specific collaborators, or publish publicly only with explicit consent.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white/90 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4F46E5]">
                <FlaskConical className="h-4 w-4" />
                Evidence Over Hype
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Track testable assumptions, interview evidence, and 8-stage Innovation Lab progression.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white/90 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0A0A2E]">
                <Sparkles className="h-4 w-4 text-[#7B2FFF]" />
                Transparent AI Support
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Clearly labeled AI structuring, validation prompts &amp; task planning — you stay in full control.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Marquee inspired by existing website */}
      <div className="border-y border-slate-200 bg-white py-4 overflow-hidden">
        <div className="animate-marquee items-center">
          {[
            'CAPTURE',
            'FRAME',
            'VALIDATE',
            'COLLABORATE',
            'PROTOTYPE',
            'EXECUTE',
            'OPPORTUNITIES',
            'SHOWCASE',
            'CAPTURE',
            'FRAME',
            'VALIDATE',
            'COLLABORATE',
            'PROTOTYPE',
            'EXECUTE',
            'OPPORTUNITIES',
            'SHOWCASE',
          ].map((word, idx) => (
            <div key={idx} className="flex items-center gap-6 px-6">
              <span className="font-display text-lg font-extrabold tracking-tight text-[#0A0A2E]/15">
                {word}
              </span>
              <span className="h-2 w-2 rounded-full innova8-gradient opacity-40" />
            </div>
          ))}
        </div>
      </div>

      {/* Product Pillars */}
      <section id="pillars" className="bg-[#FAFAFF] py-20 px-4 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#7B2FFF]">
              <span className="h-0.5 w-6 innova8-gradient inline-block" />
              Connected Product Loop
            </div>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
              Every tool needed to turn raw concepts into validated projects
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Lightbulb,
                title: 'Unified Idea Canvas',
                desc: 'Capture problems, target users, solutions, assumptions, and Next Three Actions in one progressive canvas with private/team/public controls.',
                nav: 'ideas' as NavDestination,
              },
              {
                icon: FlaskConical,
                title: '8-Stage Innovation Lab',
                desc: 'Move through Frame, Research, Validate, Design, Prototype, Test, Iterate, and Launch with a structured Assumptions Register.',
                nav: 'lab' as NavDestination,
              },
              {
                icon: FolderKanban,
                title: 'Build & Track Workspace',
                desc: 'Convert an idea into a full project in one click — preserving canvas context alongside Tasks, Milestones, Files, and Team roles.',
                nav: 'projects' as NavDestination,
              },
              {
                icon: Users,
                title: 'Consent-Based Collaboration',
                desc: 'Discover innovators by concrete skills and availability, manage invitations & join requests, and enforce role-based access.',
                nav: 'collaborate' as NavDestination,
              },
              {
                icon: Compass,
                title: 'Curated Opportunities',
                desc: 'Verified grants, accelerators, fellowships, and challenges across Kenya, East Africa & globally — with deadline reminders.',
                nav: 'opportunities' as NavDestination,
              },
              {
                icon: Award,
                title: 'Permissioned Showcase',
                desc: 'Publish validated outcomes, prototypes, and lessons learned when ready — never exposing private drafts or internal notes.',
                nav: 'showcase' as NavDestination,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => enterDestination(item.nav)}
                  className="group text-left rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs hover:-translate-y-1 hover:border-[#7B2FFF]/30 hover:shadow-xl hover:shadow-[#7B2FFF]/5 transition cursor-pointer"
                >
                  <div className="innova8-gradient mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0A0A2E] group-hover:text-[#7B2FFF] transition">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7B2FFF]">
                    Open Module <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8-Stage Innovation Lab Pathway */}
      <section id="lab-stages" className="bg-white py-20 px-4 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#7B2FFF]">
              <span className="h-0.5 w-6 innova8-gradient inline-block" />
              Structured Progression
            </div>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
              The 8-Stage Innovation Lab
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Flexible enough to revisit earlier stages as evidence emerges, structured enough to prevent stalled projects.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {LAB_STAGES.map((stage) => (
              <div
                key={stage.id}
                className="rounded-2xl border border-slate-200/90 bg-[#FAFAFF] p-5 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0A0A2E] text-xs font-bold text-white">
                    0{stage.number}
                  </span>
                  <h3 className="mt-3 font-display text-base font-bold text-[#0A0A2E]">
                    {stage.label}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{stage.shortDesc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/70 text-[11px] text-slate-500">
                  <strong className="text-slate-700">Exit signal:</strong> {stage.exitCriteria}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark Showcase Section inspired by existing website's #0A0A2E Work section */}
      <section id="showcase" className="bg-[#0A0A2E] py-20 px-4 sm:px-8 text-white">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#00D4FF]">
                <span className="h-0.5 w-6 bg-[#00D4FF] inline-block" />
                Pilot Showcase
              </div>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
                Validated projects built in the open
              </h2>
            </div>
            <button
              type="button"
              onClick={() => enterDestination('showcase')}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:border-[#00D4FF] hover:text-[#00D4FF] transition cursor-pointer"
            >
              View Full Showcase ({publicShowcase.length})
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {publicShowcase.slice(0, 4).map((proj) => (
              <div
                key={proj.id}
                onClick={() => enterDestination('showcase')}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5 hover:border-[#00D4FF]/40 transition cursor-pointer"
              >
                <div className="aspect-[16/9] overflow-hidden bg-[#1A1A4E] relative">
                  <img
                    src={proj.showcase.coverImage}
                    alt={proj.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-[#0A0A2E]/85 backdrop-blur px-3 py-1 text-xs font-semibold text-[#00D4FF]">
                    {proj.category}
                  </span>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs text-white/60 mb-1.5">
                    <span>Lab Stage: {proj.labStage.toUpperCase()}</span>
                    <span>•</span>
                    <span>Status: {proj.status}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-white group-hover:text-[#00D4FF] transition">
                    {proj.name}
                  </h3>
                  <p className="mt-2 text-sm text-white/70 line-clamp-2">{proj.showcase.tagline}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Curated Opportunities Preview */}
      <section id="opportunities" className="bg-[#FAFAFF] py-20 px-4 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#7B2FFF]">
                <span className="h-0.5 w-6 innova8-gradient inline-block" />
                Opportunity Integrity
              </div>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight">
                Verified Grants, Fellowships &amp; Challenges
              </h2>
            </div>
            <button
              type="button"
              onClick={() => enterDestination('opportunities')}
              className="inline-flex items-center gap-2 rounded-full bg-[#0A0A2E] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#1A1A4E] transition cursor-pointer"
            >
              Save &amp; Set Deadline Reminders
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            {activeOpportunities.slice(0, 3).map((opp) => (
              <div
                key={opp.id}
                onClick={() => enterDestination('opportunities')}
                className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between hover:border-[#7B2FFF]/40 transition cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#7B2FFF]/10 px-2.5 py-0.5 text-xs font-semibold text-[#7B2FFF]">
                      {opp.type}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        opp.status === 'Closing Soon'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {opp.status}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-[#0A0A2E]">{opp.title}</h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">{opp.sponsor}</p>
                  <p className="mt-2.5 text-xs text-slate-600 line-clamp-3">{opp.shortDescription}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Deadline: <strong className="text-[#0A0A2E]">{opp.deadline}</strong></span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#050520] text-white py-12 px-4 sm:px-8">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-1.5">
              <BrandLockup compact />
            </div>
            <p className="mt-3 text-xs text-white/60 max-w-md">
              INNOVA8 (pronounced &ldquo;Innovate&rdquo;) — Guided innovation platform pilot. Platform timestamps and public posts do not constitute legal patent or IP protection; avoid posting trade secrets publicly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-white/70">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#00D4FF]" />
              Kenya DPA 2019 &amp; 18+ Pilot Controls
            </span>
            <span>&copy; 2026 INNOVA8</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
