import React, { useState } from 'react';
import {
  ArrowRight,
  BellRing,
  CalendarClock,
  CheckCircle2,
  Circle,
  Compass,
  FlaskConical,
  FolderKanban,
  Lightbulb,
  Lock,
  Plus,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { LAB_STAGES } from '../../types/innova8';

interface HomeViewProps {
  onOpenNewIdea: () => void;
  onOpenNewProject: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onOpenNewIdea, onOpenNewProject }) => {
  const {
    db,
    currentUser,
    setActiveNav,
    setSelectedProjectId,
    setAuthModalOpen,
    updateTaskStatus,
    updateProjectMeta,
    runDeadlineReminderSweep,
  } = usePlatform();

  const [newActionText, setNewActionText] = useState('');

  if (!currentUser) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 text-center max-w-2xl mx-auto my-8 shadow-xs">
        <div className="innova8-gradient mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-white">
          <Sparkles className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-display text-2xl sm:text-3xl font-extrabold text-[#0A0A2E]">
          Your Personal Innovation Command Center
        </h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Sign in or register to capture private idea drafts, track your Next Three Actions, run 8-stage Innovation Lab experiments, and receive opportunity deadline reminders.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="innova8-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white cursor-pointer"
          >
            Sign In / Switch Pilot Persona
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('ideas')}
            className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-[#0A0A2E] hover:border-[#7B2FFF] cursor-pointer"
          >
            Browse Public Ideas
          </button>
        </div>
      </div>
    );
  }

  const myProjects = db.projects.filter(
    (p) =>
      p.status !== 'Archived' &&
      (p.ownerId === currentUser.id || p.members.some((m) => m.userId === currentUser.id))
  );

  const primaryProject = myProjects[0] || null;

  const myTasks = db.tasks.filter(
    (t) =>
      t.status !== 'Completed' &&
      (t.assigneeId === currentUser.id || myProjects.some((p) => p.id === t.projectId))
  );

  const upcomingMilestones = db.milestones
    .filter((m) => !m.completed && myProjects.some((p) => p.id === m.projectId))
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate));

  const mySavedOpps = db.savedOpportunities
    .filter((s) => s.userId === currentUser.id)
    .map((s) => ({
      saved: s,
      opp: db.opportunities.find((o) => o.id === s.opportunityId),
    }))
    .filter((x): x is { saved: typeof x.saved; opp: NonNullable<typeof x.opp> } => !!x.opp)
    .sort((a, b) => a.opp.deadline.localeCompare(b.opp.deadline));

  const pendingInvitesForMe = db.invites.filter(
    (inv) => inv.toUserId === currentUser.id && inv.status === 'pending'
  );

  const handleToggleNextAction = (actionId: string) => {
    if (!primaryProject) return;
    const updated = primaryProject.nextThreeActions.map((a) =>
      a.id === actionId ? { ...a, completed: !a.completed } : a
    );
    updateProjectMeta(primaryProject.id, { nextThreeActions: updated });
  };

  const handleAddNextAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!primaryProject || !newActionText.trim()) return;
    const updated = [
      ...primaryProject.nextThreeActions,
      {
        id: `pna-${Date.now()}`,
        text: newActionText.trim(),
        completed: false,
        assigneeId: currentUser.id,
      },
    ];
    updateProjectMeta(primaryProject.id, { nextThreeActions: updated });
    setNewActionText('');
  };

  return (
    <div className="space-y-6">
      {/* Greeting & Quick-Action Bar */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#7B2FFF]/10 px-3 py-1 text-xs font-semibold text-[#5B1FCC]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7B2FFF]" />
              Personal Innovation Command Center
            </div>
            <h1 className="mt-2.5 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A0A2E]">
              Jambo, {currentUser.displayName.split(' ')[0]} — ready for your next milestone?
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {myProjects.length} active project{myProjects.length === 1 ? '' : 's'} •{' '}
              {myTasks.length} open task{myTasks.length === 1 ? '' : 's'} •{' '}
              {mySavedOpps.length} saved opportunit{mySavedOpps.length === 1 ? 'y' : 'ies'}
              {pendingInvitesForMe.length > 0 && (
                <span className="ml-2 font-semibold text-[#7B2FFF]">
                  • {pendingInvitesForMe.length} collaboration request awaiting response
                </span>
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onOpenNewIdea}
              className="innova8-gradient inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:opacity-95 transition cursor-pointer"
            >
              <Lightbulb className="h-4 w-4" />
              Create Idea
            </button>
            <button
              type="button"
              onClick={onOpenNewProject}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A0A2E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1A1A4E] transition cursor-pointer"
            >
              <FolderKanban className="h-4 w-4 text-[#00D4FF]" />
              Create Project
            </button>
            <button
              type="button"
              onClick={() => setActiveNav('opportunities')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0A0A2E] hover:border-[#7B2FFF] transition cursor-pointer"
            >
              <Compass className="h-4 w-4 text-[#7B2FFF]" />
              Explore Opportunities
            </button>
            <button
              type="button"
              onClick={() => setActiveNav('collaborate')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0A0A2E] hover:border-[#7B2FFF] transition cursor-pointer"
            >
              <Users className="h-4 w-4 text-[#4F46E5]" />
              Find Collaborators
            </button>
          </div>
        </div>
      </div>

      {/* Main 3-Column Command Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Next Three Actions + Active Projects & Lab Progress */}
        <div className="lg:col-span-7 space-y-6">
          {/* Next Three Actions Card */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-[#0A0A2E] flex items-center gap-2">
                  <Target className="h-4 w-4 text-[#7B2FFF]" />
                  Next Three Actions
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {primaryProject
                    ? `Focused execution actions for ${primaryProject.name}`
                    : 'Create an idea or project to establish your Next Three Actions.'}
                </p>
              </div>
              {primaryProject && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProjectId(primaryProject.id);
                    setActiveNav('projects');
                  }}
                  className="text-xs font-semibold text-[#7B2FFF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Workspace →
                </button>
              )}
            </div>

            {primaryProject ? (
              <div className="mt-4 space-y-2.5">
                {primaryProject.nextThreeActions.map((act) => (
                  <div
                    key={act.id}
                    onClick={() => handleToggleNextAction(act.id)}
                    className={`flex items-start gap-3 rounded-xl border p-3 transition cursor-pointer ${
                      act.completed
                        ? 'border-slate-100 bg-slate-50 text-slate-400 line-through'
                        : 'border-slate-200/80 bg-[#FAFAFF] hover:border-[#7B2FFF]/40 text-[#0A0A2E]'
                    }`}
                  >
                    {act.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="h-4 w-4 text-[#7B2FFF] shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 text-xs sm:text-sm font-medium">{act.text}</div>
                    {act.dueDate && (
                      <span className="text-[11px] font-medium text-slate-500 shrink-0">
                        Due {act.dueDate}
                      </span>
                    )}
                  </div>
                ))}

                <form onSubmit={handleAddNextAction} className="pt-2 flex gap-2">
                  <input
                    type="text"
                    value={newActionText}
                    onChange={(e) => setNewActionText(e.target.value)}
                    placeholder="Add next meaningful action..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#7B2FFF] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-[#0A0A2E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1A1A4E] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </form>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center">
                <p className="text-xs text-slate-500">
                  No active project yet. Capture your first idea in the Unified Canvas or start a Project Workspace.
                </p>
                <button
                  type="button"
                  onClick={onOpenNewIdea}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#7B2FFF] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Capture First Idea
                </button>
              </div>
            )}
          </div>

          {/* Active Projects & Innovation Lab Stage Progress */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#0A0A2E] flex items-center gap-2">
                <FlaskConical className="h-4 w-4 text-[#4F46E5]" />
                Active Projects &amp; Innovation Lab Progression
              </h2>
              <button
                type="button"
                onClick={() => setActiveNav('projects')}
                className="text-xs font-semibold text-[#7B2FFF] hover:underline cursor-pointer"
              >
                All Projects
              </button>
            </div>

            {myProjects.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                Convert an idea into a project or join a team in Collaborate to track progression here.
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {myProjects.map((proj) => {
                  const stageIdx = LAB_STAGES.findIndex((s) => s.id === proj.labStage);
                  const pct = Math.round(((stageIdx + 1) / LAB_STAGES.length) * 100);
                  const untestedCount = db.assumptions.filter(
                    (a) => a.projectId === proj.id && a.result === 'Untested'
                  ).length;

                  return (
                    <div
                      key={proj.id}
                      className="rounded-2xl border border-slate-200/80 p-4 hover:border-[#7B2FFF]/40 transition"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-display text-sm sm:text-base font-bold text-[#0A0A2E]">
                              {proj.name}
                            </h3>
                            {proj.visibility === 'private' && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                                <Lock className="h-2.5 w-2.5" /> Private
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">{proj.description}</p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                            Status: {proj.status}
                          </span>
                          <span className="rounded-full bg-[#7B2FFF]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5B1FCC]">
                            Lab {stageIdx + 1}/8: {LAB_STAGES[stageIdx]?.label}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full innova8-gradient" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                          <span>
                            {proj.members.length} member{proj.members.length === 1 ? '' : 's'} •{' '}
                            {untestedCount} untested assumption{untestedCount === 1 ? '' : 's'}
                          </span>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedProjectId(proj.id);
                                setActiveNav('lab');
                              }}
                              className="font-semibold text-[#4F46E5] hover:underline cursor-pointer"
                            >
                              Open Lab Stage
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedProjectId(proj.id);
                                setActiveNav('projects');
                              }}
                              className="font-semibold text-[#0A0A2E] hover:text-[#7B2FFF] cursor-pointer"
                            >
                              Workspace →
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tasks Needing Attention */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <h2 className="font-display text-base font-bold text-[#0A0A2E]">
              Tasks Due &amp; Needing Attention ({myTasks.length})
            </h2>
            {myTasks.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">All assigned tasks are completed.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {myTasks.slice(0, 5).map((task) => {
                  const proj = db.projects.find((p) => p.id === task.projectId);
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#FAFAFF] p-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              task.status === 'Blocked'
                                ? 'bg-rose-100 text-rose-700'
                                : task.status === 'In Progress'
                                ? 'bg-indigo-100 text-indigo-700'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {task.status}
                          </span>
                          <span className="text-xs font-bold text-[#0A0A2E] truncate">{task.title}</span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {proj?.name} {task.dueDate ? `• Due ${task.dueDate}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateTaskStatus(task.id, 'Completed')}
                        className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:border-emerald-300 cursor-pointer"
                      >
                        Mark Done
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right 5 Cols: Saved Opportunities & Deadlines + Milestones + Recent Activity */}
        <div className="lg:col-span-5 space-y-6">
          {/* Saved Opportunities & Deadline Reminders */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0A0A2E] flex items-center gap-2">
                <BellRing className="h-4 w-4 text-[#7B2FFF]" />
                Saved Opportunities &amp; Deadlines
              </h2>
              <button
                type="button"
                onClick={runDeadlineReminderSweep}
                className="rounded-full bg-[#7B2FFF]/10 px-3 py-1 text-[11px] font-semibold text-[#5B1FCC] hover:bg-[#7B2FFF]/15 cursor-pointer"
              >
                Check Reminders
              </button>
            </div>

            {mySavedOpps.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-5 text-center">
                <p className="text-xs text-slate-500">
                  Save verified grants, fellowships, or challenges to get automated deadline reminders.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveNav('opportunities')}
                  className="mt-2.5 text-xs font-semibold text-[#7B2FFF] hover:underline cursor-pointer"
                >
                  Browse Opportunities →
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {mySavedOpps.map(({ saved, opp }) => (
                  <div
                    key={opp.id}
                    onClick={() => setActiveNav('opportunities')}
                    className="rounded-xl border border-slate-200/80 p-3.5 hover:border-[#7B2FFF]/40 transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#7B2FFF]">{opp.type}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          opp.status === 'Closing Soon'
                            ? 'bg-amber-100 text-amber-800'
                            : opp.status === 'Expired'
                            ? 'bg-slate-200 text-slate-600'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {opp.status}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-[#0A0A2E]">{opp.title}</div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Closes {opp.deadline}</span>
                      <span>
                        {saved.reminderEnabled
                          ? `Reminders: ${saved.reminderLeadDays.join('d, ')}d`
                          : 'Reminders paused'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Milestones */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <h2 className="font-display text-base font-bold text-[#0A0A2E] flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-[#4F46E5]" />
              Upcoming Milestones
            </h2>
            {upcomingMilestones.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">No pending milestones across your active projects.</p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {upcomingMilestones.slice(0, 4).map((ms) => {
                  const proj = db.projects.find((p) => p.id === ms.projectId);
                  return (
                    <div key={ms.id} className="rounded-xl border border-slate-100 bg-[#FAFAFF] p-3">
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-semibold text-[#4F46E5]">{proj?.name}</span>
                        <span>Target: {ms.targetDate}</span>
                      </div>
                      <div className="mt-1 text-xs font-bold text-[#0A0A2E]">{ms.title}</div>
                      <div className="mt-0.5 text-[11px] text-slate-600">{ms.deliverable}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* My Private & Published Ideas Quick Summary */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#0A0A2E]">My Idea Drafts &amp; Canvases</h2>
              <button
                type="button"
                onClick={() => setActiveNav('ideas')}
                className="text-xs font-semibold text-[#7B2FFF] hover:underline cursor-pointer"
              >
                Open Ideas Hub
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {db.ideas
                .filter((i) => i.ownerId === currentUser.id && i.status !== 'Archived')
                .map((idea) => (
                  <div
                    key={idea.id}
                    onClick={() => setActiveNav('ideas')}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0A0A2E] truncate">{idea.title}</div>
                      <div className="text-[11px] text-slate-500">
                        {idea.status} • {idea.category}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        idea.visibility === 'private'
                          ? 'bg-slate-900 text-white'
                          : idea.visibility === 'team'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {idea.visibility}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
