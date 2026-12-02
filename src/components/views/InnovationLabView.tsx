import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  History,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import {
  AssumptionDecision,
  AssumptionItem,
  AssumptionResult,
  AssumptionRisk,
  LAB_STAGES,
  LabStageId,
} from '../../types/innova8';
import { AIValidationSuggestion, DAILY_FREE_AI_QUOTA } from '../../lib/aiService';

interface InnovationLabViewProps {
  embeddedProjectId?: string;
}

export const InnovationLabView: React.FC<InnovationLabViewProps> = ({ embeddedProjectId }) => {
  const {
    db,
    currentUser,
    visibleProjects,
    selectedProjectId,
    setSelectedProjectId,
    canEditProject,
    saveLabStageFields,
    transitionLabStage,
    saveAssumption,
    deleteAssumption,
    requestAIValidationHelp,
    aiUsedToday,
  } = usePlatform();

  const activeProjectId = embeddedProjectId || selectedProjectId || visibleProjects[0]?.id || null;
  const project = visibleProjects.find((p) => p.id === activeProjectId) || visibleProjects[0] || null;

  const [viewingStage, setViewingStage] = useState<LabStageId>(project?.labStage || 'frame');
  const [stageFields, setStageFields] = useState<Record<string, string>>({});
  const [criteriaMet, setCriteriaMet] = useState(false);
  const [transitionNote, setTransitionNote] = useState('');

  // AI-02 Validation Assistance
  const [aiValidation, setAiValidation] = useState<AIValidationSuggestion | null>(null);

  // Assumption Modal
  const [assumptionModalOpen, setAssumptionModalOpen] = useState(false);
  const [editingAssumptionId, setEditingAssumptionId] = useState<string | undefined>(undefined);
  const [asText, setAsText] = useState('');
  const [asRisk, setAsRisk] = useState<AssumptionRisk>('High');
  const [asEvidence, setAsEvidence] = useState('');
  const [asExperiment, setAsExperiment] = useState('');
  const [asResult, setAsResult] = useState<AssumptionResult>('Untested');
  const [asDecision, setAsDecision] = useState<AssumptionDecision>('Investigate');

  useEffect(() => {
    if (project) {
      setViewingStage(project.labStage);
    }
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const entry = project.labData[viewingStage];
    setStageFields(entry?.fields || {});
    setCriteriaMet(entry?.completedCriteria || false);
  }, [project?.id, viewingStage, project?.updatedAt]);

  if (!project) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
        <FlaskConical className="h-9 w-9 text-[#7B2FFF] mx-auto" />
        <h2 className="mt-3 font-display text-xl font-bold text-[#0A0A2E]">No Accessible Project Selected</h2>
        <p className="mt-1 text-xs text-slate-500">
          Convert an idea into a project or create a workspace to enter the 8-Stage Innovation Lab.
        </p>
      </div>
    );
  }

  const editable = canEditProject(project);
  const currentStageDef = LAB_STAGES.find((s) => s.id === viewingStage) || LAB_STAGES[0];
  const projectAssumptions = db.assumptions.filter((a) => a.projectId === project.id);

  const openAssumptionModal = (item?: AssumptionItem) => {
    if (item) {
      setEditingAssumptionId(item.id);
      setAsText(item.assumption);
      setAsRisk(item.risk);
      setAsEvidence(item.evidence);
      setAsExperiment(item.experiment);
      setAsResult(item.result);
      setAsDecision(item.decision);
    } else {
      setEditingAssumptionId(undefined);
      setAsText('');
      setAsRisk('High');
      setAsEvidence('');
      setAsExperiment('');
      setAsResult('Untested');
      setAsDecision('Investigate');
    }
    setAssumptionModalOpen(true);
  };

  const handleSaveAssumptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asText.trim() || !currentUser) return;
    saveAssumption({
      id: editingAssumptionId,
      projectId: project.id,
      assumption: asText.trim(),
      risk: asRisk,
      evidence: asEvidence.trim(),
      experiment: asExperiment.trim(),
      result: asResult,
      decision: asDecision,
      ownerId: currentUser.id,
    });
    if (!(asResult === 'Supported' && !asEvidence.trim())) {
      setAssumptionModalOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Project Picker (when standalone) */}
      {!embeddedProjectId && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A0A2E]">
              Innovation Lab — 8-Stage Workflow
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Lab stage tracks discovery &amp; validation progression independently from Project Status (<strong className="text-[#0A0A2E]">{project.status}</strong>). Revisit any stage as evidence evolves.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-500">Project:</label>
            <select
              value={project.id}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0A0A2E] focus:border-[#7B2FFF] focus:outline-none"
            >
              {visibleProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.status})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* 8-Stage Interactive Stepper */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {LAB_STAGES.map((st) => {
            const isCurrentActive = project.labStage === st.id;
            const isViewing = viewingStage === st.id;
            const done = project.labData[st.id]?.completedCriteria;

            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setViewingStage(st.id)}
                className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                  isViewing
                    ? 'border-[#7B2FFF] bg-[#7B2FFF]/[0.06] ring-2 ring-[#7B2FFF]/15'
                    : isCurrentActive
                    ? 'border-[#0A0A2E] bg-[#0A0A2E] text-white'
                    : 'border-slate-200/80 hover:border-slate-300 bg-[#FAFAFF]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-bold ${
                      isCurrentActive && !isViewing ? 'text-[#00D4FF]' : 'text-slate-400'
                    }`}
                  >
                    0{st.number}
                  </span>
                  {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                </div>
                <div
                  className={`mt-1 text-xs font-bold truncate ${
                    isCurrentActive && !isViewing ? 'text-white' : 'text-[#0A0A2E]'
                  }`}
                >
                  {st.label}
                </div>
                {isCurrentActive && (
                  <div className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-[#7B2FFF]">
                    Active Stage
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Workspace + AI-02 Validation Assistance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#7B2FFF]">
                Stage {currentStageDef.number} of 8 • {currentStageDef.label}
              </div>
              <p className="mt-1 text-xs text-slate-600">{currentStageDef.shortDesc}</p>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200/70 px-3 py-1.5 text-[11px] text-slate-600">
                <ClipboardCheck className="h-3.5 w-3.5 text-[#4F46E5] shrink-0" />
                <span>
                  <strong>Suggested Exit Criteria:</strong> {currentStageDef.exitCriteria}
                </span>
              </div>
            </div>

            {!editable && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                Read-Only (Public View)
              </span>
            )}
          </div>

          {/* Stage Fields Form */}
          <div className="space-y-4 text-xs">
            {currentStageDef.fields.map((field) => (
              <div key={field.key}>
                <label className="block font-bold text-[#0A0A2E] mb-1">{field.label}</label>
                <textarea
                  rows={3}
                  disabled={!editable}
                  value={stageFields[field.key] || ''}
                  onChange={(e) =>
                    setStageFields((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  placeholder={field.placeholder}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 disabled:bg-slate-50 focus:border-[#7B2FFF] focus:outline-none"
                />
              </div>
            ))}
          </div>

          {editable && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={criteriaMet}
                  onChange={(e) => setCriteriaMet(e.target.checked)}
                  className="rounded accent-[#7B2FFF]"
                />
                Mark Stage {currentStageDef.number} Exit Criteria Documented
              </label>

              <button
                type="button"
                onClick={() => saveLabStageFields(project.id, viewingStage, stageFields, criteriaMet)}
                className="innova8-gradient rounded-full px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:opacity-95 cursor-pointer"
              >
                Save {currentStageDef.label} Stage Notes
              </button>
            </div>
          )}
        </div>

        {/* Right 4 Cols: Stage Transition Control + AI-02 Validation Coach + History */}
        <div className="lg:col-span-4 space-y-5">
          {/* Set Active Lab Stage */}
          {editable && (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#0A0A2E]">
                Record Stage Transition
              </h3>
              <p className="text-xs text-slate-500">
                Current active stage is <strong>{project.labStage.toUpperCase()}</strong>. Moving stages records an audit entry while keeping Project Status (<strong>{project.status}</strong>) separate.
              </p>
              <input
                type="text"
                value={transitionNote}
                onChange={(e) => setTransitionNote(e.target.value)}
                placeholder="Reason / evidence note for stage move..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#7B2FFF] focus:outline-none"
              />
              <button
                type="button"
                disabled={viewingStage === project.labStage}
                onClick={() => {
                  transitionLabStage(project.id, viewingStage, transitionNote);
                  setTransitionNote('');
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0A0A2E] py-2.5 text-xs font-semibold text-white disabled:opacity-40 hover:bg-[#1A1A4E] cursor-pointer"
              >
                Set Active Stage to {currentStageDef.label}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* AI-02 Validation Assistance */}
          {editable && (
            <div className="rounded-2xl border border-[#7B2FFF]/25 bg-[#7B2FFF]/[0.04] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A0A2E]">
                  <Sparkles className="h-4 w-4 text-[#7B2FFF]" />
                  AI-02 Validation Assistance
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  {aiUsedToday}/{DAILY_FREE_AI_QUOTA}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Suggests non-leading interview questions, hypotheses &amp; low-cost validation tests. Never fabricates results.
              </p>
              <button
                type="button"
                onClick={() => {
                  const res = requestAIValidationHelp({
                    projectName: project.name,
                    category: project.category,
                    stage: viewingStage,
                    problemText: project.labData.frame?.fields.problemStatement || project.description,
                  });
                  if (res) setAiValidation(res);
                }}
                className="w-full rounded-full bg-[#7B2FFF] py-2 text-xs font-semibold text-white hover:bg-[#5B1FCC] cursor-pointer"
              >
                Suggest Validation Plan
              </button>

              {aiValidation && (
                <div className="rounded-xl border border-[#7B2FFF]/30 bg-white p-3.5 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                      AI Guidance — Human Review
                    </span>
                    <button
                      type="button"
                      onClick={() => setAiValidation(null)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500">{aiValidation.disclaimer}</p>
                  <div>
                    <strong className="text-slate-800">Draft Hypothesis:</strong>
                    <p className="text-slate-600 mt-0.5">{aiValidation.hypothesis}</p>
                  </div>
                  <div>
                    <strong className="text-slate-800">Suggested Questions:</strong>
                    <ul className="list-disc pl-4 mt-0.5 text-slate-600 space-y-0.5">
                      {aiValidation.validationQuestions.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>
                  {viewingStage === 'validate' && (
                    <button
                      type="button"
                      onClick={() =>
                        setStageFields((prev) => ({
                          ...prev,
                          hypothesis: aiValidation.hypothesis,
                          experimentMethod: aiValidation.recommendedExperiment,
                          successCriteria: aiValidation.passFailSignal,
                        }))
                      }
                      className="text-[11px] font-semibold text-[#7B2FFF] hover:underline cursor-pointer"
                    >
                      Copy Draft into Validate Stage Fields
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Stage Transition Log */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
            <h3 className="font-display text-sm font-bold text-[#0A0A2E] flex items-center gap-1.5">
              <History className="h-4 w-4 text-slate-500" />
              Stage Progression History
            </h3>
            {project.stageHistory.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">No stage transitions logged yet.</p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {project.stageHistory.slice(0, 5).map((sh) => (
                  <div key={sh.id} className="rounded-xl bg-[#FAFAFF] border border-slate-100 p-2.5 text-xs">
                    <div className="font-bold text-[#0A0A2E]">
                      {sh.fromStage.toUpperCase()} → {sh.toStage.toUpperCase()}
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5">{sh.note}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Assumptions Register (Section 7.9) */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#0A0A2E]">
              Assumptions Register ({projectAssumptions.length})
            </h2>
            <p className="text-xs text-slate-500">
              Untested assumptions are explicitly labeled. Evidence is mandatory before marking an assumption Supported.
            </p>
          </div>
          {editable && (
            <button
              type="button"
              onClick={() => openAssumptionModal()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0A0A2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A1A4E] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Log Assumption
            </button>
          )}
        </div>

        {projectAssumptions.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
            No assumptions recorded yet. Log your riskiest desirability, feasibility, and viability assumptions first.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-3">Assumption</th>
                  <th className="py-2.5 px-3">Risk</th>
                  <th className="py-2.5 px-3">Experiment &amp; Evidence</th>
                  <th className="py-2.5 px-3">Result</th>
                  <th className="py-2.5 px-3">Decision</th>
                  {editable && <th className="py-2.5 pl-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projectAssumptions.map((asItem) => (
                  <tr key={asItem.id} className="align-top">
                    <td className="py-3 pr-3 font-medium text-[#0A0A2E] max-w-xs">{asItem.assumption}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          asItem.risk === 'High'
                            ? 'bg-rose-100 text-rose-800'
                            : asItem.risk === 'Medium'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {asItem.risk}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 max-w-sm">
                      <div>
                        <strong>Test:</strong> {asItem.experiment || 'Not yet defined'}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        <strong>Evidence:</strong> {asItem.evidence || 'None recorded yet'}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          asItem.result === 'Supported'
                            ? 'bg-emerald-100 text-emerald-800'
                            : asItem.result === 'Rejected'
                            ? 'bg-rose-100 text-rose-800'
                            : asItem.result === 'Inconclusive'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-200 text-slate-800'
                        }`}
                      >
                        {asItem.result === 'Untested' && <AlertCircle className="h-3 w-3" />}
                        {asItem.result}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-[#0A0A2E]">{asItem.decision}</td>
                    {editable && (
                      <td className="py-3 pl-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => openAssumptionModal(asItem)}
                          className="text-[#7B2FFF] font-semibold hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteAssumption(asItem.id)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5 inline" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Assumption Editor Modal */}
      {assumptionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleSaveAssumptionSubmit}
            className="w-full max-w-lg rounded-3xl bg-white p-6 space-y-4 text-xs shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0A0A2E]">
                {editingAssumptionId ? 'Update Assumption & Evidence' : 'Log Testable Assumption'}
              </h3>
              <button
                type="button"
                onClick={() => setAssumptionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Assumption Statement *</label>
              <textarea
                rows={2}
                required
                value={asText}
                onChange={(e) => setAsText(e.target.value)}
                placeholder="What specific user behavior, cost, or technical threshold are you assuming?"
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Risk / Importance</label>
                <select
                  value={asRisk}
                  onChange={(e) => setAsRisk(e.target.value as AssumptionRisk)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Validation Result</label>
                <select
                  value={asResult}
                  onChange={(e) => setAsResult(e.target.value as AssumptionResult)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                >
                  <option value="Untested">Untested</option>
                  <option value="Supported">Supported</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Inconclusive">Inconclusive</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Decision</label>
                <select
                  value={asDecision}
                  onChange={(e) => setAsDecision(e.target.value as AssumptionDecision)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                >
                  <option value="Investigate">Investigate</option>
                  <option value="Proceed">Proceed</option>
                  <option value="Pivot">Pivot</option>
                  <option value="Pause">Pause</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Experiment / Validation Method</label>
              <input
                type="text"
                value={asExperiment}
                onChange={(e) => setAsExperiment(e.target.value)}
                placeholder="e.g. 12 customer interviews or 7-day concierge trial"
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Observed Evidence {asResult === 'Supported' ? '(Required for Supported) *' : ''}
              </label>
              <textarea
                rows={2}
                value={asEvidence}
                onChange={(e) => setAsEvidence(e.target.value)}
                placeholder="Document real interview counts, conversion rates, or bench measurements..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAssumptionModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="innova8-gradient rounded-full px-5 py-2 font-semibold text-white cursor-pointer"
              >
                Save to Register
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
