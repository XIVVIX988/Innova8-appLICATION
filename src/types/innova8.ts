export type UserRole = 'guest' | 'user' | 'curator' | 'moderator' | 'admin';

export type VisibilityLevel = 'private' | 'team' | 'public';

export type IdeaCategory =
  | 'AgriTech & Food Systems'
  | 'HealthTech & Care'
  | 'Clean Energy & Mobility'
  | 'FinTech & SME Commerce'
  | 'Water, Climate & Resilience'
  | 'Civic, Logistics & EdTech';

export type LabStageId =
  | 'frame'
  | 'research'
  | 'validate'
  | 'design'
  | 'prototype'
  | 'test'
  | 'iterate'
  | 'launch';

export type ProjectStatus = 'Draft' | 'Active' | 'On Hold' | 'Completed' | 'Archived';

export type TaskStatus = 'To Do' | 'In Progress' | 'Blocked' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export type AssumptionRisk = 'High' | 'Medium' | 'Low';
export type AssumptionResult = 'Untested' | 'Supported' | 'Rejected' | 'Inconclusive';
export type AssumptionDecision = 'Investigate' | 'Proceed' | 'Pivot' | 'Pause';

export type OpportunityStatus = 'Active' | 'Closing Soon' | 'Expired' | 'Archived';
export type OpportunityType =
  | 'Grant'
  | 'Accelerator'
  | 'Innovation Challenge'
  | 'Hackathon'
  | 'Fellowship'
  | 'Incubator';

export type NavDestination =
  | 'home'
  | 'ideas'
  | 'lab'
  | 'collaborate'
  | 'projects'
  | 'opportunities'
  | 'showcase'
  | 'profile'
  | 'admin';

export interface NextActionItem {
  id: string;
  text: string;
  completed: boolean;
  assigneeId?: string;
  dueDate?: string;
}

export interface NotificationPreferences {
  invitations: boolean;
  tasksAndMilestones: boolean;
  comments: boolean;
  opportunityReminders: boolean;
  projectUpdates: boolean;
  securityAlerts: true; // Mandatory per PRD Section 13 & 15
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  headline: string;
  bio: string;
  avatarInitials: string;
  role: Exclude<UserRole, 'guest'>;
  emailVerified: boolean;
  ageEligible18Plus: boolean;
  termsAcceptedVersion: string;
  termsAcceptedAt: string;
  skills: string[];
  interests: IdeaCategory[];
  experienceLevel: 'Student / Emerging' | 'Early-Stage Builder' | 'Experienced Practitioner';
  location?: string;
  availability: 'Open to Co-founding' | 'Part-time (5-10 hrs/wk)' | 'Advisory / Peer Feedback' | 'Currently Focused';
  portfolioLinks: { label: string; url: string }[];
  profileVisibility: 'public' | 'authenticated_only' | 'private';
  timezone: string;
  notificationPrefs: NotificationPreferences;
  blockedUserIds: string[];
  createdAt: string;
}

export interface Idea {
  id: string;
  ownerId: string;
  title: string;
  summary: string;
  category: IdeaCategory;
  problemContext: string;
  targetUsers: string;
  proposedSolution: string;
  visibility: VisibilityLevel;
  status: 'Draft' | 'Structured' | 'Validating' | 'Converted' | 'Archived';
  tags: string[];
  // Optional / progressive canvas sections
  existingAlternatives: string;
  keyAssumptions: string;
  constraintsRisks: string;
  evidenceSources: string;
  validationExperiment: string;
  skillsNeeded: string[];
  potentialImpactModel: string;
  nextThreeActions: NextActionItem[];
  attachments: { label: string; url: string }[];
  invitedUserIds: string[];
  linkedProjectId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LabStageEntry {
  fields: Record<string, string>;
  updatedAt: string;
  completedCriteria: boolean;
}

export interface StageTransitionRecord {
  id: string;
  fromStage: LabStageId;
  toStage: LabStageId;
  actorId: string;
  note: string;
  timestamp: string;
}

export interface AssumptionItem {
  id: string;
  projectId: string;
  assumption: string;
  risk: AssumptionRisk;
  evidence: string;
  experiment: string;
  result: AssumptionResult;
  decision: AssumptionDecision;
  ownerId: string;
  updatedAt: string;
}

export interface ProjectMember {
  userId: string;
  role: 'Owner' | 'Lead Contributor' | 'Collaborator' | 'Viewer';
  joinedAt: string;
}

export interface TaskComment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface ProjectTask {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId?: string;
  dueDate?: string;
  milestoneId?: string;
  aiGenerated?: boolean;
  comments: TaskComment[];
  createdAt: string;
}

export interface ProjectMilestone {
  id: string;
  projectId: string;
  title: string;
  deliverable: string;
  targetDate: string;
  completed: boolean;
  evidenceUrl?: string;
  evidenceNote?: string;
}

export interface ProjectFileLink {
  id: string;
  title: string;
  type: 'Prototype' | 'Design / Flow' | 'Field Evidence' | 'Repository' | 'Document';
  url: string;
  addedBy: string;
  addedAt: string;
  notes?: string;
}

export interface ShowcaseConfig {
  published: boolean;
  ownerConsentConfirmed: boolean;
  publishedAt?: string;
  coverImage: string;
  tagline: string;
  problemSummary: string;
  solutionSummary: string;
  projectStory: string;
  demoUrl?: string;
  outcomes: string;
  lessonsLearned: string;
  relatedOpportunityIds: string[];
}

export interface OwnershipTransferRequest {
  id: string;
  projectId: string;
  fromOwnerId: string;
  toUserId: string;
  reason: string;
  status: 'pending' | 'accepted' | 'declined' | 'cancelled';
  initiatedAt: string;
  resolvedAt?: string;
}

export interface Project {
  id: string;
  ownerId: string;
  sourceIdeaId?: string;
  name: string;
  description: string;
  objectives: string;
  category: IdeaCategory;
  tags: string[];
  visibility: VisibilityLevel;
  status: ProjectStatus; // Independent from Lab Stage!
  labStage: LabStageId;
  seekingCollaborators: boolean;
  openRoles: string[];
  skillsNeeded: string[];
  members: ProjectMember[];
  nextThreeActions: NextActionItem[];
  labData: Record<LabStageId, LabStageEntry>;
  stageHistory: StageTransitionRecord[];
  files: ProjectFileLink[];
  showcase: ShowcaseConfig;
  createdAt: string;
  updatedAt: string;
}

export interface CollaborationInvite {
  id: string;
  type: 'invitation' | 'join_request';
  projectId: string;
  fromUserId: string;
  toUserId: string;
  proposedRole: 'Lead Contributor' | 'Collaborator' | 'Viewer';
  message: string;
  status: 'pending' | 'accepted' | 'declined' | 'revoked' | 'expired';
  createdAt: string;
  expiresAt: string;
}

export interface Opportunity {
  id: string;
  title: string;
  sponsor: string;
  type: OpportunityType;
  category: IdeaCategory | 'Cross-Sector Innovation';
  region: string;
  deadline: string; // ISO date
  timezone: string;
  shortDescription: string;
  fullDescription: string;
  eligibilitySummary: string;
  requirements: string[];
  awardSupport: string;
  sourceUrl: string;
  verificationDate: string;
  status: OpportunityStatus;
  tags: string[];
}

export interface SavedOpportunity {
  userId: string;
  opportunityId: string;
  savedAt: string;
  reminderEnabled: boolean;
  reminderLeadDays: number[]; // e.g. [14, 7, 2]
  deliveredReminderKeys: string[]; // Prevents duplicate notifications
}

export interface CommentItem {
  id: string;
  targetType: 'idea' | 'project';
  targetId: string;
  authorId: string;
  content: string;
  createdAt: string;
  restricted?: boolean;
}

export interface NotificationItem {
  id: string;
  userId: string;
  category:
    | 'invitation'
    | 'task'
    | 'milestone'
    | 'comment'
    | 'deadline_reminder'
    | 'project_activity'
    | 'security';
  title: string;
  body: string;
  linkNav: NavDestination;
  linkTargetId?: string;
  read: boolean;
  deliveredAt: string;
  dedupeKey?: string;
}

export interface ModerationCase {
  id: string;
  reporterId: string;
  targetType: 'idea' | 'project' | 'comment' | 'opportunity';
  targetId: string;
  targetTitle: string;
  reason: string;
  details: string;
  status: 'Open' | 'Under Review' | 'Action Taken' | 'Dismissed';
  decisionNote?: string;
  actionTaken?: 'None' | 'Restrict Visibility' | 'Mark Expired / Flag' | 'Remove Comment';
  moderatorId?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface AppealRecord {
  id: string;
  caseId: string;
  appellantId: string;
  grounds: string;
  status: 'Submitted' | 'Upheld' | 'Overturned';
  reviewerNote?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface AIUsageRecord {
  id: string;
  userId: string;
  feature: 'AI-01 Idea Structuring' | 'AI-02 Validation Assistance' | 'AI-03 Project Planner';
  dateKey: string; // YYYY-MM-DD
  timestamp: string;
  status: 'success' | 'quota_blocked';
  estimatedCostUsd: number;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  timestamp: string;
}

export interface AnalyticsEvent {
  id: string;
  eventName:
    | 'user_registered'
    | 'idea_created'
    | 'project_created'
    | 'task_completed'
    | 'stage_changed'
    | 'invitation_sent'
    | 'invitation_accepted'
    | 'opportunity_saved'
    | 'deadline_reminder_sent'
    | 'ai_assistance_used'
    | 'moderation_case_created'
    | 'appeal_submitted'
    | 'data_exported';
  actorRole: UserRole;
  timestamp: string;
  metadata?: string;
}

export interface LabStageDefinition {
  id: LabStageId;
  number: number;
  label: string;
  shortDesc: string;
  exitCriteria: string;
  fields: { key: string; label: string; placeholder: string }[];
}

export const LAB_STAGES: LabStageDefinition[] = [
  {
    id: 'frame',
    number: 1,
    label: 'Frame',
    shortDesc: 'Define the problem, context, target user and initial success signals.',
    exitCriteria: 'Problem statement and target audience are specific; initial success signals and core assumptions are documented.',
    fields: [
      { key: 'problemStatement', label: 'Problem Statement', placeholder: 'Who experiences what specific friction, how often, and with what impact?' },
      { key: 'contextAndWhyNow', label: 'Context & Why It Matters', placeholder: 'Local/market realities, operational bottlenecks, and urgency...' },
      { key: 'targetUsers', label: 'Target Users', placeholder: 'Primary users, decision-makers, and early adopters...' },
      { key: 'proposedSolution', label: 'Proposed Solution Hypothesis', placeholder: 'Concise description of how your solution addresses the core pain...' },
      { key: 'successSignals', label: 'Initial Success Signals', placeholder: 'Measurable indicators that this problem is worth solving...' },
    ],
  },
  {
    id: 'research',
    number: 2,
    label: 'Research',
    shortDesc: 'Explore existing solutions, sources, observations and field insights.',
    exitCriteria: 'Credible sources, existing workarounds, and grounded observations are recorded without fabricated claims.',
    fields: [
      { key: 'researchNotes', label: 'Field & Desk Research Notes', placeholder: 'Summary of interviews, site visits, and operational observations...' },
      { key: 'sourcesAndLinks', label: 'Verified Sources & References', placeholder: 'Links or citations to reports, datasets, or stakeholder interviews...' },
      { key: 'existingAlternatives', label: 'Existing Solutions & Workarounds', placeholder: 'How do target users solve or work around this problem today?' },
      { key: 'keyInsights', label: 'Key Synthesis Insights', placeholder: 'What surprised you or changed your initial framing?' },
    ],
  },
  {
    id: 'validate',
    number: 3,
    label: 'Validate',
    shortDesc: 'Formulate hypotheses, run structured experiments and record evidence.',
    exitCriteria: 'At least one critical assumption has a completed experiment, documented evidence and an explicit decision.',
    fields: [
      { key: 'hypothesis', label: 'Core Testable Hypothesis', placeholder: 'We believe [target users] will [action] because [driver]...' },
      { key: 'validationQuestion', label: 'Primary Validation Question', placeholder: 'What single question carries the highest risk if we get it wrong?' },
      { key: 'experimentMethod', label: 'Experiment & Target Participants', placeholder: 'e.g. 12 structured workflow interviews + concierge pilot with 3 cooperatives...' },
      { key: 'successCriteria', label: 'Pass / Fail Threshold', placeholder: 'e.g. >= 6 of 10 participants commit to a paid 2-week trial...' },
      { key: 'resultsAndDecision', label: 'Observed Results & Decision', placeholder: 'Record actual outcomes only — mark Proceed, Pivot, or Investigate...' },
    ],
  },
  {
    id: 'design',
    number: 4,
    label: 'Design',
    shortDesc: 'Translate validated insights into user flows, requirements and constraints.',
    exitCriteria: 'Core user flow, product requirements, architecture choices and constraints (bandwidth, hardware, regulatory) are documented.',
    fields: [
      { key: 'uxFlows', label: 'User Experience & Core Flows', placeholder: 'Step-by-step journey from onboarding/entry to core value delivery...' },
      { key: 'requirements', label: 'Essential Functional Requirements', placeholder: 'Must-have capabilities for the testable prototype...' },
      { key: 'architecture', label: 'Solution Architecture & Decisions', placeholder: 'Technical stack, SMS/USSD/web considerations, data storage...' },
      { key: 'constraints', label: 'Operational & Regulatory Constraints', placeholder: 'Offline/low-bandwidth limits, Kenya DPA 2019 privacy, unit economics...' },
    ],
  },
  {
    id: 'prototype',
    number: 5,
    label: 'Prototype',
    shortDesc: 'Build a tangible, testable artifact and organize iterations.',
    exitCriteria: 'A testable artifact, clickable flow, hardware rig or concierge workflow exists with clear test objectives.',
    fields: [
      { key: 'prototypeObjective', label: 'Prototype Objectives', placeholder: 'What specific behavior or feasibility question does v0.1 test?' },
      { key: 'artifactLinks', label: 'Prototype Links / Build References', placeholder: 'Figma, web staging URL, CAD/bench photos, service blueprint...' },
      { key: 'iterationNotes', label: 'Build & Iteration Notes', placeholder: 'Scope trade-offs, mocked vs. live components, version log...' },
    ],
  },
  {
    id: 'test',
    number: 6,
    label: 'Test',
    shortDesc: 'Run usability and field sessions; log issues and real user evidence.',
    exitCriteria: 'Structured test sessions completed; usability blockers and quantitative/qualitative evidence logged.',
    fields: [
      { key: 'testSessions', label: 'Test Sessions Conducted', placeholder: 'Number of participants, environment (field/remote), task completion...' },
      { key: 'observationsFeedback', label: 'Observations & Direct Feedback', placeholder: 'Where users succeeded, hesitated, or dropped off...' },
      { key: 'usabilityIssues', label: 'Critical Issues & Friction Points', placeholder: 'Ranked blockers discovered during real usage...' },
      { key: 'testEvidence', label: 'Evidence Links & Metrics', placeholder: 'Session logs, completion rates, field test metrics...' },
    ],
  },
  {
    id: 'iterate',
    number: 7,
    label: 'Iterate',
    shortDesc: 'Revise assumptions, refine the prototype and record pivot/proceed choices.',
    exitCriteria: 'Changes made in response to test evidence, updated assumptions and next actions documented.',
    fields: [
      { key: 'improvementsMade', label: 'Improvements & Prototype Changes', placeholder: 'Specific product, workflow or model changes shipped after testing...' },
      { key: 'revisedAssumptions', label: 'Revised Assumptions', placeholder: 'Which assumptions were invalidated or updated?' },
      { key: 'iterationDecision', label: 'Decision & Unresolved Questions', placeholder: 'Ready for pilot transition, or cycling back to Validate/Design?' },
    ],
  },
  {
    id: 'launch',
    number: 8,
    label: 'Launch / Transition',
    shortDesc: 'Document pilot launch, funding/partner pathway, continuation or pause.',
    exitCriteria: 'Clear transition plan (pilot rollout, grant/accelerator application, partnership, or documented pause) and lessons learned.',
    fields: [
      { key: 'launchPlan', label: 'Launch / Pilot Rollout Plan', placeholder: 'Target cohort, operational owner, support channel, success metrics...' },
      { key: 'fundingPartnerships', label: 'Funding, Programmes & Partnerships', placeholder: 'Target grants, accelerators, institutional pilots, unit economics...' },
      { key: 'outcomeStatus', label: 'Continuation / Commercialization / Pause', placeholder: 'Active rollout, institutional handoff, further R&D, or paused...' },
      { key: 'lessonsLearned', label: 'Key Lessons Learned', placeholder: 'Honest synthesis of what worked, what failed, and advice for collaborators...' },
    ],
  },
];

export const IDEA_CATEGORIES: IdeaCategory[] = [
  'AgriTech & Food Systems',
  'HealthTech & Care',
  'Clean Energy & Mobility',
  'FinTech & SME Commerce',
  'Water, Climate & Resilience',
  'Civic, Logistics & EdTech',
];

export const SKILL_CATALOG: string[] = [
  'React & TypeScript',
  'Python & Data Science',
  'IoT & Embedded Systems',
  'Product Management',
  'UX Research & Service Design',
  'Agri-Supply Chain Operations',
  'Clinical & Public Health Validation',
  'Solar & Power Electronics',
  'Mobile / Offline-First PWA',
  'Go-To-Market & Partnerships',
  'Financial Modelling & Grant Writing',
  'Mechanical & Hardware Prototyping',
];
