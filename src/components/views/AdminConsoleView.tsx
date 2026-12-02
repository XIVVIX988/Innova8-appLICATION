import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Compass,
  Plus,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { IDEA_CATEGORIES, IdeaCategory, OpportunityStatus, OpportunityType } from '../../types/innova8';
import { DAILY_FREE_AI_QUOTA } from '../../lib/aiService';

export const AdminConsoleView: React.FC = () => {
  const {
    db,
    canModerate,
    canCurate,
    isAdmin,
    aiUsedToday,
    saveCuratedOpportunity,
    setOpportunityStatus,
    resolveModerationCase,
    resolveAppeal,
    simulateExhaustAIQuotaForTesting,
    resetTodayAIQuotaForTesting,
  } = usePlatform();

  const [tab, setTab] = useState<'curation' | 'moderation' | 'ai' | 'audit'>('curation');

  // New Curated Opportunity state
  const [oTitle, setOTitle] = useState('');
  const [oSponsor, setOSponsor] = useState('');
  const [oType, setOType] = useState<OpportunityType>('Grant');
  const [oCat, setOCat] = useState<IdeaCategory | 'Cross-Sector Innovation'>('Cross-Sector Innovation');
  const [oRegion, setORegion] = useState('Kenya');
  const [oDeadline, setODeadline] = useState('2027-01-20');
  const [oAward, setOAward] = useState('');
  const [oSource, setOSource] = useState('https://');
  const [oDesc, setODesc] = useState('');
  const [oElig, setOElig] = useState('');

  // Moderation notes
  const [modNotes, setModNotes] = useState<Record<string, string>>({});

  // Server-equivalent authorization check — never rely only on sidebar visibility!
  if (!canModerate && !canCurate && !isAdmin) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-10 text-center max-w-lg mx-auto my-8">
        <ShieldAlert className="h-10 w-10 text-rose-600 mx-auto" />
        <h2 className="mt-3 font-display text-xl font-extrabold text-[#0A0A2E]">
          403 — Restricted Governance Area
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Moderator, Curator, or Admin authorization is required. Switch to Dr. Grace Muthoni (Moderator) or David Kamau (Admin) in the top-right account menu to inspect governance tools.
        </p>
      </div>
    );
  }

  const handleCreateOpp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oTitle.trim() || !oSponsor.trim()) return;
    saveCuratedOpportunity({
      title: oTitle.trim(),
      sponsor: oSponsor.trim(),
      type: oType,
      category: oCat,
      region: oRegion.trim(),
      deadline: oDeadline,
      timezone: 'Africa/Nairobi (EAT)',
      shortDescription: oDesc.trim() || 'Curated innovation opportunity.',
      fullDescription: oDesc.trim() || 'Curated innovation opportunity verified by INNOVA8 curation team.',
      eligibilitySummary: oElig.trim() || 'Refer to official sponsor guidelines.',
      requirements: ['Verified project or prototype summary', 'Submission on official sponsor portal'],
      awardSupport: oAward.trim() || 'Programme support & grant funding',
      sourceUrl: oSource.trim(),
      verificationDate: '2026-12-01',
      status: 'Active',
      tags: [oType, oRegion],
    });
    setOTitle('');
    setOSponsor('');
    setOAward('');
    setODesc('');
    setOElig('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A0A2E]">
          Governance, Curation &amp; Moderation Console
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Curate verified opportunities, adjudicate trust &amp; moderation reports, review appeals, monitor AI quotas, and inspect audit logs.
        </p>
      </div>

      {/* Sub-Tabs */}
      <div className="inline-flex flex-wrap rounded-2xl bg-slate-100 p-1 text-xs font-semibold gap-1">
        <button
          type="button"
          onClick={() => setTab('curation')}
          className={`rounded-xl px-4 py-2 cursor-pointer ${
            tab === 'curation' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
          }`}
        >
          Opportunity Curation ({db.opportunities.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('moderation')}
          className={`rounded-xl px-4 py-2 cursor-pointer ${
            tab === 'moderation' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
          }`}
        >
          Moderation &amp; Appeals ({db.moderationCases.filter((c) => c.status === 'Open').length} open)
        </button>
        <button
          type="button"
          onClick={() => setTab('ai')}
          className={`rounded-xl px-4 py-2 cursor-pointer ${
            tab === 'ai' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
          }`}
        >
          AI Quotas &amp; Telemetry
        </button>
        <button
          type="button"
          onClick={() => setTab('audit')}
          className={`rounded-xl px-4 py-2 cursor-pointer ${
            tab === 'audit' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
          }`}
        >
          Audit Trail &amp; Pilot Analytics
        </button>
      </div>

      {/* TAB 1: Opportunity Curation */}
      {tab === 'curation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#0A0A2E] flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#7B2FFF]" />
              Curated Listings &amp; Expiry Control
            </h2>
            {db.opportunities.map((opp) => (
              <div
                key={opp.id}
                className="rounded-xl border border-slate-100 bg-[#FAFAFF] p-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-[#0A0A2E]">{opp.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {opp.sponsor} • Deadline: {opp.deadline} • Verified: {opp.verificationDate}
                  </div>
                </div>
                <select
                  value={opp.status}
                  onChange={(e) => setOpportunityStatus(opp.id, e.target.value as OpportunityStatus)}
                  aria-label="Set opportunity status"
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-bold"
                >
                  <option value="Active">Active</option>
                  <option value="Closing Soon">Closing Soon</option>
                  <option value="Expired">Expired</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCreateOpp}
            className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-3"
          >
            <h2 className="font-display text-base font-bold text-[#0A0A2E] flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-[#7B2FFF]" /> Publish Verified Listing
            </h2>
            <input
              type="text"
              required
              value={oTitle}
              onChange={(e) => setOTitle(e.target.value)}
              placeholder="Listing title *"
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
            <input
              type="text"
              required
              value={oSponsor}
              onChange={(e) => setOSponsor(e.target.value)}
              placeholder="Sponsor organization *"
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={oType}
                onChange={(e) => setOType(e.target.value as OpportunityType)}
                className="rounded-xl border border-slate-200 px-3 py-2 bg-white"
              >
                <option value="Grant">Grant</option>
                <option value="Accelerator">Accelerator</option>
                <option value="Innovation Challenge">Innovation Challenge</option>
                <option value="Fellowship">Fellowship</option>
                <option value="Hackathon">Hackathon</option>
                <option value="Incubator">Incubator</option>
              </select>
              <input
                type="date"
                value={oDeadline}
                onChange={(e) => setODeadline(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <select
              value={oCat}
              onChange={(e) => setOCat(e.target.value as IdeaCategory | 'Cross-Sector Innovation')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
            >
              <option value="Cross-Sector Innovation">Cross-Sector Innovation</option>
              {IDEA_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={oRegion}
                onChange={(e) => setORegion(e.target.value)}
                placeholder="Region"
                className="rounded-xl border border-slate-200 px-3 py-2"
              />
              <input
                type="text"
                value={oAward}
                onChange={(e) => setOAward(e.target.value)}
                placeholder="Award / Grant amount"
                className="rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <input
              type="url"
              required
              value={oSource}
              onChange={(e) => setOSource(e.target.value)}
              placeholder="Official source URL *"
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
            <textarea
              rows={2}
              value={oDesc}
              onChange={(e) => setODesc(e.target.value)}
              placeholder="Description..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
            <input
              type="text"
              value={oElig}
              onChange={(e) => setOElig(e.target.value)}
              placeholder="Eligibility summary..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
            <button
              type="submit"
              className="innova8-gradient w-full rounded-full py-2.5 font-semibold text-white cursor-pointer"
            >
              Verify &amp; Publish Listing
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: Moderation Cases & Appeals */}
      {tab === 'moderation' && (
        <div className="space-y-5 text-xs">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#0A0A2E]">Moderation Queue</h2>
            {db.moderationCases.map((mc) => (
              <div key={mc.id} className="rounded-xl border border-slate-200/80 bg-[#FAFAFF] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="uppercase text-[10px] font-bold text-[#7B2FFF]">{mc.targetType}</span>
                    <div className="font-bold text-sm text-[#0A0A2E]">{mc.targetTitle}</div>
                  </div>
                  <span className="rounded-full bg-slate-200 px-2.5 py-0.5 font-bold">{mc.status}</span>
                </div>
                <p className="text-slate-600">
                  <strong>Reason:</strong> {mc.reason} — {mc.details}
                </p>
                {mc.decisionNote && (
                  <p className="text-emerald-800 bg-emerald-50 rounded-lg p-2">
                    <strong>Decision ({mc.actionTaken}):</strong> {mc.decisionNote}
                  </p>
                )}
                {mc.status === 'Open' && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={modNotes[mc.id] || ''}
                      onChange={(e) => setModNotes((prev) => ({ ...prev, [mc.id]: e.target.value }))}
                      placeholder="Policy basis / moderator note..."
                      className="flex-1 min-w-[200px] rounded-lg border border-slate-200 bg-white px-3 py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        resolveModerationCase(
                          mc.id,
                          mc.targetType === 'opportunity' ? 'Mark Expired / Flag' : 'Restrict Visibility',
                          modNotes[mc.id] || 'Policy action enforced after review.'
                        )
                      }
                      className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white cursor-pointer"
                    >
                      Enforce Restriction
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        resolveModerationCase(mc.id, 'None', modNotes[mc.id] || 'Reviewed — no violation found.')
                      }
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      Dismiss Report
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#0A0A2E]">Appeals Queue ({db.appeals.length})</h2>
            {db.appeals.length === 0 ? (
              <p className="text-slate-500">No appeals currently awaiting review.</p>
            ) : (
              db.appeals.map((ap) => (
                <div key={ap.id} className="rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-[#0A0A2E]">Case {ap.caseId} • Status: {ap.status}</div>
                    <p className="text-slate-600">Grounds: {ap.grounds}</p>
                  </div>
                  {ap.status === 'Submitted' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => resolveAppeal(ap.id, 'Overturned', 'Appeal accepted upon review.')}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white cursor-pointer"
                      >
                        Overturn
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveAppeal(ap.id, 'Upheld', 'Original decision upheld.')}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold cursor-pointer"
                      >
                        Uphold
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: AI Quotas & Telemetry */}
      {tab === 'ai' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-[#0A0A2E] flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#7B2FFF]" />
                AI Quota Enforcement &amp; Cost Telemetry (20 Requests/Day Free Tier)
              </h2>
              <p className="text-slate-500 mt-0.5">
                Current user has used <strong>{aiUsedToday}/{DAILY_FREE_AI_QUOTA}</strong> requests today. PRD Section 14 requires verifying that the 21st request is gracefully blocked.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={simulateExhaustAIQuotaForTesting}
                className="rounded-full border border-amber-300 bg-amber-50 px-4 py-2 font-semibold text-amber-900 cursor-pointer"
              >
                Simulate 20/20 Quota Reached
              </button>
              <button
                type="button"
                onClick={resetTodayAIQuotaForTesting}
                className="rounded-full border border-slate-200 px-4 py-2 font-semibold text-slate-700 cursor-pointer"
              >
                Reset Today&apos;s Quota
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
            {db.aiUsage.slice(0, 12).map((u) => (
              <div key={u.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <span className="font-bold text-[#0A0A2E]">{u.feature}</span>
                  <span className="ml-2 text-slate-500">User: {u.userId}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-500">${u.estimatedCostUsd.toFixed(3)}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      u.status === 'quota_blocked'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {u.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Audit Trail & Pilot Analytics */}
      {tab === 'audit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#0A0A2E] flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#4F46E5]" />
              Privacy-Conscious Pilot Metrics
            </h2>
            <p className="text-slate-500">
              Counts computed strictly from live records — no private canvas content collected.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              {[
                ['Registered Users', db.users.length],
                ['Total Ideas', db.ideas.length],
                ['Active Projects', db.projects.filter((p) => p.status === 'Active').length],
                ['Completed Tasks', db.tasks.filter((t) => t.status === 'Completed').length],
                ['Supported Assumptions', db.assumptions.filter((a) => a.result === 'Supported').length],
                ['Analytics Events', db.analytics.length],
              ].map(([label, val]) => (
                <div key={String(label)} className="rounded-xl bg-[#FAFAFF] border border-slate-100 p-3">
                  <div className="text-slate-500">{label}</div>
                  <div className="mt-1 text-xl font-extrabold text-[#0A0A2E]">{val}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-2.5">
            <h2 className="font-display text-base font-bold text-[#0A0A2E] flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Immutable Security &amp; Governance Audit Log
            </h2>
            <div className="max-h-96 overflow-y-auto space-y-2">
              {db.auditLogs.map((log) => (
                <div key={log.id} className="rounded-xl bg-[#FAFAFF] border border-slate-100 p-3">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                    <span className="text-[#7B2FFF]">{log.action}</span>
                    <span>{new Date(log.timestamp).toLocaleString('en-GB')}</span>
                  </div>
                  <p className="mt-1 text-slate-700">{log.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
