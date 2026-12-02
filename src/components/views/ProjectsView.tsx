import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Calendar,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  FolderKanban,
  Lock,
  MessageSquare,
  Plus,
  Sparkles,
  Trash2,
  UserMinus,
  Users,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import {
  IDEA_CATEGORIES,
  IdeaCategory,
  LAB_STAGES,
  ProjectFileLink,
  ProjectStatus,
  SKILL_CATALOG,
  TaskPriority,
  TaskStatus,
  VisibilityLevel,
} from '../../types/innova8';
import { InnovationLabView } from './InnovationLabView';
import { AIPlannedProjectPack, DAILY_FREE_AI_QUOTA } from '../../lib/aiService';

interface ProjectsViewProps {
  externalCreateTrigger: number;
}

type WorkspaceTab =
  | 'overview'
  | 'tasks'
  | 'milestones'
  | 'lab'
  | 'evidence'
  | 'team'
  | 'files'
  | 'activity'
  | 'settings';

export const ProjectsView: React.FC<ProjectsViewProps> = ({ externalCreateTrigger }) => {
  const {
    db,
    currentUser,
    visibleProjects,
    selectedProjectId,
    setSelectedProjectId,
    setSelectedIdeaId,
    setActiveNav,
    canEditProject,
    isProjectOwner,
    createProject,
    updateProjectMeta,
    updateProjectShowcase,
    addProjectFile,
    saveTask,
    updateTaskStatus,
    addTaskComment,
    deleteTask,
    saveMilestone,
    toggleMilestoneComplete,
    deleteMilestone,
    removeProjectMember,
    initiateOwnershipTransfer,
    respondOwnershipTransfer,
    addComment,
    requestAIProjectPlan,
    aiUsedToday,
  } = usePlatform();

  const [wsTab, setWsTab] = useState<WorkspaceTab>('overview');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [taskViewMode, setTaskViewMode] = useState<'board' | 'list'>('board');
  const [taskStatusFilter, setTaskStatusFilter] = useState<string>('ALL');

  // Create Project Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pObj, setPObj] = useState('');
  const [pCat, setPCat] = useState<IdeaCategory>('AgriTech & Food Systems');
  const [pVis, setPVis] = useState<VisibilityLevel>('private');
  const [pStatus, setPStatus] = useState<ProjectStatus>('Active');
  const [pSeeking, setPSeeking] = useState(true);
  const [pRoles, setPRoles] = useState('');
  const [pSkills, setPSkills] = useState<string[]>([]);

  // Task Modal
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [tTitle, setTTitle] = useState('');
  const [tDesc, setTDesc] = useState('');
  const [tPriority, setTPriority] = useState<TaskPriority>('High');
  const [tAssignee, setTAssignee] = useState('');
  const [tDue, setTDue] = useState('2026-12-10');
  const [tMilestoneId, setTMilestoneId] = useState('');
  const [taskCommentInputs, setTaskCommentInputs] = useState<Record<string, string>>({});

  // AI-03 Planner State
  const [aiPlanModalOpen, setAiPlanModalOpen] = useState(false);
  const [aiPlan, setAiPlan] = useState<AIPlannedProjectPack | null>(null);
  const [selectedAITaskIndices, setSelectedAITaskIndices] = useState<number[]>([0, 1, 2, 3]);

  // Milestone Modal
  const [msModalOpen, setMsModalOpen] = useState(false);
  const [msTitle, setMsTitle] = useState('');
  const [msDeliv, setMsDeliv] = useState('');
  const [msDate, setMsDate] = useState('2026-12-15');

  // File Modal
  const [fileTitle, setFileTitle] = useState('');
  const [fileType, setFileType] = useState<ProjectFileLink['type']>('Prototype');
  const [fileUrl, setFileUrl] = useState('');
  const [fileNotes, setFileNotes] = useState('');

  // Ownership Transfer State
  const [transferToUser, setTransferToUser] = useState('');
  const [transferReason, setTransferReason] = useState('');

  // Activity Comment
  const [projComment, setProjComment] = useState('');

  useEffect(() => {
    if (externalCreateTrigger > 0) {
      setCreateOpen(true);
    }
  }, [externalCreateTrigger]);

  const filteredProjects = visibleProjects.filter((p) =>
    statusFilter === 'ALL' ? true : p.status === statusFilter
  );

  const activeProject =
    visibleProjects.find((p) => p.id === selectedProjectId) || filteredProjects[0] || null;

  const editable = activeProject ? canEditProject(activeProject) : false;
  const owner = activeProject ? isProjectOwner(activeProject) : false;

  const pendingTransferForProject = activeProject
    ? db.ownershipTransfers.find((o) => o.projectId === activeProject.id && o.status === 'pending')
    : undefined;

  const handleCreateProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    const created = createProject({
      name: pName,
      description: pDesc || 'Structured project workspace.',
      objectives: pObj || 'Validate core assumptions and complete initial milestone.',
      category: pCat,
      visibility: pVis,
      status: pStatus,
      seekingCollaborators: pSeeking,
      openRoles: pRoles
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean),
      skillsNeeded: pSkills,
    });
    if (created) {
      setCreateOpen(false);
      setPName('');
      setPDesc('');
      setPObj('');
      setPRoles('');
      setPSkills([]);
    }
  };

  const handleTriggerAIPlanner = () => {
    if (!activeProject) return;
    const draft = requestAIProjectPlan({
      projectName: activeProject.name,
      objectives: activeProject.objectives,
      labStage: activeProject.labStage,
    });
    if (draft) {
      setAiPlan(draft);
      setSelectedAITaskIndices(draft.tasks.map((_, i) => i));
      setAiPlanModalOpen(true);
    }
  };

  const handleConfirmAIPlan = () => {
    if (!activeProject || !aiPlan || !currentUser) return;
    selectedAITaskIndices.forEach((idx) => {
      const item = aiPlan.tasks[idx];
      if (!item) return;
      const due = new Date(Date.now() + item.dueInDays * 86400000).toISOString().slice(0, 10);
      saveTask({
        projectId: activeProject.id,
        title: item.title,
        description: item.description,
        status: 'To Do',
        priority: item.priority,
        assigneeId: currentUser.id,
        dueDate: due,
        aiGenerated: true,
      });
    });
    setAiPlanModalOpen(false);
    setAiPlan(null);
  };

  const projectTasks = activeProject
    ? db.tasks.filter(
        (t) =>
          t.projectId === activeProject.id &&
          (taskStatusFilter === 'ALL' ? true : t.status === taskStatusFilter)
      )
    : [];

  const projectMilestones = activeProject
    ? db.milestones.filter((m) => m.projectId === activeProject.id)
    : [];

  const projectAssumptions = activeProject
    ? db.assumptions.filter((a) => a.projectId === activeProject.id)
    : [];

  return (
    <div className="space-y-6">
      {/* Header + Project Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A0A2E]">
            Projects &amp; Execution Workspace
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage tasks, milestones, team permissions, validation evidence, and Showcase publishing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter projects by status"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium"
          >
            <option value="ALL">All Statuses ({visibleProjects.length})</option>
            <option value="Draft">Draft</option>
            <option value="Active">Active</option>
            <option value="On Hold">On Hold</option>
            <option value="Completed">Completed</option>
            <option value="Archived">Archived</option>
          </select>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="innova8-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Project
          </button>
        </div>
      </div>

      {/* Horizontal Project Selector Strip */}
      <div className="flex gap-3 overflow-x-auto pb-1">
        {filteredProjects.map((p) => {
          const selected = activeProject?.id === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedProjectId(p.id)}
              className={`shrink-0 rounded-2xl border px-4 py-3 text-left transition cursor-pointer min-w-[230px] max-w-[280px] ${
                selected
                  ? 'border-[#7B2FFF] bg-white ring-2 ring-[#7B2FFF]/15'
                  : 'border-slate-200/90 bg-white/80 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase">
                <span className="text-[#7B2FFF]">{p.status}</span>
                <span className="text-slate-400">Lab: {p.labStage}</span>
              </div>
              <div className="mt-1 text-xs font-bold text-[#0A0A2E] truncate flex items-center gap-1.5">
                {p.visibility === 'private' && <Lock className="h-3 w-3 text-slate-500 shrink-0" />}
                <span className="truncate">{p.name}</span>
              </div>
            </button>
          );
        })}
      </div>

      {!activeProject ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-12 text-center">
          <FolderKanban className="h-9 w-9 text-[#7B2FFF] mx-auto" />
          <h3 className="mt-3 font-display text-lg font-bold">No Projects Match Filter</h3>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Pending Ownership Transfer Consent Banner (TRUST-02) */}
          {pendingTransferForProject && currentUser?.id === pendingTransferForProject.toUserId && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950">
              <div className="flex items-center gap-2.5">
                <ArrowRightLeft className="h-5 w-5 text-amber-700 shrink-0" />
                <div>
                  <strong>Pending Ownership Transfer Requires Your Acceptance:</strong> The current owner invited you to become Owner of <strong>{activeProject.name}</strong> ({pendingTransferForProject.reason}).
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => respondOwnershipTransfer(pendingTransferForProject.id, true)}
                  className="rounded-full bg-emerald-700 px-4 py-1.5 font-semibold text-white cursor-pointer"
                >
                  Accept Ownership
                </button>
                <button
                  type="button"
                  onClick={() => respondOwnershipTransfer(pendingTransferForProject.id, false)}
                  className="rounded-full border border-amber-400 bg-white px-3.5 py-1.5 font-semibold cursor-pointer"
                >
                  Decline
                </button>
              </div>
            </div>
          )}

          {/* Project Workspace Header & 9 Module Tabs */}
          <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#0A0A2E] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Status: {activeProject.status}
                  </span>
                  <span className="rounded-full bg-[#7B2FFF]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5B1FCC]">
                    Innovation Lab: Stage {LAB_STAGES.find((s) => s.id === activeProject.labStage)?.number}/8 ({activeProject.labStage.toUpperCase()})
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 uppercase">
                    {activeProject.visibility}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-xl sm:text-2xl font-extrabold text-[#0A0A2E]">
                  {activeProject.name}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-3xl">{activeProject.description}</p>
              </div>

              {editable && (
                <button
                  type="button"
                  onClick={handleTriggerAIPlanner}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#7B2FFF]/30 bg-[#7B2FFF]/5 px-4 py-2 text-xs font-semibold text-[#5B1FCC] hover:bg-[#7B2FFF]/10 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#7B2FFF]" />
                  AI-03 Project Planner ({aiUsedToday}/{DAILY_FREE_AI_QUOTA})
                </button>
              )}
            </div>

            {/* 9 Sub-Module Navigation Tabs */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 pt-4">
              {(
                [
                  { id: 'overview', label: 'Overview' },
                  { id: 'tasks', label: `Tasks (${db.tasks.filter((t) => t.projectId === activeProject.id).length})` },
                  { id: 'milestones', label: `Milestones (${projectMilestones.length})` },
                  { id: 'lab', label: 'Innovation Lab' },
                  { id: 'evidence', label: `Validation Evidence (${projectAssumptions.length})` },
                  { id: 'team', label: `Team (${activeProject.members.length})` },
                  { id: 'files', label: `Files & Links (${activeProject.files.length})` },
                  { id: 'activity', label: 'Activity' },
                  { id: 'settings', label: 'Settings' },
                ] as { id: WorkspaceTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setWsTab(t.id)}
                  className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    wsTab === t.id
                      ? 'bg-[#0A0A2E] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* MODULE 1: OVERVIEW */}
          {wsTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-2xl border border-slate-200/90 bg-white p-6 space-y-4">
                <h3 className="font-display text-base font-bold text-[#0A0A2E]">Project Objectives &amp; Source Context</h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {activeProject.objectives}
                </p>

                {activeProject.sourceIdeaId && (
                  <div className="rounded-xl bg-[#FAFAFF] border border-slate-200/80 p-3.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-[#7B2FFF]">Linked Source Idea Canvas:</span>{' '}
                      <span className="text-slate-700">
                        {db.ideas.find((i) => i.id === activeProject.sourceIdeaId)?.title || activeProject.sourceIdeaId}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIdeaId(activeProject.sourceIdeaId!);
                        setActiveNav('ideas');
                      }}
                      className="font-semibold text-[#7B2FFF] hover:underline shrink-0 cursor-pointer"
                    >
                      Inspect Idea →
                    </button>
                  </div>
                )}

                <div className="pt-2">
                  <div className="text-xs font-bold text-[#0A0A2E] mb-2">Next Three Actions</div>
                  <div className="space-y-2">
                    {activeProject.nextThreeActions.map((act) => (
                      <div
                        key={act.id}
                        onClick={() => {
                          if (!editable) return;
                          updateProjectMeta(activeProject.id, {
                            nextThreeActions: activeProject.nextThreeActions.map((a) =>
                              a.id === act.id ? { ...a, completed: !a.completed } : a
                            ),
                          });
                        }}
                        className={`flex items-center gap-2.5 rounded-xl border p-3 text-xs ${
                          editable ? 'cursor-pointer' : ''
                        } ${act.completed ? 'border-slate-100 bg-slate-50 text-slate-400 line-through' : 'border-slate-200 bg-[#FAFAFF]'}`}
                      >
                        {act.completed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="h-4 w-4 text-[#7B2FFF] shrink-0" />
                        )}
                        <span>{act.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-slate-200/90 bg-white p-6 space-y-4 text-xs">
                <h3 className="font-display text-base font-bold text-[#0A0A2E]">Execution Snapshot</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#FAFAFF] border border-slate-100 p-3.5">
                    <div className="text-slate-500">Tasks Completed</div>
                    <div className="mt-1 text-xl font-extrabold text-[#0A0A2E]">
                      {db.tasks.filter((t) => t.projectId === activeProject.id && t.status === 'Completed').length} /{' '}
                      {db.tasks.filter((t) => t.projectId === activeProject.id).length}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#FAFAFF] border border-slate-100 p-3.5">
                    <div className="text-slate-500">Milestones Reached</div>
                    <div className="mt-1 text-xl font-extrabold text-[#0A0A2E]">
                      {projectMilestones.filter((m) => m.completed).length} / {projectMilestones.length}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#FAFAFF] border border-slate-100 p-3.5">
                    <div className="text-slate-500">Supported Assumptions</div>
                    <div className="mt-1 text-xl font-extrabold text-emerald-700">
                      {projectAssumptions.filter((a) => a.result === 'Supported').length}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#FAFAFF] border border-slate-100 p-3.5">
                    <div className="text-slate-500">Showcase Status</div>
                    <div className="mt-1 text-sm font-bold text-[#7B2FFF]">
                      {activeProject.showcase.published ? 'Published Publicly' : 'Not Published'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODULE 2: TASKS (Kanban + List) */}
          {wsTab === 'tasks' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2">
                  <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setTaskViewMode('board')}
                      className={`rounded-md px-3 py-1 cursor-pointer ${
                        taskViewMode === 'board' ? 'bg-white text-[#0A0A2E] shadow-2xs' : 'text-slate-600'
                      }`}
                    >
                      Board
                    </button>
                    <button
                      type="button"
                      onClick={() => setTaskViewMode('list')}
                      className={`rounded-md px-3 py-1 cursor-pointer ${
                        taskViewMode === 'list' ? 'bg-white text-[#0A0A2E] shadow-2xs' : 'text-slate-600'
                      }`}
                    >
                      List
                    </button>
                  </div>
                  <select
                    value={taskStatusFilter}
                    onChange={(e) => setTaskStatusFilter(e.target.value)}
                    aria-label="Filter tasks"
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs bg-white"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Blocked">Blocked</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                {editable && (
                  <button
                    type="button"
                    onClick={() => {
                      setTTitle('');
                      setTDesc('');
                      setTAssignee(currentUser?.id || '');
                      setTMilestoneId(projectMilestones[0]?.id || '');
                      setTaskModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0A0A2E] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Task
                  </button>
                )}
              </div>

              {taskViewMode === 'board' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {(['To Do', 'In Progress', 'Blocked', 'Completed'] as TaskStatus[]).map((col) => {
                    const colTasks = projectTasks.filter((t) => t.status === col);
                    return (
                      <div key={col} className="rounded-2xl border border-slate-200/80 bg-white p-3.5 space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-[#0A0A2E] px-1">
                          <span>{col}</span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                            {colTasks.length}
                          </span>
                        </div>
                        <div className="space-y-2.5">
                          {colTasks.map((task) => {
                            const assignee = db.users.find((u) => u.id === task.assigneeId);
                            return (
                              <div
                                key={task.id}
                                className="rounded-xl border border-slate-200/80 bg-[#FAFAFF] p-3 space-y-2 text-xs"
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                      task.priority === 'Critical'
                                        ? 'bg-rose-100 text-rose-800'
                                        : task.priority === 'High'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-slate-200 text-slate-700'
                                    }`}
                                  >
                                    {task.priority}
                                  </span>
                                  {task.aiGenerated && (
                                    <span className="text-[10px] font-semibold text-[#7B2FFF]">AI Drafted</span>
                                  )}
                                </div>
                                <div className="font-bold text-[#0A0A2E]">{task.title}</div>
                                {task.description && (
                                  <p className="text-[11px] text-slate-600">{task.description}</p>
                                )}
                                <div className="flex items-center justify-between text-[11px] text-slate-500">
                                  <span>{assignee?.displayName.split(' ')[0] || 'Unassigned'}</span>
                                  {task.dueDate && <span>Due {task.dueDate}</span>}
                                </div>

                                {editable && (
                                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between gap-2">
                                    <select
                                      value={task.status}
                                      onChange={(e) => updateTaskStatus(task.id, e.target.value as TaskStatus)}
                                      aria-label="Update task status"
                                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold"
                                    >
                                      <option value="To Do">To Do</option>
                                      <option value="In Progress">In Progress</option>
                                      <option value="Blocked">Blocked</option>
                                      <option value="Completed">Completed</option>
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() => deleteTask(task.id)}
                                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                )}

                                {/* Task comments */}
                                {task.comments.length > 0 && (
                                  <div className="space-y-1 pt-1">
                                    {task.comments.map((c) => (
                                      <div key={c.id} className="rounded bg-white px-2 py-1 text-[11px] text-slate-600">
                                        {c.text}
                                      </div>
                                    ))}
                                  </div>
                                )}
                                {editable && (
                                  <form
                                    onSubmit={(e) => {
                                      e.preventDefault();
                                      const txt = taskCommentInputs[task.id] || '';
                                      if (!txt.trim()) return;
                                      addTaskComment(task.id, txt);
                                      setTaskCommentInputs((prev) => ({ ...prev, [task.id]: '' }));
                                    }}
                                    className="flex gap-1"
                                  >
                                    <input
                                      type="text"
                                      value={taskCommentInputs[task.id] || ''}
                                      onChange={(e) =>
                                        setTaskCommentInputs((prev) => ({ ...prev, [task.id]: e.target.value }))
                                      }
                                      placeholder="Add note..."
                                      className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px]"
                                    />
                                  </form>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
                  {projectTasks.map((t) => (
                    <div key={t.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="font-bold text-[#0A0A2E]">{t.title}</div>
                        <div className="text-slate-500 mt-0.5">{t.description}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold">{t.status}</span>
                        {t.dueDate && <span className="text-slate-500">Due {t.dueDate}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MODULE 3: MILESTONES */}
          {wsTab === 'milestones' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0A0A2E]">Project Milestones</h3>
                  <p className="text-xs text-slate-500">Track concrete deliverables, target dates, and completion evidence.</p>
                </div>
                {editable && (
                  <button
                    type="button"
                    onClick={() => setMsModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0A0A2E] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Create Milestone
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {projectMilestones.map((ms) => (
                  <div
                    key={ms.id}
                    className="rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {ms.completed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Calendar className="h-4 w-4 text-[#7B2FFF]" />
                        )}
                        <span className="font-display text-sm font-bold text-[#0A0A2E]">{ms.title}</span>
                        <span className="text-xs text-slate-500">Target: {ms.targetDate}</span>
                      </div>
                      <p className="text-xs text-slate-600">Deliverable: {ms.deliverable}</p>
                      {ms.evidenceNote && (
                        <p className="text-[11px] text-emerald-800 bg-emerald-50 rounded-lg px-2.5 py-1 inline-block">
                          Evidence: {ms.evidenceNote}
                        </p>
                      )}
                    </div>

                    {editable && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            toggleMilestoneComplete(
                              ms.id,
                              ms.completed ? ms.evidenceNote : ms.evidenceNote || 'Deliverable verified by project team.'
                            )
                          }
                          className="rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold hover:border-[#7B2FFF] cursor-pointer"
                        >
                          {ms.completed ? 'Reopen' : 'Mark Completed'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMilestone(ms.id)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODULE 4: EMBEDDED INNOVATION LAB */}
          {wsTab === 'lab' && <InnovationLabView embeddedProjectId={activeProject.id} />}

          {/* MODULE 5: VALIDATION EVIDENCE */}
          {wsTab === 'evidence' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0A0A2E]">Validation Evidence &amp; Decisions</h3>
                  <p className="text-xs text-slate-500">
                    Consolidated record of tested vs. untested hypotheses for {activeProject.name}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setWsTab('lab')}
                  className="text-xs font-semibold text-[#7B2FFF] hover:underline cursor-pointer"
                >
                  Edit in Innovation Lab →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projectAssumptions.map((a) => (
                  <div key={a.id} className="rounded-2xl border border-slate-200/80 bg-[#FAFAFF] p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold uppercase text-[10px] text-slate-500">Risk: {a.risk}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          a.result === 'Supported'
                            ? 'bg-emerald-100 text-emerald-800'
                            : a.result === 'Rejected'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {a.result} • {a.decision}
                      </span>
                    </div>
                    <div className="font-bold text-[#0A0A2E]">{a.assumption}</div>
                    <p className="text-slate-600">
                      <strong>Evidence:</strong> {a.evidence || 'No evidence recorded yet (Untested).'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODULE 6: TEAM & STRUCTURED OWNERSHIP TRANSFER */}
          {wsTab === 'team' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-[#0A0A2E] flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#7B2FFF]" />
                    Authorized Project Members ({activeProject.members.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveNav('collaborate')}
                    className="text-xs font-semibold text-[#7B2FFF] hover:underline cursor-pointer"
                  >
                    Invite Collaborators →
                  </button>
                </div>

                <div className="space-y-2.5">
                  {activeProject.members.map((m) => {
                    const u = db.users.find((x) => x.id === m.userId);
                    return (
                      <div
                        key={m.userId}
                        className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#FAFAFF] p-3.5 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <span className="innova8-gradient flex h-9 w-9 items-center justify-center rounded-full font-bold text-white">
                            {u?.avatarInitials || 'MB'}
                          </span>
                          <div>
                            <div className="font-bold text-[#0A0A2E]">{u?.displayName || m.userId}</div>
                            <div className="text-[11px] text-slate-500">{u?.headline}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-white border border-slate-200 px-2.5 py-1 text-[11px] font-bold">
                            {m.role}
                          </span>
                          {owner && m.userId !== activeProject.ownerId && (
                            <button
                              type="button"
                              onClick={() => removeProjectMember(activeProject.id, m.userId)}
                              title="Revoke member access immediately"
                              className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <UserMinus className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Structured Ownership Transfer (Section 8.6 / TRUST-02) */}
              <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-3 text-xs">
                <h3 className="font-display text-base font-bold text-[#0A0A2E] flex items-center gap-2">
                  <ArrowRightLeft className="h-4 w-4 text-[#4F46E5]" />
                  Structured Ownership Transfer
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  Ownership is never changed silently. Select an existing team member; transfer completes only after the recipient explicitly accepts, and the event is logged in the audit trail.
                </p>

                {owner ? (
                  activeProject.members.filter((m) => m.userId !== activeProject.ownerId).length === 0 ? (
                    <div className="rounded-xl bg-slate-50 p-3 text-slate-500">
                      Add at least one collaborator to this project before initiating an ownership transfer.
                    </div>
                  ) : (
                    <div className="space-y-3 pt-1">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Eligible Recipient</label>
                        <select
                          value={transferToUser}
                          onChange={(e) => setTransferToUser(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                        >
                          <option value="">Select team member...</option>
                          {activeProject.members
                            .filter((m) => m.userId !== activeProject.ownerId)
                            .map((m) => {
                              const u = db.users.find((x) => x.id === m.userId);
                              return (
                                <option key={m.userId} value={m.userId}>
                                  {u?.displayName || m.userId}
                                </option>
                              );
                            })}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Reason for Transfer</label>
                        <input
                          type="text"
                          value={transferReason}
                          onChange={(e) => setTransferReason(e.target.value)}
                          placeholder="e.g. Transitioning pilot operations lead"
                          className="w-full rounded-xl border border-slate-200 px-3 py-2"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={!transferToUser}
                        onClick={() => {
                          initiateOwnershipTransfer(activeProject.id, transferToUser, transferReason);
                          setTransferReason('');
                        }}
                        className="w-full rounded-full bg-[#0A0A2E] py-2.5 font-semibold text-white disabled:opacity-40 cursor-pointer"
                      >
                        Initiate Consent-Based Transfer
                      </button>
                    </div>
                  )
                ) : (
                  <div className="rounded-xl bg-slate-50 p-3 text-slate-500">
                    Only the current project Owner can initiate ownership transfer.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODULE 7: FILES & PROTOTYPE LINKS */}
          {wsTab === 'files' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
                <h3 className="font-display text-base font-bold text-[#0A0A2E]">Project Artifacts, Prototypes &amp; Links</h3>
                {activeProject.files.length === 0 ? (
                  <p className="text-xs text-slate-500">No files or links attached yet.</p>
                ) : (
                  activeProject.files.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#FAFAFF] p-3.5 text-xs"
                    >
                      <div className="flex items-start gap-2.5">
                        <FileText className="h-4 w-4 text-[#7B2FFF] mt-0.5 shrink-0" />
                        <div>
                          <div className="font-bold text-[#0A0A2E]">{f.title}</div>
                          <div className="text-[11px] text-slate-500">
                            {f.type} {f.notes ? `• ${f.notes}` : ''}
                          </div>
                        </div>
                      </div>
                      <a
                        href={f.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#7B2FFF] hover:underline"
                      >
                        Open <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ))
                )}
              </div>

              {editable && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!fileTitle.trim() || !fileUrl.trim()) return;
                    addProjectFile(activeProject.id, {
                      title: fileTitle.trim(),
                      type: fileType,
                      url: fileUrl.trim(),
                      notes: fileNotes.trim(),
                    });
                    setFileTitle('');
                    setFileUrl('');
                    setFileNotes('');
                  }}
                  className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-3 text-xs"
                >
                  <h3 className="font-display text-base font-bold text-[#0A0A2E]">Attach Artifact / Link</h3>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Title *</label>
                    <input
                      type="text"
                      required
                      value={fileTitle}
                      onChange={(e) => setFileTitle(e.target.value)}
                      placeholder="e.g. Figma Clickable Prototype v0.3"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Artifact Type</label>
                    <select
                      value={fileType}
                      onChange={(e) => setFileType(e.target.value as ProjectFileLink['type'])}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                    >
                      <option value="Prototype">Prototype</option>
                      <option value="Design / Flow">Design / Flow</option>
                      <option value="Field Evidence">Field Evidence</option>
                      <option value="Repository">Repository</option>
                      <option value="Document">Document</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">URL *</label>
                    <input
                      type="url"
                      required
                      value={fileUrl}
                      onChange={(e) => setFileUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Notes</label>
                    <input
                      type="text"
                      value={fileNotes}
                      onChange={(e) => setFileNotes(e.target.value)}
                      placeholder="Iteration context..."
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <button
                    type="submit"
                    className="innova8-gradient w-full rounded-full py-2.5 font-semibold text-white cursor-pointer"
                  >
                    Attach to Workspace
                  </button>
                </form>
              )}
            </div>
          )}

          {/* MODULE 8: ACTIVITY & DISCUSSION */}
          {wsTab === 'activity' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-[#0A0A2E] flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#7B2FFF]" />
                Team Discussion &amp; Audit Activity
              </h3>

              <div className="space-y-2.5 text-xs">
                {db.comments
                  .filter((c) => c.targetType === 'project' && c.targetId === activeProject.id && !c.restricted)
                  .map((cm) => {
                    const author = db.users.find((u) => u.id === cm.authorId);
                    return (
                      <div key={cm.id} className="rounded-xl bg-[#FAFAFF] border border-slate-100 p-3">
                        <div className="font-bold text-[#0A0A2E]">{author?.displayName}</div>
                        <p className="mt-1 text-slate-700">{cm.content}</p>
                      </div>
                    );
                  })}

                {db.auditLogs
                  .filter((a) => a.entityId === activeProject.id)
                  .map((log) => (
                    <div key={log.id} className="rounded-xl border border-slate-100 p-3 text-slate-500">
                      <span className="font-bold text-slate-700">{log.action}:</span> {log.summary}
                    </div>
                  ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!projComment.trim()) return;
                  addComment('project', activeProject.id, projComment);
                  setProjComment('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={projComment}
                  onChange={(e) => setProjComment(e.target.value)}
                  placeholder="Post update or comment..."
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#0A0A2E] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Post Update
                </button>
              </form>
            </div>
          )}

          {/* MODULE 9: SETTINGS & SHOWCASE CONSENT */}
          {wsTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                <h3 className="font-display text-base font-bold text-[#0A0A2E]">Workspace Status &amp; Access</h3>
                {!editable ? (
                  <p className="text-slate-500">Read-only access.</p>
                ) : (
                  <>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Project Status (Distinct from Lab Stage)
                      </label>
                      <select
                        value={activeProject.status}
                        onChange={(e) =>
                          updateProjectMeta(activeProject.id, { status: e.target.value as ProjectStatus })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                      >
                        <option value="Draft">Draft</option>
                        <option value="Active">Active</option>
                        <option value="On Hold">On Hold</option>
                        <option value="Completed">Completed</option>
                        <option value="Archived">Archived</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Workspace Visibility</label>
                      <select
                        value={activeProject.visibility}
                        onChange={(e) =>
                          updateProjectMeta(activeProject.id, { visibility: e.target.value as VisibilityLevel })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                      >
                        <option value="private">Private (Owner Only)</option>
                        <option value="team">Invited / Team Members Only</option>
                        <option value="public">Public (Discoverable)</option>
                      </select>
                    </div>
                    <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeProject.seekingCollaborators}
                        onChange={(e) =>
                          updateProjectMeta(activeProject.id, { seekingCollaborators: e.target.checked })
                        }
                        className="rounded accent-[#7B2FFF]"
                      />
                      List in Collaborate as Seeking Contributors
                    </label>
                  </>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
                <h3 className="font-display text-base font-bold text-[#0A0A2E]">Public Showcase Publication</h3>
                <p className="text-slate-600">
                  Publishing requires Project Visibility = Public and explicit Owner consent. Private files and internal team notes are never exposed.
                </p>
                {owner ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={activeProject.showcase.tagline}
                      onChange={(e) =>
                        updateProjectShowcase(activeProject.id, {
                          ...activeProject.showcase,
                          tagline: e.target.value,
                        })
                      }
                      placeholder="Public showcase one-line summary..."
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                    <label className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeProject.showcase.ownerConsentConfirmed}
                        onChange={(e) =>
                          updateProjectShowcase(activeProject.id, {
                            ...activeProject.showcase,
                            ownerConsentConfirmed: e.target.checked,
                            published: e.target.checked ? activeProject.showcase.published : false,
                          })
                        }
                        className="mt-0.5 rounded accent-[#7B2FFF]"
                      />
                      <span>
                        I confirm all contributors consent to public Showcase visibility and no confidential/trade-secret details are included.
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateProjectShowcase(activeProject.id, {
                          ...activeProject.showcase,
                          published: !activeProject.showcase.published,
                        })
                      }
                      className="innova8-gradient rounded-full px-5 py-2.5 font-semibold text-white cursor-pointer"
                    >
                      {activeProject.showcase.published ? 'Unpublish from Showcase' : 'Publish to Public Showcase'}
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-50 p-3 text-slate-500 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    Only the project Owner can publish or unpublish Showcase stories.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create Project Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <form
            onSubmit={handleCreateProjectSubmit}
            className="w-full max-w-lg rounded-3xl bg-white p-6 space-y-4 text-xs shadow-2xl my-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0A0A2E]">Create Project Workspace</h3>
              <button type="button" onClick={() => setCreateOpen(false)} className="text-slate-400 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Project Name *</label>
              <input
                type="text"
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="e.g. Solar Dryer Cooperative Pilot"
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={pCat}
                  onChange={(e) => setPCat(e.target.value as IdeaCategory)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                >
                  {IDEA_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Visibility</label>
                <select
                  value={pVis}
                  onChange={(e) => setPVis(e.target.value as VisibilityLevel)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                >
                  <option value="private">Private</option>
                  <option value="team">Invited / Team</option>
                  <option value="public">Public</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Description</label>
              <textarea
                rows={2}
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                placeholder="Concise workspace summary..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Measurable Objectives</label>
              <textarea
                rows={2}
                value={pObj}
                onChange={(e) => setPObj(e.target.value)}
                placeholder="What concrete milestone will prove progress?"
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Open Roles (comma-separated)</label>
              <input
                type="text"
                value={pRoles}
                onChange={(e) => setPRoles(e.target.value)}
                placeholder="Embedded Engineer, Field Research Lead"
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Skills Needed</label>
              <div className="flex flex-wrap gap-1.5">
                {SKILL_CATALOG.slice(0, 8).map((sk) => {
                  const chosen = pSkills.includes(sk);
                  return (
                    <button
                      key={sk}
                      type="button"
                      onClick={() =>
                        setPSkills((prev) => (chosen ? prev.filter((s) => s !== sk) : [...prev, sk]))
                      }
                      className={`rounded-full px-2.5 py-1 text-[11px] border cursor-pointer ${
                        chosen ? 'border-[#7B2FFF] bg-[#7B2FFF]/10 text-[#5B1FCC]' : 'border-slate-200'
                      }`}
                    >
                      {sk}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="innova8-gradient rounded-full px-5 py-2 font-semibold text-white cursor-pointer"
              >
                Create Workspace
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Task Modal */}
      {taskModalOpen && activeProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!tTitle.trim()) return;
              saveTask({
                projectId: activeProject.id,
                title: tTitle.trim(),
                description: tDesc.trim(),
                status: 'To Do',
                priority: tPriority,
                assigneeId: tAssignee || undefined,
                dueDate: tDue || undefined,
                milestoneId: tMilestoneId || undefined,
              });
              setTaskModalOpen(false);
            }}
            className="w-full max-w-md rounded-3xl bg-white p-6 space-y-3 text-xs shadow-2xl"
          >
            <h3 className="font-display text-lg font-bold text-[#0A0A2E]">Create Project Task</h3>
            <input
              type="text"
              required
              value={tTitle}
              onChange={(e) => setTTitle(e.target.value)}
              placeholder="Task title *"
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
            <textarea
              rows={2}
              value={tDesc}
              onChange={(e) => setTDesc(e.target.value)}
              placeholder="Acceptance criteria / notes"
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={tPriority}
                onChange={(e) => setTPriority(e.target.value as TaskPriority)}
                className="rounded-xl border border-slate-200 px-3 py-2 bg-white"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <input
                type="date"
                value={tDue}
                onChange={(e) => setTDue(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <select
              value={tAssignee}
              onChange={(e) => setTAssignee(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
            >
              <option value="">Unassigned</option>
              {activeProject.members.map((m) => {
                const u = db.users.find((x) => x.id === m.userId);
                return (
                  <option key={m.userId} value={m.userId}>
                    Assign: {u?.displayName || m.userId}
                  </option>
                );
              })}
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTaskModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="innova8-gradient rounded-full px-5 py-2 font-semibold text-white cursor-pointer"
              >
                Add Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Milestone Modal */}
      {msModalOpen && activeProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!msTitle.trim()) return;
              saveMilestone({
                projectId: activeProject.id,
                title: msTitle.trim(),
                deliverable: msDeliv.trim() || 'Documented milestone verification',
                targetDate: msDate,
                completed: false,
              });
              setMsTitle('');
              setMsDeliv('');
              setMsModalOpen(false);
            }}
            className="w-full max-w-md rounded-3xl bg-white p-6 space-y-3 text-xs shadow-2xl"
          >
            <h3 className="font-display text-lg font-bold text-[#0A0A2E]">Create Milestone</h3>
            <input
              type="text"
              required
              value={msTitle}
              onChange={(e) => setMsTitle(e.target.value)}
              placeholder="Milestone title *"
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
            <input
              type="text"
              value={msDeliv}
              onChange={(e) => setMsDeliv(e.target.value)}
              placeholder="Concrete verifiable deliverable"
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
            <input
              type="date"
              value={msDate}
              onChange={(e) => setMsDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setMsModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="innova8-gradient rounded-full px-5 py-2 font-semibold text-white cursor-pointer"
              >
                Save Milestone
              </button>
            </div>
          </form>
        </div>
      )}

      {/* AI-03 Project Planner Review Modal */}
      {aiPlanModalOpen && aiPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 space-y-4 text-xs shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                  AI-03 Generated Plan — User Confirmation Required
                </span>
                <h3 className="mt-1 font-display text-lg font-bold text-[#0A0A2E]">
                  Review Suggested Tasks Before Saving
                </h3>
              </div>
              <button type="button" onClick={() => setAiPlanModalOpen(false)} className="text-slate-400 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-slate-500">{aiPlan.disclaimer}</p>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {aiPlan.tasks.map((task, idx) => {
                const checked = selectedAITaskIndices.includes(idx);
                return (
                  <label
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedAITaskIndices((prev) =>
                          checked ? prev.filter((i) => i !== idx) : [...prev, idx]
                        )
                      }
                      className="mt-0.5 rounded accent-[#7B2FFF]"
                    />
                    <div>
                      <div className="font-bold text-[#0A0A2E]">{task.title}</div>
                      <div className="text-slate-500">{task.description}</div>
                    </div>
                  </label>
                );
              })}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setAiPlan(null);
                  setAiPlanModalOpen(false);
                }}
                className="rounded-full border border-slate-200 px-4 py-2 font-semibold cursor-pointer"
              >
                Discard All
              </button>
              <button
                type="button"
                onClick={handleConfirmAIPlan}
                className="innova8-gradient rounded-full px-5 py-2 font-semibold text-white cursor-pointer"
              >
                Confirm &amp; Add {selectedAITaskIndices.length} Tasks
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
