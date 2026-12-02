import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  FlaskConical,
  FolderKanban,
  Globe,
  Home,
  Lightbulb,
  LogIn,
  Menu,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { AnimatedBrandLogo, BrandLockup } from '../brand/AnimatedBrandLogo';
import { usePlatform } from '../../context/PlatformContext';
import { NavDestination, SKILL_CATALOG } from '../../types/innova8';
import { DAILY_FREE_AI_QUOTA } from '../../lib/aiService';

interface AppShellProps {
  children: React.ReactNode;
  onQuickCreateIdea: () => void;
  onQuickCreateProject: () => void;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  onQuickCreateIdea,
  onQuickCreateProject,
}) => {
  const {
    db,
    currentUser,
    currentRole,
    activeNav,
    setActiveNav,
    setShowLanding,
    selectedProjectId,
    setSelectedProjectId,
    setSelectedIdeaId,
    authModalOpen,
    setAuthModalOpen,
    visibleIdeas,
    visibleProjects,
    myNotifications,
    unreadNotificationCount,
    aiUsedToday,
    canModerate,
    canCurate,
    isAdmin,
    switchAccount,
    registerAccount,
    verifyCurrentEmail,
    markNotificationRead,
    markAllNotificationsRead,
    resetPilotDemoState,
    toasts,
    dismissToast,
  } = usePlatform();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [createDropdownOpen, setCreateDropdownOpen] = useState(false);

  // Auth modal state
  const [authTab, setAuthTab] = useState<'switch' | 'register'>('switch');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regHeadline, setRegHeadline] = useState('');
  const [regLocation, setRegLocation] = useState('Nairobi, Kenya');
  const [regSkills, setRegSkills] = useState<string[]>(['Product Management']);
  const [regAge18, setRegAge18] = useState(false);
  const [regTerms, setRegTerms] = useState(false);

  // Strictly the 8 MVP Primary Navigation Destinations (Learn explicitly excluded per spec!)
  const navItems: { id: NavDestination; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'ideas', label: 'Ideas', icon: Lightbulb, badge: String(visibleIdeas.length) },
    { id: 'lab', label: 'Innovation Lab', icon: FlaskConical, badge: '8 Stages' },
    { id: 'collaborate', label: 'Collaborate', icon: Users },
    { id: 'projects', label: 'Projects', icon: FolderKanban, badge: String(visibleProjects.length) },
    {
      id: 'opportunities',
      label: 'Opportunities',
      icon: Compass,
      badge: String(db.opportunities.filter((o) => o.status === 'Active' || o.status === 'Closing Soon').length),
    },
    { id: 'showcase', label: 'Showcase', icon: Award },
    { id: 'profile', label: 'Profile & Settings', icon: Settings },
  ];

  // Contextual Search — strictly filtered through visibleIdeas & visibleProjects so private records NEVER leak!
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { ideas: [], projects: [], opportunities: [], people: [] };
    return {
      ideas: visibleIdeas.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.summary.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
      ),
      projects: visibleProjects.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.skillsNeeded.some((s) => s.toLowerCase().includes(q))
      ),
      opportunities: db.opportunities.filter(
        (o) =>
          o.status !== 'Archived' &&
          (o.title.toLowerCase().includes(q) ||
            o.sponsor.toLowerCase().includes(q) ||
            o.region.toLowerCase().includes(q))
      ),
      people: db.users.filter(
        (u) =>
          (u.profileVisibility === 'public' || (currentUser && u.profileVisibility === 'authenticated_only')) &&
          (u.displayName.toLowerCase().includes(q) ||
            u.headline.toLowerCase().includes(q) ||
            u.skills.some((s) => s.toLowerCase().includes(q)))
      ),
    };
  }, [searchQuery, visibleIdeas, visibleProjects, db.opportunities, db.users, currentUser]);

  const handleNavClick = (dest: NavDestination) => {
    setActiveNav(dest);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = registerAccount({
      displayName: regName,
      email: regEmail,
      headline: regHeadline,
      location: regLocation,
      skills: regSkills,
      ageConfirmed18Plus: regAge18,
      termsAccepted: regTerms,
    });
    if (ok) {
      setRegName('');
      setRegEmail('');
      setRegHeadline('');
      setRegAge18(false);
      setRegTerms(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFF] text-[#0A0A2E] flex">
      {/* Desktop Sidebar */}
      <aside className="group/sidebar hidden lg:flex lg:w-16 hover:lg:w-64 focus-within:lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200/90 bg-white z-30 overflow-hidden transition-[width] duration-200 ease-out">
        <div className="flex items-center justify-between px-4 py-4 border-b border-slate-100 min-h-[65px]">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="cursor-pointer focus:outline-none"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden"><BrandLockup compact /></span>
          </button>
          <button
            type="button"
            onClick={() => setShowLanding(true)}
            title="View Public Brand Overview"
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-[#7B2FFF] hover:text-[#7B2FFF] transition cursor-pointer opacity-0 group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100"
          >
            <Globe className="h-3 w-3" />
            About
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 opacity-0 group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100 whitespace-nowrap">
            Workspace Navigation
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#0A0A2E] text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100/80 hover:text-[#0A0A2E]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#00D4FF]' : 'text-slate-500'}`} />
                  <span className="whitespace-nowrap opacity-0 group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100">{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold opacity-0 group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100 ${
                      active ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {(canModerate || canCurate || isAdmin) && (
            <div className="pt-4 mt-4 border-t border-slate-100">
              <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 opacity-0 group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100 whitespace-nowrap">
                Governance &amp; Trust
              </div>
              <button
                type="button"
                onClick={() => handleNavClick('admin')}
                className={`w-full flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition cursor-pointer ${
                  activeNav === 'admin'
                    ? 'bg-[#7B2FFF] text-white'
                    : 'text-[#5B1FCC] bg-[#7B2FFF]/5 hover:bg-[#7B2FFF]/10'
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap opacity-0 group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100">Admin &amp; Moderation</span>
                </span>
                <span className="ml-auto rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold text-[#5B1FCC] opacity-0 group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100">
                  {currentRole.toUpperCase()}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* AI Quota & Active Account Footer */}
        <div className="border-t border-slate-100 p-2 space-y-3 bg-[#FAFAFF]">
          {currentUser && (
            <div className="rounded-xl border border-slate-200/80 bg-white p-3 opacity-0 group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100 overflow-hidden">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  <Sparkles className="h-3.5 w-3.5 text-[#7B2FFF]" />
                  AI Daily Quota
                </span>
                <span className="font-bold text-[#0A0A2E]">
                  {aiUsedToday}/{DAILY_FREE_AI_QUOTA}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full innova8-gradient transition-all"
                  style={{ width: `${Math.min(100, (aiUsedToday / DAILY_FREE_AI_QUOTA) * 100)}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                AI outputs are labeled &amp; editable.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={resetPilotDemoState}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-slate-300 hover:text-[#0A0A2E] transition cursor-pointer overflow-hidden whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="opacity-0 group-hover/sidebar:opacity-100 group-focus-within/sidebar:opacity-100">Reset Pilot Demo Data</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-16 flex flex-col min-w-0 overflow-x-hidden">
        {/* Top Header */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
          <div className="flex items-center justify-between gap-2 px-3 sm:px-6 py-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="lg:hidden shrink-0">
                <BrandLockup compact />
              </div>

              {/* Contextual Search Trigger */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="hidden sm:inline-flex items-center gap-2.5 rounded-xl border border-slate-200 bg-[#FAFAFF] px-3.5 py-2 text-xs text-slate-500 hover:border-[#7B2FFF]/40 w-64 md:w-80 transition cursor-pointer"
              >
                <Search className="h-4 w-4 text-slate-400" />
                <span className="truncate">Search ideas, projects, skills, grants...</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search platform"
                className="sm:hidden rounded-full border border-slate-200 p-2 text-slate-600 cursor-pointer"
              >
                <Search className="h-4 w-4" />
              </button>

              {/* Quick Create Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCreateDropdownOpen((v) => !v)}
                  aria-label="Create new idea or project"
                  className="innova8-gradient inline-flex items-center gap-1 rounded-full px-2.5 sm:px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:opacity-95 transition cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Create</span>
                  <ChevronDown className="hidden sm:inline h-3.5 w-3.5" />
                </button>
                {createDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setCreateDropdownOpen(false)} />
                    <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl z-20">
                      <button
                        type="button"
                        onClick={() => {
                          setCreateDropdownOpen(false);
                          onQuickCreateIdea();
                        }}
                        className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#0A0A2E] hover:bg-slate-50 cursor-pointer"
                      >
                        <Lightbulb className="h-4 w-4 text-[#7B2FFF]" />
                        <div>
                          <div>New Idea Canvas</div>
                          <div className="text-[11px] font-normal text-slate-500">Private draft by default</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCreateDropdownOpen(false);
                          onQuickCreateProject();
                        }}
                        className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#0A0A2E] hover:bg-slate-50 cursor-pointer"
                      >
                        <FolderKanban className="h-4 w-4 text-[#4F46E5]" />
                        <div>
                          <div>New Project Workspace</div>
                          <div className="text-[11px] font-normal text-slate-500">Tasks, milestones &amp; Lab</div>
                        </div>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Notifications Inbox Button */}
              {currentUser && (
                <button
                  type="button"
                  onClick={() => setNotifOpen(true)}
                  aria-label="Open notifications"
                  className="relative rounded-full border border-slate-200 bg-white p-2 text-slate-700 hover:border-[#7B2FFF]/40 transition cursor-pointer"
                >
                  <Bell className="h-4 w-4" />
                  {unreadNotificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#7B2FFF] px-1 text-[10px] font-bold text-white">
                      {unreadNotificationCount}
                    </span>
                  )}
                </button>
              )}

              {/* Account / Pilot Persona Switcher */}
              <div className="relative">
                {currentUser ? (
                  <button
                    type="button"
                    onClick={() => setAccountDropdownOpen((v) => !v)}
                    aria-label="Account and persona menu"
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 sm:pl-1.5 sm:pr-3 sm:py-1 text-xs font-semibold text-[#0A0A2E] hover:border-[#7B2FFF]/40 transition cursor-pointer"
                  >
                    <span className="innova8-gradient flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white">
                      {currentUser.avatarInitials}
                    </span>
                    <span className="hidden md:inline max-w-[120px] truncate">{currentUser.displayName}</span>
                    <ChevronDown className="hidden sm:inline h-3.5 w-3.5 text-slate-400" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#7B2FFF]/30 bg-[#7B2FFF]/5 px-2.5 sm:px-3.5 py-2 text-xs font-semibold text-[#7B2FFF] hover:bg-[#7B2FFF]/10 transition cursor-pointer"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Guest • </span>Sign In
                  </button>
                )}

                {accountDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setAccountDropdownOpen(false)} />
                    <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-20">
                      {currentUser && (
                        <div className="px-3 py-2 border-b border-slate-100">
                          <div className="font-bold text-sm text-[#0A0A2E]">{currentUser.displayName}</div>
                          <div className="text-xs text-slate-500">{currentUser.email}</div>
                          <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                            Role: {currentUser.role} • {currentUser.emailVerified ? 'Verified' : 'Unverified'}
                          </div>
                        </div>
                      )}

                      <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Switch Pilot Account (Test RLS &amp; Roles)
                      </div>
                      {db.users.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            switchAccount(u.id);
                            setAccountDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition cursor-pointer ${
                            currentUser?.id === u.id ? 'bg-[#7B2FFF]/10 text-[#5B1FCC] font-semibold' : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div>
                            <div>{u.displayName}</div>
                            <div className="text-[10px] text-slate-500 uppercase">{u.role}</div>
                          </div>
                          {currentUser?.id === u.id && <Check className="h-4 w-4 text-[#7B2FFF]" />}
                        </button>
                      ))}

                      <div className="mt-1 pt-1 border-t border-slate-100 flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAccountDropdownOpen(false);
                            setAuthTab('register');
                            setAuthModalOpen(true);
                          }}
                          className="w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-[#7B2FFF] hover:bg-[#7B2FFF]/5 cursor-pointer"
                        >
                          + Register New Account
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            switchAccount(null);
                            setAccountDropdownOpen(false);
                          }}
                          className="w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          Sign Out (Browse as Guest)
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Unverified Email Guard Banner (J1 Acceptance Criteria) */}
          {currentUser && !currentUser.emailVerified && (
            <div className="bg-amber-50 border-t border-amber-200 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Email verification pending ({currentUser.email}):</strong> Write actions (creating ideas, projects, or joining teams) are restricted until verified.
                </span>
              </div>
              <button
                type="button"
                onClick={verifyCurrentEmail}
                className="rounded-full bg-amber-900 px-3.5 py-1 text-xs font-semibold text-white hover:bg-amber-800 transition cursor-pointer"
              >
                Verify Email Now
              </button>
            </div>
          )}
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col z-10 shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <BrandLockup compact />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium cursor-pointer ${
                      active ? 'bg-[#0A0A2E] text-white' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.badge && <span className="text-xs opacity-75">{item.badge}</span>}
                  </button>
                );
              })}
              {(canModerate || canCurate || isAdmin) && (
                <button
                  type="button"
                  onClick={() => handleNavClick('admin')}
                  className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#7B2FFF] bg-[#7B2FFF]/5 cursor-pointer"
                >
                  <ShieldAlert className="h-4 w-4" />
                  Admin &amp; Moderation
                </button>
              )}
            </div>
            <div className="p-4 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowLanding(true);
                }}
                className="text-xs font-semibold text-[#7B2FFF] cursor-pointer"
              >
                View Public Brand Story
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthModalOpen(true);
                }}
                className="text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Switch Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contextual Search Modal (RLS Enforced) */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 backdrop-blur-xs pt-16 px-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
              <Search className="h-5 w-5 text-[#7B2FFF]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search authorized ideas, projects, skills, or opportunities..."
                className="flex-1 text-sm text-[#0A0A2E] placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-4 space-y-4">
              {!searchQuery.trim() ? (
                <div className="text-center py-8 text-xs text-slate-500">
                  Type to search across Ideas, Projects, Collaborators &amp; Opportunities.
                  <div className="mt-1 text-[11px] text-slate-400">
                    Private drafts owned by other innovators are strictly excluded from search results.
                  </div>
                </div>
              ) : (
                <>
                  {searchResults.ideas.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Ideas ({searchResults.ideas.length})
                      </div>
                      <div className="space-y-1.5">
                        {searchResults.ideas.map((i) => (
                          <button
                            key={i.id}
                            type="button"
                            onClick={() => {
                              setSelectedIdeaId(i.id);
                              setActiveNav('ideas');
                              setSearchOpen(false);
                            }}
                            className="w-full text-left rounded-xl border border-slate-100 p-3 hover:border-[#7B2FFF]/40 hover:bg-[#FAFAFF] cursor-pointer"
                          >
                            <div className="text-sm font-bold text-[#0A0A2E]">{i.title}</div>
                            <div className="text-xs text-slate-500 line-clamp-1">{i.summary}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.projects.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Projects ({searchResults.projects.length})
                      </div>
                      <div className="space-y-1.5">
                        {searchResults.projects.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setSelectedProjectId(p.id);
                              setActiveNav('projects');
                              setSearchOpen(false);
                            }}
                            className="w-full text-left rounded-xl border border-slate-100 p-3 hover:border-[#7B2FFF]/40 hover:bg-[#FAFAFF] cursor-pointer"
                          >
                            <div className="text-sm font-bold text-[#0A0A2E]">{p.name}</div>
                            <div className="text-xs text-slate-500 line-clamp-1">{p.description}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.opportunities.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Opportunities ({searchResults.opportunities.length})
                      </div>
                      <div className="space-y-1.5">
                        {searchResults.opportunities.map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => {
                              setActiveNav('opportunities');
                              setSearchOpen(false);
                            }}
                            className="w-full text-left rounded-xl border border-slate-100 p-3 hover:border-[#7B2FFF]/40 hover:bg-[#FAFAFF] cursor-pointer"
                          >
                            <div className="text-sm font-bold text-[#0A0A2E]">{o.title}</div>
                            <div className="text-xs text-slate-500">
                              {o.sponsor} • Deadline: {o.deadline} ({o.status})
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.people.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Innovators ({searchResults.people.length})
                      </div>
                      <div className="space-y-1.5">
                        {searchResults.people.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => {
                              setActiveNav('collaborate');
                              setSearchOpen(false);
                            }}
                            className="w-full text-left rounded-xl border border-slate-100 p-3 hover:border-[#7B2FFF]/40 hover:bg-[#FAFAFF] cursor-pointer"
                          >
                            <div className="text-sm font-bold text-[#0A0A2E]">{u.displayName}</div>
                            <div className="text-xs text-slate-500">{u.headline}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.ideas.length === 0 &&
                    searchResults.projects.length === 0 &&
                    searchResults.opportunities.length === 0 &&
                    searchResults.people.length === 0 && (
                      <div className="py-8 text-center text-sm text-slate-500">
                        No authorized records matched &ldquo;{searchQuery}&rdquo;.
                      </div>
                    )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Persistent Notification Inbox Drawer */}
      {notifOpen && currentUser && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs" onClick={() => setNotifOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div>
                <h2 className="font-display text-base font-bold text-[#0A0A2E]">Notifications Inbox</h2>
                <p className="text-xs text-slate-500">{unreadNotificationCount} unread • Duplicate-protected delivery</p>
              </div>
              <div className="flex items-center gap-2">
                {unreadNotificationCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-semibold text-[#7B2FFF] hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {myNotifications.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  Your inbox is clear. Deadline reminders, task assignments, and team invites appear here.
                </div>
              ) : (
                myNotifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      markNotificationRead(n.id);
                      if (n.linkNav === 'projects' && n.linkTargetId) {
                        setSelectedProjectId(n.linkTargetId);
                      }
                      setActiveNav(n.linkNav);
                      setNotifOpen(false);
                    }}
                    className={`rounded-2xl border p-3.5 transition cursor-pointer ${
                      n.read
                        ? 'border-slate-100 bg-white'
                        : 'border-[#7B2FFF]/30 bg-[#7B2FFF]/[0.03]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#7B2FFF]">
                        {n.category.replace('_', ' ')}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(n.deliveredAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-bold text-[#0A0A2E]">{n.title}</div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{n.body}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Authentication & Onboarding Modal with Official Animated Logo */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xl my-8">
            <div className="flex items-start justify-between gap-4">
              <div className="w-44 rounded-xl border border-slate-100 overflow-hidden">
                <AnimatedBrandLogo autoPlayOnce />
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4">
              <h2 className="font-display text-xl font-extrabold text-[#0A0A2E]">
                Welcome to INNOVA8 Pilot
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Sign in with a verified pilot persona to test role-based permissions, or register a new innovator account.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setAuthTab('switch')}
                className={`rounded-lg py-2 transition cursor-pointer ${
                  authTab === 'switch' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
                }`}
              >
                Sign In / Pilot Accounts
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('register')}
                className={`rounded-lg py-2 transition cursor-pointer ${
                  authTab === 'register' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
                }`}
              >
                Register &amp; Onboard
              </button>
            </div>

            {authTab === 'switch' ? (
              <div className="mt-4 space-y-2.5">
                {db.users.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      switchAccount(u.id);
                      setShowLanding(false);
                      setAuthModalOpen(false);
                    }}
                    className="w-full flex items-center justify-between rounded-2xl border border-slate-200 p-3.5 text-left hover:border-[#7B2FFF] hover:bg-[#FAFAFF] transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="innova8-gradient flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white shrink-0">
                        {u.avatarInitials}
                      </span>
                      <div>
                        <div className="text-sm font-bold text-[#0A0A2E]">{u.displayName}</div>
                        <div className="text-xs text-slate-500">{u.headline}</div>
                      </div>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-700">
                      {u.role}
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    switchAccount(null);
                    setAuthModalOpen(false);
                  }}
                  className="w-full rounded-xl border border-dashed border-slate-300 py-2.5 text-xs font-semibold text-slate-600 hover:border-slate-400 cursor-pointer"
                >
                  Continue as Unauthenticated Guest (Public Content Only)
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="mt-4 space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Display Name *</label>
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="e.g. Faith Njeri"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-[#7B2FFF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="faith@example.ke"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-[#7B2FFF] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Focus / Headline</label>
                    <input
                      type="text"
                      value={regHeadline}
                      onChange={(e) => setRegHeadline(e.target.value)}
                      placeholder="Climate & AgriTech Innovator"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-[#7B2FFF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Location (Optional)</label>
                    <input
                      type="text"
                      value={regLocation}
                      onChange={(e) => setRegLocation(e.target.value)}
                      placeholder="Nairobi, Kenya"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-[#7B2FFF] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Select Core Skills</label>
                  <div className="flex flex-wrap gap-1.5">
                    {SKILL_CATALOG.slice(0, 6).map((sk) => {
                      const chosen = regSkills.includes(sk);
                      return (
                        <button
                          key={sk}
                          type="button"
                          onClick={() =>
                            setRegSkills((prev) =>
                              chosen ? prev.filter((s) => s !== sk) : [...prev, sk]
                            )
                          }
                          className={`rounded-full px-2.5 py-1 text-[11px] font-medium border cursor-pointer ${
                            chosen
                              ? 'border-[#7B2FFF] bg-[#7B2FFF]/10 text-[#5B1FCC]'
                              : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          {sk}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={regAge18}
                    onChange={(e) => setRegAge18(e.target.checked)}
                    className="mt-0.5 rounded accent-[#7B2FFF]"
                  />
                  <span className="text-slate-700">
                    <strong>18+ Pilot Eligibility:</strong> I confirm I am aged 18 years or older in accordance with the INNOVA8 controlled pilot policy.
                  </span>
                </label>

                <label className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={regTerms}
                    onChange={(e) => setRegTerms(e.target.checked)}
                    className="mt-0.5 rounded accent-[#7B2FFF]"
                  />
                  <span className="text-slate-700">
                    <strong>Terms v1.1 &amp; Privacy Notice:</strong> I accept the INNOVA8 Pilot Terms and Data Protection Act (2019) privacy notice, and understand INNOVA8 does not provide patent or legal IP protection.
                  </span>
                </label>

                <button
                  type="submit"
                  className="innova8-gradient w-full rounded-full py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition cursor-pointer"
                >
                  Create Account &amp; Send Verification
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Toast Feedback Stack */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-2xl border p-3.5 shadow-lg bg-white ${
              t.type === 'error'
                ? 'border-rose-200'
                : t.type === 'success'
                ? 'border-emerald-200'
                : 'border-[#7B2FFF]/30'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {t.type === 'error' ? (
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="text-xs font-bold text-[#0A0A2E]">{t.title}</div>
                {t.detail && <div className="text-[11px] text-slate-600 mt-0.5">{t.detail}</div>}
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Hidden reference for selectedProjectId sync */}
      <span className="sr-only">{selectedProjectId}</span>
    </div>
  );
};
