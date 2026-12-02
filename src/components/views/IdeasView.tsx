import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Edit3,
  Flag,
  FolderPlus,
  Globe,
  Lightbulb,
  Lock,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import {
  Idea,
  IDEA_CATEGORIES,
  IdeaCategory,
  NextActionItem,
  SKILL_CATALOG,
  VisibilityLevel,
} from '../../types/innova8';
import { AIStructuredIdeaSuggestion, DAILY_FREE_AI_QUOTA } from '../../lib/aiService';

interface IdeasViewProps {
  externalCreateTrigger: number;
}

export const IdeasView: React.FC<IdeasViewProps> = ({ externalCreateTrigger }) => {
  const {
    db,
    currentUser,
    visibleIdeas,
    selectedIdeaId,
    setSelectedIdeaId,
    canEditIdea,
    saveIdea,
    archiveIdea,
    deleteIdea,
    convertIdeaToProject,
    addComment,
    submitReport,
    requestAIIdeaStructuring,
    aiUsedToday,
  } = usePlatform();

  const [tab, setTab] = useState<'all_public' | 'mine' | 'shared'>(currentUser ? 'mine' : 'all_public');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'updated' | 'newest'>('updated');

  // Canvas Editor Modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [showProgressive, setShowProgressive] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);

  // Required P0 fields
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [category, setCategory] = useState<IdeaCategory>('AgriTech & Food Systems');
  const [problemContext, setProblemContext] = useState('');
  const [targetUsers, setTargetUsers] = useState('');
  const [proposedSolution, setProposedSolution] = useState('');
  const [visibility, setVisibility] = useState<VisibilityLevel>('private');
  const [status, setStatus] = useState<Idea['status']>('Draft');

  // Progressive fields
  const [tagsInput, setTagsInput] = useState('');
  const [existingAlternatives, setExistingAlternatives] = useState('');
  const [keyAssumptions, setKeyAssumptions] = useState('');
  const [constraintsRisks, setConstraintsRisks] = useState('');
  const [evidenceSources, setEvidenceSources] = useState('');
  const [validationExperiment, setValidationExperiment] = useState('');
  const [skillsNeeded, setSkillsNeeded] = useState<string[]>([]);
  const [potentialImpactModel, setPotentialImpactModel] = useState('');
  const [nextActions, setNextActions] = useState<NextActionItem[]>([]);
  const [invitedUserIds, setInvitedUserIds] = useState<string[]>([]);

  // AI-01 Draft State
  const [aiSuggestion, setAiSuggestion] = useState<AIStructuredIdeaSuggestion | null>(null);

  // Detail & Feedback / Report state
  const [commentInput, setCommentInput] = useState('');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Inaccurate / misleading claim');
  const [reportDetails, setReportDetails] = useState('');

  useEffect(() => {
    if (externalCreateTrigger > 0) {
      openBlankCanvas();
    }
  }, [externalCreateTrigger]);

  const openBlankCanvas = () => {
    setEditingId(undefined);
    setTitle('');
    setSummary('');
    setCategory('AgriTech & Food Systems');
    setProblemContext('');
    setTargetUsers('');
    setProposedSolution('');
    setVisibility('private');
    setStatus('Draft');
    setTagsInput('');
    setExistingAlternatives('');
    setKeyAssumptions('');
    setConstraintsRisks('');
    setEvidenceSources('');
    setValidationExperiment('');
    setSkillsNeeded([]);
    setPotentialImpactModel('');
    setNextActions([
      { id: 'na-new-1', text: '', completed: false },
      { id: 'na-new-2', text: '', completed: false },
      { id: 'na-new-3', text: '', completed: false },
    ]);
    setInvitedUserIds([]);
    setAiSuggestion(null);
    setFormErrors([]);
    setShowProgressive(false);
    setEditorOpen(true);
  };

  const openEditCanvas = (idea: Idea) => {
    setEditingId(idea.id);
    setTitle(idea.title);
    setSummary(idea.summary);
    setCategory(idea.category);
    setProblemContext(idea.problemContext);
    setTargetUsers(idea.targetUsers);
    setProposedSolution(idea.proposedSolution);
    setVisibility(idea.visibility);
    setStatus(idea.status);
    setTagsInput(idea.tags.join(', '));
    setExistingAlternatives(idea.existingAlternatives);
    setKeyAssumptions(idea.keyAssumptions);
    setConstraintsRisks(idea.constraintsRisks);
    setEvidenceSources(idea.evidenceSources);
    setValidationExperiment(idea.validationExperiment);
    setSkillsNeeded(idea.skillsNeeded);
    setPotentialImpactModel(idea.potentialImpactModel);
    setNextActions(
      idea.nextThreeActions.length > 0
        ? idea.nextThreeActions
        : [
            { id: 'na-e1', text: '', completed: false },
            { id: 'na-e2', text: '', completed: false },
            { id: 'na-e3', text: '', completed: false },
          ]
    );
    setInvitedUserIds(idea.invitedUserIds);
    setAiSuggestion(null);
    setFormErrors([]);
    setShowProgressive(true);
    setEditorOpen(true);
  };

  const handleSaveCanvas = (asDraftOnly: boolean) => {
    const errs: string[] = [];
    if (!title.trim()) errs.push('Title is required.');
    if (!asDraftOnly) {
      if (!summary.trim()) errs.push('Short summary is required before marking Structured / Public.');
      if (!problemContext.trim()) errs.push('Problem & context is required.');
      if (!targetUsers.trim()) errs.push('Target users / audience is required.');
      if (!proposedSolution.trim()) errs.push('Proposed solution is required.');
    }
    if (visibility === 'public' && asDraftOnly) {
      errs.push('Incomplete drafts cannot be published Public — keep Private or fill required fields.');
    }
    if (errs.length > 0) {
      setFormErrors(errs);
      return;
    }

    const cleanedActions = nextActions.filter((a) => a.text.trim().length > 0);
    const saved = saveIdea({
      id: editingId,
      title: title.trim(),
      summary: summary.trim() || 'Incomplete draft — framing in progress.',
      category,
      problemContext: problemContext.trim(),
      targetUsers: targetUsers.trim(),
      proposedSolution: proposedSolution.trim(),
      visibility: asDraftOnly ? 'private' : visibility,
      status: asDraftOnly ? 'Draft' : status === 'Draft' ? 'Structured' : status,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      existingAlternatives: existingAlternatives.trim(),
      keyAssumptions: keyAssumptions.trim(),
      constraintsRisks: constraintsRisks.trim(),
      evidenceSources: evidenceSources.trim(),
      validationExperiment: validationExperiment.trim(),
      skillsNeeded,
      potentialImpactModel: potentialImpactModel.trim(),
      nextThreeActions: cleanedActions,
      attachments: [],
      invitedUserIds,
    });

    if (saved) {
      setEditorOpen(false);
      setSelectedIdeaId(saved.id);
    }
  };

  const handleRunAIStructuring = () => {
    const res = requestAIIdeaStructuring({
      title,
      summary,
      category,
      problemContext,
      targetUsers,
      proposedSolution,
    });
    if (res) {
      setAiSuggestion(res);
      setShowProgressive(true);
    }
  };

  const filteredIdeas = useMemo(() => {
    let list = visibleIdeas;
    if (tab === 'mine') {
      list = currentUser ? db.ideas.filter((i) => i.ownerId === currentUser.id) : [];
    } else if (tab === 'shared') {
      list = currentUser
        ? db.ideas.filter((i) => i.ownerId !== currentUser.id && i.invitedUserIds.includes(currentUser.id))
        : [];
    } else {
      list = visibleIdeas.filter((i) => i.visibility === 'public' && i.status !== 'Archived');
    }

    if (categoryFilter !== 'ALL') {
      list = list.filter((i) => i.category === categoryFilter);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.summary.toLowerCase().includes(q) ||
          i.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return [...list].sort((a, b) =>
      sortBy === 'updated' ? b.updatedAt.localeCompare(a.updatedAt) : b.createdAt.localeCompare(a.createdAt)
    );
  }, [visibleIdeas, db.ideas, tab, currentUser, categoryFilter, search, sortBy]);

  const activeIdea = useMemo(() => {
    if (!selectedIdeaId) return null;
    const found = db.ideas.find((i) => i.id === selectedIdeaId);
    if (!found) return null;
    // Enforce visibility check!
    const allowed =
      found.visibility === 'public' ||
      (currentUser && (found.ownerId === currentUser.id || found.invitedUserIds.includes(currentUser.id)));
    return allowed ? found : null;
  }, [selectedIdeaId, db.ideas, currentUser]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A0A2E]">
            Ideas Hub &amp; Unified Canvas
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Capture raw sparks safely as Private drafts, structure your assumptions, and convert ready canvases into Project Workspaces.
          </p>
        </div>
        <button
          type="button"
          onClick={openBlankCanvas}
          className="innova8-gradient inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:opacity-95 cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4" />
          New Idea Canvas
        </button>
      </div>

      {/* Tabs & Filters */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            {currentUser && (
              <button
                type="button"
                onClick={() => setTab('mine')}
                className={`rounded-lg px-3.5 py-2 transition cursor-pointer ${
                  tab === 'mine' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
                }`}
              >
                My Ideas ({db.ideas.filter((i) => i.ownerId === currentUser.id).length})
              </button>
            )}
            {currentUser && (
              <button
                type="button"
                onClick={() => setTab('shared')}
                className={`rounded-lg px-3.5 py-2 transition cursor-pointer ${
                  tab === 'shared' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
                }`}
              >
                Shared With Me
              </button>
            )}
            <button
              type="button"
              onClick={() => setTab('all_public')}
              className={`rounded-lg px-3.5 py-2 transition cursor-pointer ${
                tab === 'all_public' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
              }`}
            >
              Discover Public Ideas
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by keyword or tag..."
                className="rounded-xl border border-slate-200 pl-8 pr-3 py-1.5 text-xs focus:border-[#7B2FFF] focus:outline-none"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs bg-white focus:border-[#7B2FFF] focus:outline-none"
            >
              <option value="ALL">All Categories</option>
              {IDEA_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'updated' | 'newest')}
              aria-label="Sort ideas"
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs bg-white focus:border-[#7B2FFF] focus:outline-none"
            >
              <option value="updated">Recently Updated</option>
              <option value="newest">Newest Created</option>
            </select>
          </div>
        </div>
      </div>

      {/* Split Layout: Idea List + Idea Detail Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className={`${activeIdea ? 'lg:col-span-5' : 'lg:col-span-12'} space-y-3`}>
          {filteredIdeas.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
              <Lightbulb className="h-8 w-8 text-[#7B2FFF] mx-auto" />
              <h3 className="mt-3 font-display text-base font-bold text-[#0A0A2E]">No ideas in this view</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
                Start with a Private draft using our Unified Idea Canvas — only 6 core prompts required when publishing, and you can save incomplete drafts anytime.
              </p>
              <button
                type="button"
                onClick={openBlankCanvas}
                className="mt-4 rounded-full bg-[#0A0A2E] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Create Idea Draft
              </button>
            </div>
          ) : (
            <div className={activeIdea ? 'space-y-3' : 'grid grid-cols-1 md:grid-cols-2 gap-4'}>
              {filteredIdeas.map((idea) => {
                const owner = db.users.find((u) => u.id === idea.ownerId);
                const selected = activeIdea?.id === idea.id;
                return (
                  <div
                    key={idea.id}
                    onClick={() => setSelectedIdeaId(idea.id)}
                    className={`rounded-2xl border p-5 bg-white transition cursor-pointer ${
                      selected
                        ? 'border-[#7B2FFF] ring-2 ring-[#7B2FFF]/15'
                        : 'border-slate-200/90 hover:border-[#7B2FFF]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {idea.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            idea.visibility === 'private'
                              ? 'bg-[#0A0A2E] text-white'
                              : idea.visibility === 'team'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {idea.visibility === 'private' ? (
                            <Lock className="h-2.5 w-2.5" />
                          ) : idea.visibility === 'team' ? (
                            <Users className="h-2.5 w-2.5" />
                          ) : (
                            <Globe className="h-2.5 w-2.5" />
                          )}
                          {idea.visibility}
                        </span>
                        <span className="rounded-full bg-[#7B2FFF]/10 px-2 py-0.5 text-[10px] font-bold text-[#5B1FCC]">
                          {idea.status}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-3 font-display text-base font-bold text-[#0A0A2E]">{idea.title}</h3>
                    <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">{idea.summary}</p>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <span>By {owner?.displayName || 'Innovator'}</span>
                      <span className="font-semibold text-[#7B2FFF] inline-flex items-center gap-1">
                        Inspect Canvas <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Idea Detail View */}
        {activeIdea && (
          <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#7B2FFF]/10 px-3 py-0.5 text-xs font-semibold text-[#5B1FCC]">
                    {activeIdea.category}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 uppercase">
                    {activeIdea.visibility} • {activeIdea.status}
                  </span>
                </div>
                <h2 className="mt-2.5 font-display text-xl sm:text-2xl font-extrabold text-[#0A0A2E]">
                  {activeIdea.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Owner: {db.users.find((u) => u.id === activeIdea.ownerId)?.displayName} • Updated{' '}
                  {new Date(activeIdea.updatedAt).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIdeaId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Action Toolbar */}
            <div className="flex flex-wrap items-center gap-2.5 border-y border-slate-100 py-3">
              {canEditIdea(activeIdea) && (
                <>
                  <button
                    type="button"
                    onClick={() => convertIdeaToProject(activeIdea.id)}
                    className="innova8-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white shadow-xs hover:opacity-95 cursor-pointer"
                  >
                    <FolderPlus className="h-3.5 w-3.5" />
                    {activeIdea.linkedProjectId ? 'Open Linked Project Workspace' : 'Convert Idea to Project (P0)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditCanvas(activeIdea)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#0A0A2E] hover:border-[#7B2FFF] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit Canvas
                  </button>
                  <button
                    type="button"
                    onClick={() => archiveIdea(activeIdea.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteIdea(activeIdea.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setReportModalOpen(true)}
                className="ml-auto inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-[11px] font-medium text-slate-500 hover:text-rose-600 cursor-pointer"
              >
                <Flag className="h-3 w-3" />
                Report
              </button>
            </div>

            {/* Unified Canvas Sections */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2 rounded-2xl bg-[#FAFAFF] border border-slate-100 p-4">
                <div className="font-bold uppercase tracking-wider text-[10px] text-[#7B2FFF]">Short Summary</div>
                <p className="mt-1 text-slate-700 leading-relaxed">{activeIdea.summary}</p>
              </div>
              <div className="rounded-2xl bg-[#FAFAFF] border border-slate-100 p-4">
                <div className="font-bold uppercase tracking-wider text-[10px] text-slate-500">Problem &amp; Context</div>
                <p className="mt-1 text-slate-700 leading-relaxed">{activeIdea.problemContext || 'Draft — not yet specified.'}</p>
              </div>
              <div className="rounded-2xl bg-[#FAFAFF] border border-slate-100 p-4">
                <div className="font-bold uppercase tracking-wider text-[10px] text-slate-500">Target Users</div>
                <p className="mt-1 text-slate-700 leading-relaxed">{activeIdea.targetUsers || 'Draft — not yet specified.'}</p>
              </div>
              <div className="sm:col-span-2 rounded-2xl bg-[#FAFAFF] border border-slate-100 p-4">
                <div className="font-bold uppercase tracking-wider text-[10px] text-[#4F46E5]">Proposed Solution</div>
                <p className="mt-1 text-slate-700 leading-relaxed">{activeIdea.proposedSolution || 'Draft — not yet specified.'}</p>
              </div>

              {activeIdea.existingAlternatives && (
                <div className="rounded-2xl border border-slate-100 p-4">
                  <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Existing Alternatives</div>
                  <p className="mt-1 text-slate-600">{activeIdea.existingAlternatives}</p>
                </div>
              )}
              {activeIdea.keyAssumptions && (
                <div className="rounded-2xl border border-slate-100 p-4">
                  <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Key Assumptions</div>
                  <p className="mt-1 text-slate-600 whitespace-pre-line">{activeIdea.keyAssumptions}</p>
                </div>
              )}
              {activeIdea.evidenceSources && (
                <div className="rounded-2xl border border-slate-100 p-4">
                  <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Evidence &amp; Sources</div>
                  <p className="mt-1 text-slate-600">{activeIdea.evidenceSources}</p>
                </div>
              )}
              {activeIdea.validationExperiment && (
                <div className="rounded-2xl border border-slate-100 p-4">
                  <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Validation Experiment</div>
                  <p className="mt-1 text-slate-600">{activeIdea.validationExperiment}</p>
                </div>
              )}
            </div>

            {/* Next Three Actions */}
            {activeIdea.nextThreeActions.length > 0 && (
              <div className="rounded-2xl border border-slate-200/80 p-4">
                <div className="text-xs font-bold text-[#0A0A2E]">Next Three Actions</div>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                  {activeIdea.nextThreeActions.map((act, idx) => (
                    <li key={act.id} className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#7B2FFF]/10 text-[10px] font-bold text-[#7B2FFF]">
                        {idx + 1}
                      </span>
                      <span className={act.completed ? 'line-through text-slate-400' : ''}>{act.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Moderated Comments / Peer Feedback (SOC-01) */}
            <div className="border-t border-slate-100 pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5 text-[#7B2FFF]" />
                Peer Feedback &amp; Comments
              </h3>
              <div className="mt-3 space-y-2.5">
                {db.comments
                  .filter((c) => c.targetType === 'idea' && c.targetId === activeIdea.id && !c.restricted)
                  .map((cm) => {
                    const author = db.users.find((u) => u.id === cm.authorId);
                    return (
                      <div key={cm.id} className="rounded-xl bg-[#FAFAFF] border border-slate-100 p-3 text-xs">
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <strong className="text-[#0A0A2E]">{author?.displayName || 'Member'}</strong>
                          <span>{new Date(cm.createdAt).toLocaleDateString('en-GB')}</span>
                        </div>
                        <p className="mt-1 text-slate-700">{cm.content}</p>
                      </div>
                    );
                  })}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!commentInput.trim()) return;
                  addComment('idea', activeIdea.id, commentInput);
                  setCommentInput('');
                }}
                className="mt-3 flex gap-2"
              >
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Share constructive validation question or feedback..."
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#7B2FFF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#0A0A2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A1A4E] cursor-pointer"
                >
                  Post
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Unified Idea Canvas Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl my-8 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7B2FFF]">
                  Unified Idea Canvas (Appendix B)
                </span>
                <h2 className="font-display text-xl font-extrabold text-[#0A0A2E]">
                  {editingId ? 'Edit Idea Canvas' : 'Capture & Structure Idea'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  IP &amp; Privacy Notice: Default visibility is Private. Platform timestamps do not constitute patent protection — avoid posting trade secrets publicly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formErrors.length > 0 && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 space-y-1">
                {formErrors.map((err, i) => (
                  <div key={i}>• {err}</div>
                ))}
              </div>
            )}

            {/* AI-01 Structuring Assistant Bar */}
            <div className="rounded-2xl border border-[#7B2FFF]/25 bg-[#7B2FFF]/[0.04] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs">
                  <div className="font-bold text-[#0A0A2E] flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-[#7B2FFF]" />
                    AI-01 Idea Structuring Assistant
                  </div>
                  <p className="text-slate-600 mt-0.5">
                    Refines clarity of your problem, audience, assumptions &amp; missing gaps. Quota: {aiUsedToday}/{DAILY_FREE_AI_QUOTA} today.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRunAIStructuring}
                  className="rounded-full bg-[#7B2FFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B1FCC] transition cursor-pointer"
                >
                  Generate Structured Suggestions
                </button>
              </div>

              {aiSuggestion && (
                <div className="mt-4 rounded-xl border border-[#7B2FFF]/30 bg-white p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                      AI-Generated Output — Review &amp; Edit Before Applying
                    </span>
                    <button
                      type="button"
                      onClick={() => setAiSuggestion(null)}
                      className="text-slate-400 hover:text-rose-600 font-semibold cursor-pointer"
                    >
                      Dismiss / Delete AI Output
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500">{aiSuggestion.disclaimer}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-lg bg-slate-50 p-2.5">
                      <div className="font-bold text-slate-700">Suggested Problem Framing</div>
                      <p className="mt-1 text-slate-600">{aiSuggestion.refinedProblem}</p>
                      <button
                        type="button"
                        onClick={() => setProblemContext(aiSuggestion.refinedProblem)}
                        className="mt-1.5 text-[11px] font-semibold text-[#7B2FFF] hover:underline cursor-pointer"
                      >
                        Apply to Problem Field
                      </button>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2.5">
                      <div className="font-bold text-slate-700">Suggested Assumptions</div>
                      <p className="mt-1 text-slate-600 whitespace-pre-line">{aiSuggestion.suggestedAssumptions}</p>
                      <button
                        type="button"
                        onClick={() => setKeyAssumptions(aiSuggestion.suggestedAssumptions)}
                        className="mt-1.5 text-[11px] font-semibold text-[#7B2FFF] hover:underline cursor-pointer"
                      >
                        Apply to Assumptions
                      </button>
                    </div>
                  </div>
                  <div className="rounded-lg bg-amber-50/60 border border-amber-100 p-2.5">
                    <div className="font-bold text-amber-900">Missing Information to Investigate:</div>
                    <ul className="mt-1 list-disc pl-4 text-amber-900/90 space-y-0.5">
                      {aiSuggestion.missingInfoChecklist.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() =>
                        setNextActions(
                          aiSuggestion.suggestedNextThreeActions.map((txt, idx) => ({
                            id: `ai-na-${Date.now()}-${idx}`,
                            text: txt,
                            completed: false,
                          }))
                        )
                      }
                      className="mt-2 text-[11px] font-semibold text-[#7B2FFF] hover:underline cursor-pointer"
                    >
                      Apply Suggested Next Three Actions
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Required P0 Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Concise descriptive idea title"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 focus:border-[#7B2FFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as IdeaCategory)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 bg-white focus:border-[#7B2FFF] focus:outline-none"
                >
                  {IDEA_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Visibility *</label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as VisibilityLevel)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 bg-white focus:border-[#7B2FFF] focus:outline-none"
                >
                  <option value="private">Private (Only Me)</option>
                  <option value="team">Invited / Team Only</option>
                  <option value="public">Public (Discoverable in Hub)</option>
                </select>
              </div>

              {visibility === 'team' && (
                <div className="sm:col-span-2 rounded-xl bg-indigo-50/70 border border-indigo-100 p-3">
                  <div className="font-bold text-indigo-950 mb-1.5">Authorize Invited Viewers</div>
                  <div className="flex flex-wrap gap-2">
                    {db.users
                      .filter((u) => u.id !== currentUser?.id)
                      .map((u) => {
                        const checked = invitedUserIds.includes(u.id);
                        return (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() =>
                              setInvitedUserIds((prev) =>
                                checked ? prev.filter((id) => id !== u.id) : [...prev, u.id]
                              )
                            }
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold border cursor-pointer ${
                              checked
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-white text-slate-700 border-slate-200'
                            }`}
                          >
                            {u.displayName}
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Short Summary *</label>
                <input
                  type="text"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="One-sentence summary of who this helps and how"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 focus:border-[#7B2FFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Problem &amp; Context *</label>
                <textarea
                  rows={3}
                  value={problemContext}
                  onChange={(e) => setProblemContext(e.target.value)}
                  placeholder="Who experiences this pain point, when, and what does it cost them?"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 focus:border-[#7B2FFF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Users / Audience *</label>
                <textarea
                  rows={3}
                  value={targetUsers}
                  onChange={(e) => setTargetUsers(e.target.value)}
                  placeholder="Specific early-adopter segment or community"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 focus:border-[#7B2FFF] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Proposed Solution (Brief) *</label>
                <textarea
                  rows={2}
                  value={proposedSolution}
                  onChange={(e) => setProposedSolution(e.target.value)}
                  placeholder="How does your solution address the core bottleneck?"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 focus:border-[#7B2FFF] focus:outline-none"
                />
              </div>
            </div>

            {/* Progressive Optional Sections Toggle */}
            <div>
              <button
                type="button"
                onClick={() => setShowProgressive((v) => !v)}
                className="w-full flex items-center justify-between rounded-xl border border-slate-200 bg-[#FAFAFF] px-4 py-3 text-xs font-bold text-[#0A0A2E] cursor-pointer"
              >
                <span>
                  Progressive Canvas Sections (Assumptions, Evidence, Validation Experiment, Skills &amp; Next Three Actions)
                </span>
                {showProgressive ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {showProgressive && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Existing Alternatives</label>
                    <textarea
                      rows={2}
                      value={existingAlternatives}
                      onChange={(e) => setExistingAlternatives(e.target.value)}
                      placeholder="Current workarounds or competitors"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Key Assumptions</label>
                    <textarea
                      rows={2}
                      value={keyAssumptions}
                      onChange={(e) => setKeyAssumptions(e.target.value)}
                      placeholder="What must be true for this to work?"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Constraints &amp; Risks</label>
                    <textarea
                      rows={2}
                      value={constraintsRisks}
                      onChange={(e) => setConstraintsRisks(e.target.value)}
                      placeholder="Technical, unit-cost, or regulatory constraints"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Evidence &amp; Source References</label>
                    <textarea
                      rows={2}
                      value={evidenceSources}
                      onChange={(e) => setEvidenceSources(e.target.value)}
                      placeholder="Interviews, observations, or reports"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Validation Experiment Plan</label>
                    <input
                      type="text"
                      value={validationExperiment}
                      onChange={(e) => setValidationExperiment(e.target.value)}
                      placeholder="Low-cost experiment to test demand"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Tags (comma-separated)</label>
                    <input
                      type="text"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      placeholder="Solar, USSD, Cold-Chain"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">Skills Needed</label>
                    <div className="flex flex-wrap gap-1.5">
                      {SKILL_CATALOG.map((sk) => {
                        const active = skillsNeeded.includes(sk);
                        return (
                          <button
                            key={sk}
                            type="button"
                            onClick={() =>
                              setSkillsNeeded((prev) =>
                                active ? prev.filter((s) => s !== sk) : [...prev, sk]
                              )
                            }
                            className={`rounded-full px-2.5 py-1 text-[11px] border cursor-pointer ${
                              active
                                ? 'border-[#7B2FFF] bg-[#7B2FFF]/10 text-[#5B1FCC] font-semibold'
                                : 'border-slate-200 text-slate-600'
                            }`}
                          >
                            {sk}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="sm:col-span-2 space-y-2">
                    <label className="block font-semibold text-slate-700">Next Three Actions</label>
                    {[0, 1, 2].map((idx) => (
                      <input
                        key={idx}
                        type="text"
                        value={nextActions[idx]?.text || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNextActions((prev) => {
                            const copy = [...prev];
                            copy[idx] = {
                              id: copy[idx]?.id || `na-${idx}`,
                              text: val,
                              completed: copy[idx]?.completed || false,
                            };
                            return copy;
                          });
                        }}
                        placeholder={`Action ${idx + 1}...`}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleSaveCanvas(true)}
                className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:border-slate-400 cursor-pointer"
              >
                Save Private Draft
              </button>
              <button
                type="button"
                onClick={() => handleSaveCanvas(false)}
                className="innova8-gradient rounded-full px-6 py-2.5 text-xs font-semibold text-white shadow-xs hover:opacity-95 cursor-pointer"
              >
                {editingId ? 'Save Canvas Changes' : `Save & Publish (${visibility})`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal (TRUST-01) */}
      {reportModalOpen && activeIdea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0A0A2E]">Report Idea for Moderation</h3>
            <div className="text-xs space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Reason</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                >
                  <option>Inaccurate / misleading claim</option>
                  <option>Suspected IP / confidential disclosure</option>
                  <option>Spam or solicitation</option>
                  <option>Harassment or policy violation</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Context / Details</label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Provide specific context for moderators..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  submitReport({
                    targetType: 'idea',
                    targetId: activeIdea.id,
                    targetTitle: activeIdea.title,
                    reason: reportReason,
                    details: reportDetails,
                  });
                  setReportDetails('');
                  setReportModalOpen(false);
                }}
                className="rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
