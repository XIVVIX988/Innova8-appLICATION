import React, { useMemo, useState } from 'react';
import {
  BellRing,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Flag,
  Globe2,
  Search,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { Opportunity, OpportunityType } from '../../types/innova8';

const OPP_TYPES: OpportunityType[] = [
  'Grant',
  'Accelerator',
  'Innovation Challenge',
  'Hackathon',
  'Fellowship',
  'Incubator',
];

export const OpportunitiesView: React.FC = () => {
  const {
    db,
    currentUser,
    toggleSaveOpportunity,
    updateReminderPrefs,
    runDeadlineReminderSweep,
    submitReport,
  } = usePlatform();

  const [filterScope, setFilterScope] = useState<'active' | 'saved' | 'expired'>('active');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [selectedOppId, setSelectedOppId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return db.opportunities
      .filter((o) => {
        if (o.status === 'Archived') return false;
        if (filterScope === 'active' && o.status === 'Expired') return false;
        if (filterScope === 'expired' && o.status !== 'Expired') return false;
        if (filterScope === 'saved') {
          if (!currentUser) return false;
          const isSaved = db.savedOpportunities.some(
            (s) => s.userId === currentUser.id && s.opportunityId === o.id
          );
          if (!isSaved) return false;
        }
        if (typeFilter !== 'ALL' && o.type !== typeFilter) return false;
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          return (
            o.title.toLowerCase().includes(q) ||
            o.sponsor.toLowerCase().includes(q) ||
            o.region.toLowerCase().includes(q) ||
            o.shortDescription.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => a.deadline.localeCompare(b.deadline));
  }, [db.opportunities, db.savedOpportunities, currentUser, filterScope, typeFilter, search]);

  const activeOpp: Opportunity | null = selectedOppId
    ? db.opportunities.find((o) => o.id === selectedOppId) || null
    : null;

  const getSavedRecord = (oppId: string) =>
    currentUser
      ? db.savedOpportunities.find((s) => s.userId === currentUser.id && s.opportunityId === oppId)
      : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A0A2E]">
            Curated Opportunities &amp; Deadline Reminders
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Verified grants, fellowships, accelerators &amp; challenges. Expired calls are strictly separated so you never chase closed deadlines.
          </p>
        </div>

        {currentUser && (
          <button
            type="button"
            onClick={runDeadlineReminderSweep}
            className="inline-flex items-center gap-2 rounded-full bg-[#0A0A2E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1A1A4E] cursor-pointer shrink-0"
          >
            <BellRing className="h-4 w-4 text-[#00D4FF]" />
            Run Deadline Reminder Check
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setFilterScope('active')}
            className={`rounded-lg px-3.5 py-2 transition cursor-pointer ${
              filterScope === 'active' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
            }`}
          >
            Active &amp; Closing Soon
          </button>
          <button
            type="button"
            onClick={() => setFilterScope('saved')}
            className={`rounded-lg px-3.5 py-2 transition cursor-pointer ${
              filterScope === 'saved' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
            }`}
          >
            Saved Opportunities (P0)
          </button>
          <button
            type="button"
            onClick={() => setFilterScope('expired')}
            className={`rounded-lg px-3.5 py-2 transition cursor-pointer ${
              filterScope === 'expired' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
            }`}
          >
            Expired Archive
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sponsor, region, keyword..."
              className="rounded-xl border border-slate-200 pl-8 pr-3 py-1.5 text-xs focus:border-[#7B2FFF] focus:outline-none"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by opportunity type"
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs bg-white"
          >
            <option value="ALL">All Programme Types</option>
            {OPP_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
          No opportunities match this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((opp) => {
            const savedRec = getSavedRecord(opp.id);
            const isSaved = !!savedRec;
            const isExpired = opp.status === 'Expired';

            return (
              <div
                key={opp.id}
                className={`rounded-2xl border p-6 bg-white flex flex-col justify-between space-y-4 transition ${
                  isExpired ? 'border-slate-200 opacity-75' : 'border-slate-200/90 hover:border-[#7B2FFF]/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#7B2FFF]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5B1FCC]">
                        {opp.type}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          opp.status === 'Closing Soon'
                            ? 'bg-amber-100 text-amber-800'
                            : opp.status === 'Expired'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {opp.status}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSaveOpportunity(opp.id)}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                        isSaved
                          ? 'border-[#7B2FFF] bg-[#7B2FFF]/10 text-[#5B1FCC]'
                          : 'border-slate-200 text-slate-600 hover:border-[#7B2FFF]'
                      }`}
                    >
                      {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold text-[#0A0A2E]">{opp.title}</h3>
                  <p className="mt-0.5 text-xs font-semibold text-slate-500">{opp.sponsor}</p>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{opp.shortDescription}</p>

                  <div className="mt-3 rounded-xl bg-[#FAFAFF] border border-slate-100 p-3 text-xs space-y-1">
                    <div>
                      <strong className="text-slate-700">Award / Support:</strong>{' '}
                      <span className="text-slate-600">{opp.awardSupport}</span>
                    </div>
                    <div>
                      <strong className="text-slate-700">Eligibility:</strong>{' '}
                      <span className="text-slate-600">{opp.eligibilitySummary}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3 text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#7B2FFF]" />
                      <strong className="text-[#0A0A2E]">{opp.deadline}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Globe2 className="h-3.5 w-3.5" /> {opp.region}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedOppId(opp.id)}
                    className="font-semibold text-[#7B2FFF] hover:underline cursor-pointer"
                  >
                    Full Details &amp; Reminders →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Opportunity Detail & Reminder Preferences Drawer/Modal */}
      {activeOpp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 space-y-5 shadow-2xl my-8 text-xs">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#7B2FFF]/10 px-2.5 py-0.5 font-bold text-[#5B1FCC]">
                    {activeOpp.type}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-bold text-slate-700">
                    {activeOpp.status}
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Verified {activeOpp.verificationDate}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-xl font-extrabold text-[#0A0A2E]">{activeOpp.title}</h2>
                <p className="mt-0.5 text-slate-500 font-semibold">{activeOpp.sponsor}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOppId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{activeOpp.fullDescription}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-[#FAFAFF] border border-slate-100 p-4">
              <div>
                <div className="font-bold text-slate-500 uppercase text-[10px]">Deadline &amp; Timezone</div>
                <div className="mt-0.5 font-bold text-[#0A0A2E]">
                  {activeOpp.deadline} • {activeOpp.timezone}
                </div>
              </div>
              <div>
                <div className="font-bold text-slate-500 uppercase text-[10px]">Award / Support</div>
                <div className="mt-0.5 font-bold text-[#0A0A2E]">{activeOpp.awardSupport}</div>
              </div>
              <div className="sm:col-span-2">
                <div className="font-bold text-slate-500 uppercase text-[10px]">Eligibility</div>
                <div className="mt-0.5 text-slate-700">{activeOpp.eligibilitySummary}</div>
              </div>
            </div>

            <div>
              <div className="font-bold text-[#0A0A2E] mb-1.5">Application Requirements</div>
              <ul className="list-disc pl-5 space-y-1 text-slate-600">
                {activeOpp.requirements.map((req, idx) => (
                  <li key={idx}>{req}</li>
                ))}
              </ul>
            </div>

            {/* P0 Deadline Reminder Preferences */}
            {currentUser && activeOpp.status !== 'Expired' && (
              <div className="rounded-2xl border border-[#7B2FFF]/25 bg-[#7B2FFF]/[0.04] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-[#0A0A2E] flex items-center gap-1.5">
                    <BellRing className="h-4 w-4 text-[#7B2FFF]" />
                    Deadline Reminder Preferences (OPP-04 P0)
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSaveOpportunity(activeOpp.id)}
                    className="rounded-full bg-[#7B2FFF] px-3.5 py-1 text-white font-semibold cursor-pointer"
                  >
                    {getSavedRecord(activeOpp.id) ? 'Saved ✓' : 'Save Listing to Enable'}
                  </button>
                </div>

                {(() => {
                  const rec = getSavedRecord(activeOpp.id);
                  if (!rec) {
                    return (
                      <p className="text-slate-500">
                        Save this opportunity to receive automated duplicate-free reminders in your Notification Inbox.
                      </p>
                    );
                  }
                  return (
                    <div className="flex flex-wrap items-center gap-4">
                      <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rec.reminderEnabled}
                          onChange={(e) =>
                            updateReminderPrefs(activeOpp.id, e.target.checked, rec.reminderLeadDays)
                          }
                          className="rounded accent-[#7B2FFF]"
                        />
                        Reminders Active
                      </label>
                      {[14, 7, 2].map((days) => {
                        const has = rec.reminderLeadDays.includes(days);
                        return (
                          <label key={days} className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={has}
                              onChange={() => {
                                const next = has
                                  ? rec.reminderLeadDays.filter((d) => d !== days)
                                  : [...rec.reminderLeadDays, days];
                                updateReminderPrefs(activeOpp.id, true, next);
                              }}
                              className="rounded accent-[#7B2FFF]"
                            />
                            {days === 2 ? '48 hours before' : `${days} days before`}
                          </label>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  submitReport({
                    targetType: 'opportunity',
                    targetId: activeOpp.id,
                    targetTitle: activeOpp.title,
                    reason: 'Deadline / source correction request',
                    details: 'User requested curator re-verification of listing details.',
                  });
                  setSelectedOppId(null);
                }}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-600 font-medium cursor-pointer"
              >
                <Flag className="h-3.5 w-3.5" /> Report Expiry / Suggest Correction
              </button>

              <a
                href={activeOpp.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="innova8-gradient inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 font-semibold text-white"
              >
                Visit Official Sponsor Portal <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
