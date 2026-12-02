import React, { useMemo, useState } from 'react';
import {
  Award,
  Download,
  ExternalLink,
  FolderKanban,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { IDEA_CATEGORIES, Project } from '../../types/innova8';

export const ShowcaseView: React.FC = () => {
  const { db, currentUser, setSelectedProjectId, setActiveNav } = usePlatform();
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [selectedStory, setSelectedStory] = useState<Project | null>(null);

  // Strictly permission-approved public projects only!
  const publishedProjects = useMemo(() => {
    return db.projects.filter(
      (p) =>
        p.visibility === 'public' &&
        p.status !== 'Archived' &&
        p.showcase.published &&
        p.showcase.ownerConsentConfirmed &&
        (categoryFilter === 'ALL' ? true : p.category === categoryFilter)
    );
  }, [db.projects, categoryFilter]);

  const handleExportPortfolio = (proj: Project) => {
    const owner = db.users.find((u) => u.id === proj.ownerId);
    const portfolioDoc = {
      exportedAt: new Date().toISOString(),
      platform: 'INNOVA8 Public Showcase Portfolio',
      project: {
        name: proj.name,
        category: proj.category,
        status: proj.status,
        labStage: proj.labStage,
        owner: owner?.displayName,
        contributors: proj.members.map((m) => ({
          name: db.users.find((u) => u.id === m.userId)?.displayName || m.userId,
          role: m.role,
        })),
        tagline: proj.showcase.tagline,
        problem: proj.showcase.problemSummary,
        solution: proj.showcase.solutionSummary,
        story: proj.showcase.projectStory,
        outcomes: proj.showcase.outcomes,
        lessonsLearned: proj.showcase.lessonsLearned,
        demoUrl: proj.showcase.demoUrl,
      },
    };
    const blob = new Blob([JSON.stringify(portfolioDoc, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `innova8-showcase-${proj.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A0A2E]">
            Public Showcase
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Permission-approved public projects demonstrating real validation, prototypes, and lessons learned. Internal workspace notes remain private.
          </p>
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter showcase by category"
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold"
        >
          <option value="ALL">All Categories ({publishedProjects.length})</option>
          {IDEA_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {publishedProjects.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <Award className="h-9 w-9 text-[#7B2FFF] mx-auto" />
          <h3 className="mt-3 font-display text-lg font-bold text-[#0A0A2E]">No Showcase Projects in Category</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {publishedProjects.map((proj) => {
            const owner = db.users.find((u) => u.id === proj.ownerId);
            return (
              <div
                key={proj.id}
                onClick={() => setSelectedStory(proj)}
                className="group overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xs hover:-translate-y-1 hover:border-[#7B2FFF]/40 hover:shadow-xl hover:shadow-[#7B2FFF]/5 transition cursor-pointer flex flex-col"
              >
                <div className="aspect-[16/9] bg-[#0A0A2E] relative overflow-hidden">
                  <img
                    src={proj.showcase.coverImage}
                    alt={proj.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="rounded-full bg-[#0A0A2E]/85 backdrop-blur px-3 py-1 text-[11px] font-semibold text-[#00D4FF]">
                      {proj.category}
                    </span>
                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-[#0A0A2E] uppercase">
                      Stage: {proj.labStage}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#0A0A2E] group-hover:text-[#7B2FFF] transition">
                      {proj.name}
                    </h2>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {proj.showcase.tagline || proj.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[#7B2FFF]" />
                      Lead: <strong className="text-[#0A0A2E]">{owner?.displayName}</strong> ({proj.members.length} team)
                    </span>
                    <span className="font-semibold text-[#7B2FFF]">Read Story →</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Showcase Detail Story Modal */}
      {selectedStory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-3xl bg-white overflow-hidden shadow-2xl my-8">
            <div className="aspect-[21/9] bg-[#0A0A2E] relative">
              <img
                src={selectedStory.showcase.coverImage}
                alt={selectedStory.name}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedStory(null)}
                className="absolute top-4 right-4 rounded-full bg-white/90 p-2 text-[#0A0A2E] hover:bg-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                    <ShieldCheck className="h-4 w-4" /> Consent-Verified Public Showcase
                  </div>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0A0A2E]">
                    {selectedStory.name}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(currentUser?.id === selectedStory.ownerId || currentUser) && (
                    <button
                      type="button"
                      onClick={() => handleExportPortfolio(selectedStory)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 font-semibold text-[#0A0A2E] hover:border-[#7B2FFF] cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export Portfolio JSON
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProjectId(selectedStory.id);
                      setSelectedStory(null);
                      setActiveNav('projects');
                    }}
                    className="innova8-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-semibold text-white cursor-pointer"
                  >
                    <FolderKanban className="h-3.5 w-3.5" />
                    Open Public Workspace
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#FAFAFF] border border-slate-100 p-4">
                  <div className="font-bold uppercase text-[10px] text-slate-500">Problem</div>
                  <p className="mt-1 text-slate-700 leading-relaxed">
                    {selectedStory.showcase.problemSummary || selectedStory.description}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAFAFF] border border-slate-100 p-4">
                  <div className="font-bold uppercase text-[10px] text-[#7B2FFF]">Solution</div>
                  <p className="mt-1 text-slate-700 leading-relaxed">
                    {selectedStory.showcase.solutionSummary || selectedStory.objectives}
                  </p>
                </div>
              </div>

              {selectedStory.showcase.projectStory && (
                <div>
                  <div className="font-bold text-[#0A0A2E] mb-1">Development &amp; Validation Journey</div>
                  <p className="text-slate-600 leading-relaxed">{selectedStory.showcase.projectStory}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {selectedStory.showcase.outcomes && (
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
                    <div className="font-bold text-emerald-900">Verified Outcomes</div>
                    <p className="mt-1 text-emerald-950/80">{selectedStory.showcase.outcomes}</p>
                  </div>
                )}
                {selectedStory.showcase.lessonsLearned && (
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
                    <div className="font-bold text-indigo-900">Lessons Learned</div>
                    <p className="mt-1 text-indigo-950/80">{selectedStory.showcase.lessonsLearned}</p>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-500">Contributors:</span>
                  {selectedStory.members.map((m) => {
                    const u = db.users.find((x) => x.id === m.userId);
                    return (
                      <span
                        key={m.userId}
                        className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-[#0A0A2E]"
                      >
                        {u?.displayName} ({m.role})
                      </span>
                    );
                  })}
                </div>

                {selectedStory.showcase.demoUrl && (
                  <a
                    href={selectedStory.showcase.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#7B2FFF] hover:underline"
                  >
                    Live Prototype Demo <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
