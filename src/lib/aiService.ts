import { IdeaCategory, LabStageId, TaskPriority } from '../types/innova8';

export const DAILY_FREE_AI_QUOTA = 20;

export interface AIStructuredIdeaSuggestion {
  refinedProblem: string;
  refinedTargetUsers: string;
  refinedSolution: string;
  suggestedAssumptions: string;
  missingInfoChecklist: string[];
  suggestedNextThreeActions: string[];
  disclaimer: string;
}

export interface AIValidationSuggestion {
  hypothesis: string;
  validationQuestions: string[];
  recommendedExperiment: string;
  passFailSignal: string;
  disclaimer: string;
}

export interface AIPlannedProjectPack {
  tasks: { title: string; description: string; priority: TaskPriority; dueInDays: number }[];
  milestones: { title: string; deliverable: string; dueInDays: number }[];
  nextThreeActions: string[];
  disclaimer: string;
}

export function generateIdeaStructuringDraft(input: {
  title: string;
  summary: string;
  category: IdeaCategory;
  problemContext: string;
  targetUsers: string;
  proposedSolution: string;
}): AIStructuredIdeaSuggestion {
  const cleanTitle = input.title.trim() || 'Untitled Innovation Concept';
  const audience = input.targetUsers.trim() || `frontline operators and underserved users in ${input.category}`;
  const rawProblem = input.problemContext.trim();
  const rawSolution = input.proposedSolution.trim() || input.summary.trim();

  const missingInfoChecklist: string[] = [];
  if (rawProblem.length < 60) {
    missingInfoChecklist.push('Quantify frequency or cost of the problem (e.g. hours lost per week or % spoilage/error rate) from real user interviews.');
  }
  if (!input.targetUsers.trim() || input.targetUsers.trim().length < 25) {
    missingInfoChecklist.push('Narrow your initial pilot segment to one specific geography, institution type, or user persona.');
  }
  if (rawSolution.length < 50) {
    missingInfoChecklist.push('Clarify the minimum workflow your first 10 users interact with (e.g. offline web, USSD, physical service, or clinic protocol).');
  }
  if (missingInfoChecklist.length === 0) {
    missingInfoChecklist.push('Document how target users currently work around this problem today before building software or hardware.');
    missingInfoChecklist.push('Identify any regulatory, data-protection (Kenya DPA 2019), or connectivity constraints early.');
  }

  return {
    refinedProblem: rawProblem
      ? `${rawProblem} Specifically, "${cleanTitle}" targets the recurring operational bottleneck faced by ${audience}, where fragmented manual workarounds cause measurable delays, cost leakage, or missed decisions.`
      : `${audience} currently rely on fragmented, manual workarounds within ${input.category}, leading to avoidable time loss, unverified decisions, and high friction before outcomes are achieved.`,
    refinedTargetUsers: input.targetUsers.trim()
      ? `${input.targetUsers.trim()} — starting with an accessible concentrated pilot cohort of 15–30 early adopters.`
      : `Early-adopter practitioners, community coordinators, and decision-makers operating within ${input.category} in Kenya / East Africa.`,
    refinedSolution: rawSolution
      ? `${rawSolution} Designed for progressive validation: start with a lightweight concierge or low-bandwidth workflow before committing to heavy engineering.`
      : `A structured, low-friction workflow for "${cleanTitle}" that helps ${audience} solve the core bottleneck and verify measurable value within one pilot cycle.`,
    suggestedAssumptions: `1. [Desirability] ${audience} experience this pain acutely enough to switch from their current workaround.\n2. [Usability] Users can complete the core workflow under real field/bandwidth conditions in <2 minutes.\n3. [Viability] Either end-users, cooperatives, or institutional sponsors will sustain unit costs after pilot proof.`,
    missingInfoChecklist,
    suggestedNextThreeActions: [
      `Conduct 8–10 non-leading discovery interviews with ${audience.slice(0, 55)} about their last real encounter with this problem`,
      `Document 3 existing workarounds and why they fall short for "${cleanTitle}"`,
      `Design a 7-day concierge or paper/clickable validation test before full engineering`,
    ],
    disclaimer:
      'AI-01 Assisted Structuring Draft — Generated from your canvas inputs only. No external statistics or citations were fabricated. Review, edit, or discard any section before saving.',
  };
}

export function generateValidationAssistanceDraft(input: {
  projectName: string;
  category: IdeaCategory;
  stage: LabStageId;
  problemText: string;
}): AIValidationSuggestion {
  const focus = input.projectName.trim() || 'this project';
  return {
    hypothesis: `We believe target users of ${focus} (${input.category}) will actively adopt a lightweight pilot workflow within 14 days because their current workaround fails on speed, cost, or reliability.`,
    validationQuestions: [
      'Walk me through the last time you dealt with this issue — what exact steps did you take and what did it cost you?',
      'What workaround or tool are you using today, and what frustrates you most about it?',
      'If this workflow existed tomorrow, what operational, trust, or budget barrier would stop you from using it?',
      'Would you commit to a 2-week real-world trial this month using your actual workflow data?',
    ],
    recommendedExperiment:
      'Run 10 structured past-behavior interviews followed by a 10–14 day Concierge / Wizard-of-Oz trial with 5–10 real participants before scaling engineering.',
    passFailSignal:
      'Proceed signal: >=60% of trial participants complete repeat usage without prompting and confirm concrete value. Pivot/Pause signal: <30% repeat engagement — revisit problem framing before building further.',
    disclaimer:
      'AI-02 Validation Guidance — Suggested questions and experiment structure only. Never record an assumption as Supported until you conduct real tests and document actual evidence.',
  };
}

export function generateProjectPlanDraft(input: {
  projectName: string;
  objectives: string;
  labStage: LabStageId;
}): AIPlannedProjectPack {
  const name = input.projectName.trim() || 'Project';
  return {
    tasks: [
      {
        title: `Define ${input.labStage.toUpperCase()} stage exit checklist for ${name}`,
        description: `Align team on measurable exit criteria for the current ${input.labStage} stage and assign owners.`,
        priority: 'High',
        dueInDays: 3,
      },
      {
        title: 'Execute 6 user/stakeholder feedback sessions & log raw observations',
        description: 'Capture direct quotes, friction points, and workflow timings in the Validation Evidence tab.',
        priority: 'Critical',
        dueInDays: 7,
      },
      {
        title: 'Update Assumptions Register with test outcomes (Supported / Rejected / Inconclusive)',
        description: 'Ensure untested assumptions remain clearly marked Untested until field data is attached.',
        priority: 'High',
        dueInDays: 9,
      },
      {
        title: 'Review low-bandwidth, privacy & permission readiness for pilot cohort',
        description: 'Verify data minimization, explicit consent, and fast mobile browser load times.',
        priority: 'Medium',
        dueInDays: 12,
      },
    ],
    milestones: [
      {
        title: `${name} — ${input.labStage.charAt(0).toUpperCase() + input.labStage.slice(1)} Evidence Gate`,
        deliverable: 'Documented validation evidence, updated Assumptions Register, and Proceed/Pivot decision logged.',
        dueInDays: 10,
      },
      {
        title: 'Partner / Opportunity Readiness Pack',
        deliverable: 'Testable artifact link + verified impact summary ready for curated grant/programme submission.',
        dueInDays: 21,
      },
    ],
    nextThreeActions: [
      `Assign owner and due date for the highest-risk assumption in ${name}`,
      'Schedule 5 real-user test or interview sessions within the next 7 days',
      'Review saved Opportunities deadlines and align next milestone deliverable',
    ],
    disclaimer:
      'AI-03 Draft Project Plan — Nothing has been saved yet. Edit, uncheck, or confirm items below before adding them to your workspace.',
  };
}
