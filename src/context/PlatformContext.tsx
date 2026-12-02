import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AIUsageRecord,
  AnalyticsEvent,
  AppealRecord,
  AssumptionItem,
  AuditLogEntry,
  CollaborationInvite,
  CommentItem,
  Idea,
  LabStageId,
  ModerationCase,
  NavDestination,
  NextActionItem,
  NotificationItem,
  Opportunity,
  OpportunityStatus,
  OwnershipTransferRequest,
  Project,
  ProjectFileLink,
  ProjectMilestone,
  ProjectStatus,
  ProjectTask,
  SavedOpportunity,
  ShowcaseConfig,
  TaskPriority,
  TaskStatus,
  UserProfile,
  UserRole,
  VisibilityLevel,
} from '../types/innova8';
import {
  createEmptyLabData,
  SEED_AI_USAGE,
  SEED_ANALYTICS,
  SEED_APPEALS,
  SEED_ASSUMPTIONS,
  SEED_AUDIT_LOGS,
  SEED_COMMENTS,
  SEED_IDEAS,
  SEED_INVITES,
  SEED_MILESTONES,
  SEED_MODERATION_CASES,
  SEED_NOTIFICATIONS,
  SEED_OPPORTUNITIES,
  SEED_OWNERSHIP_TRANSFERS,
  SEED_PROJECTS,
  SEED_SAVED_OPPORTUNITIES,
  SEED_TASKS,
  SEED_USERS,
} from '../lib/seedData';
import {
  AIPlannedProjectPack,
  AIStructuredIdeaSuggestion,
  AIValidationSuggestion,
  DAILY_FREE_AI_QUOTA,
  generateIdeaStructuringDraft,
  generateProjectPlanDraft,
  generateValidationAssistanceDraft,
} from '../lib/aiService';

const STORAGE_KEY = 'innova8_mvp_pilot_state_v1';
const CURRENT_DATE_ISO = '2026-12-01'; // Aligned with runtime context (01 Dec 2026)

interface PersistedDatabase {
  users: UserProfile[];
  currentUserId: string | null; // null = Guest
  ideas: Idea[];
  projects: Project[];
  tasks: ProjectTask[];
  milestones: ProjectMilestone[];
  assumptions: AssumptionItem[];
  invites: CollaborationInvite[];
  opportunities: Opportunity[];
  savedOpportunities: SavedOpportunity[];
  comments: CommentItem[];
  notifications: NotificationItem[];
  moderationCases: ModerationCase[];
  appeals: AppealRecord[];
  ownershipTransfers: OwnershipTransferRequest[];
  aiUsage: AIUsageRecord[];
  auditLogs: AuditLogEntry[];
  analytics: AnalyticsEvent[];
}

function getInitialDatabase(): PersistedDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedDatabase;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.projects)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean seed state
  }
  return {
    users: SEED_USERS,
    currentUserId: 'u-amina',
    ideas: SEED_IDEAS,
    projects: SEED_PROJECTS,
    tasks: SEED_TASKS,
    milestones: SEED_MILESTONES,
    assumptions: SEED_ASSUMPTIONS,
    invites: SEED_INVITES,
    opportunities: SEED_OPPORTUNITIES,
    savedOpportunities: SEED_SAVED_OPPORTUNITIES,
    comments: SEED_COMMENTS,
    notifications: SEED_NOTIFICATIONS,
    moderationCases: SEED_MODERATION_CASES,
    appeals: SEED_APPEALS,
    ownershipTransfers: SEED_OWNERSHIP_TRANSFERS,
    aiUsage: SEED_AI_USAGE,
    auditLogs: SEED_AUDIT_LOGS,
    analytics: SEED_ANALYTICS,
  };
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  detail?: string;
}

interface PlatformContextValue {
  db: PersistedDatabase;
  currentUser: UserProfile | null;
  currentRole: UserRole;
  activeNav: NavDestination;
  setActiveNav: (nav: NavDestination) => void;
  showLanding: boolean;
  setShowLanding: (v: boolean) => void;
  selectedProjectId: string | null;
  setSelectedProjectId: (id: string | null) => void;
  selectedIdeaId: string | null;
  setSelectedIdeaId: (id: string | null) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (v: boolean) => void;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], title: string, detail?: string) => void;
  dismissToast: (id: string) => void;

  // Authorization / RLS helpers
  canViewIdea: (idea: Idea) => boolean;
  canEditIdea: (idea: Idea) => boolean;
  canViewProject: (project: Project) => boolean;
  canEditProject: (project: Project) => boolean;
  isProjectOwner: (project: Project) => boolean;
  canModerate: boolean;
  canCurate: boolean;
  isAdmin: boolean;

  // Filtered authorized collections
  visibleIdeas: Idea[];
  visibleProjects: Project[];
  myNotifications: NotificationItem[];
  unreadNotificationCount: number;
  aiUsedToday: number;
  aiRemainingToday: number;

  // Auth & Account actions
  switchAccount: (userId: string | null) => void;
  registerAccount: (input: {
    displayName: string;
    email: string;
    headline: string;
    location: string;
    skills: string[];
    ageConfirmed18Plus: boolean;
    termsAccepted: boolean;
  }) => boolean;
  verifyCurrentEmail: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  toggleBlockUser: (targetUserId: string) => void;
  exportUserDataJson: () => void;
  deleteCurrentAccount: () => void;
  resetPilotDemoState: () => void;

  // Ideas & Conversion
  saveIdea: (
    draft: Omit<Idea, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Idea | null;
  archiveIdea: (ideaId: string) => void;
  deleteIdea: (ideaId: string) => void;
  convertIdeaToProject: (ideaId: string, overrides?: { name?: string; visibility?: VisibilityLevel }) => Project | null;

  // Projects, Tasks, Milestones, Lab & Assumptions
  createProject: (input: {
    name: string;
    description: string;
    objectives: string;
    category: Idea['category'];
    visibility: VisibilityLevel;
    status: ProjectStatus;
    seekingCollaborators: boolean;
    openRoles: string[];
    skillsNeeded: string[];
  }) => Project | null;
  updateProjectMeta: (
    projectId: string,
    patch: Partial<Pick<Project, 'name' | 'description' | 'objectives' | 'visibility' | 'status' | 'seekingCollaborators' | 'openRoles' | 'skillsNeeded' | 'nextThreeActions'>>
  ) => void;
  updateProjectShowcase: (projectId: string, showcase: ShowcaseConfig) => void;
  addProjectFile: (projectId: string, file: Omit<ProjectFileLink, 'id' | 'addedBy' | 'addedAt'>) => void;
  saveLabStageFields: (projectId: string, stage: LabStageId, fields: Record<string, string>, completedCriteria: boolean) => void;
  transitionLabStage: (projectId: string, toStage: LabStageId, note: string) => void;

  saveTask: (task: Omit<ProjectTask, 'id' | 'createdAt' | 'comments'> & { id?: string }) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  addTaskComment: (taskId: string, text: string) => void;
  deleteTask: (taskId: string) => void;

  saveMilestone: (ms: Omit<ProjectMilestone, 'id'> & { id?: string }) => void;
  toggleMilestoneComplete: (milestoneId: string, evidenceNote?: string, evidenceUrl?: string) => void;
  deleteMilestone: (milestoneId: string) => void;

  saveAssumption: (item: Omit<AssumptionItem, 'id' | 'updatedAt'> & { id?: string }) => void;
  deleteAssumption: (id: string) => void;

  // Collaboration & Ownership Transfer
  sendInviteOrJoinRequest: (input: {
    type: 'invitation' | 'join_request';
    projectId: string;
    toUserId: string;
    proposedRole: CollaborationInvite['proposedRole'];
    message: string;
  }) => void;
  respondToInvite: (inviteId: string, decision: 'accepted' | 'declined' | 'revoked') => void;
  removeProjectMember: (projectId: string, memberUserId: string) => void;
  initiateOwnershipTransfer: (projectId: string, toUserId: string, reason: string) => void;
  respondOwnershipTransfer: (transferId: string, accept: boolean) => void;

  // Opportunities & Reminders
  toggleSaveOpportunity: (opportunityId: string) => void;
  updateReminderPrefs: (opportunityId: string, reminderEnabled: boolean, leadDays: number[]) => void;
  runDeadlineReminderSweep: () => number;
  saveCuratedOpportunity: (opp: Omit<Opportunity, 'id'> & { id?: string }) => void;
  setOpportunityStatus: (oppId: string, status: OpportunityStatus) => void;

  // Comments, Reporting, Moderation & Appeals
  addComment: (targetType: 'idea' | 'project', targetId: string, content: string) => void;
  submitReport: (input: {
    targetType: ModerationCase['targetType'];
    targetId: string;
    targetTitle: string;
    reason: string;
    details: string;
  }) => void;
  resolveModerationCase: (
    caseId: string,
    actionTaken: NonNullable<ModerationCase['actionTaken']>,
    decisionNote: string
  ) => void;
  submitAppeal: (caseId: string, grounds: string) => void;
  resolveAppeal: (appealId: string, status: 'Upheld' | 'Overturned', reviewerNote: string) => void;

  // Notifications
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;

  // AI Services (Quota-enforced: 20/day)
  requestAIIdeaStructuring: (input: Parameters<typeof generateIdeaStructuringDraft>[0]) => AIStructuredIdeaSuggestion | null;
  requestAIValidationHelp: (input: Parameters<typeof generateValidationAssistanceDraft>[0]) => AIValidationSuggestion | null;
  requestAIProjectPlan: (input: Parameters<typeof generateProjectPlanDraft>[0]) => AIPlannedProjectPack | null;
  simulateExhaustAIQuotaForTesting: () => void;
  resetTodayAIQuotaForTesting: () => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<PersistedDatabase>(() => getInitialDatabase());
  const [activeNav, setActiveNav] = useState<NavDestination>('home');
  const [showLanding, setShowLanding] = useState<boolean>(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>('proj-baridi');
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore quota errors in restricted storage environments
    }
  }, [db]);

  const pushToast = (type: ToastMessage['type'], title: string, detail?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, title, detail }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const currentUser = useMemo(
    () => (db.currentUserId ? db.users.find((u) => u.id === db.currentUserId) || null : null),
    [db.currentUserId, db.users]
  );

  const currentRole: UserRole = currentUser ? currentUser.role : 'guest';
  const isAdmin = currentRole === 'admin';
  const canModerate = currentRole === 'moderator' || currentRole === 'admin';
  const canCurate = currentRole === 'curator' || currentRole === 'moderator' || currentRole === 'admin';

  // Server-equivalent RLS / Visibility checks (Appendix A)
  const canViewIdea = (idea: Idea): boolean => {
    if (idea.visibility === 'public' && idea.status !== 'Archived') return true;
    if (!currentUser) return false;
    if (idea.ownerId === currentUser.id) return true;
    if (idea.visibility === 'team' && idea.invitedUserIds.includes(currentUser.id)) return true;
    return false; // Even admins do not browse private drafts casually unless part of an active moderation case
  };

  const canEditIdea = (idea: Idea): boolean => {
    if (!currentUser || !currentUser.emailVerified) return false;
    return idea.ownerId === currentUser.id;
  };

  const canViewProject = (project: Project): boolean => {
    if (project.visibility === 'public' && project.status !== 'Archived') return true;
    if (!currentUser) return false;
    if (project.ownerId === currentUser.id) return true;
    // Pending invitations NEVER grant protected access — only confirmed members in project.members!
    const isConfirmedMember = project.members.some((m) => m.userId === currentUser.id);
    if (isConfirmedMember) return true;
    return false;
  };

  const canEditProject = (project: Project): boolean => {
    if (!currentUser || !currentUser.emailVerified) return false;
    if (project.ownerId === currentUser.id) return true;
    const member = project.members.find((m) => m.userId === currentUser.id);
    return !!member && (member.role === 'Owner' || member.role === 'Lead Contributor' || member.role === 'Collaborator');
  };

  const isProjectOwner = (project: Project): boolean => {
    return !!currentUser && project.ownerId === currentUser.id;
  };

  const visibleIdeas = useMemo(() => db.ideas.filter(canViewIdea), [db.ideas, currentUser]);
  const visibleProjects = useMemo(() => db.projects.filter(canViewProject), [db.projects, currentUser]);

  const myNotifications = useMemo(() => {
    if (!currentUser) return [];
    return db.notifications
      .filter((n) => n.userId === currentUser.id)
      .sort((a, b) => b.deliveredAt.localeCompare(a.deliveredAt));
  }, [db.notifications, currentUser]);

  const unreadNotificationCount = useMemo(
    () => myNotifications.filter((n) => !n.read).length,
    [myNotifications]
  );

  const aiUsedToday = useMemo(() => {
    if (!currentUser) return 0;
    return db.aiUsage.filter(
      (u) => u.userId === currentUser.id && u.dateKey === CURRENT_DATE_ISO && u.status === 'success'
    ).length;
  }, [db.aiUsage, currentUser]);

  const aiRemainingToday = Math.max(0, DAILY_FREE_AI_QUOTA - aiUsedToday);

  const appendAuditAndAnalytics = (
    draftDb: PersistedDatabase,
    audit?: Omit<AuditLogEntry, 'id' | 'timestamp'>,
    analyticsEvent?: { eventName: AnalyticsEvent['eventName']; metadata?: string }
  ): PersistedDatabase => {
    const now = new Date().toISOString();
    const auditLogs = audit
      ? [
          {
            id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            timestamp: now,
            ...audit,
          },
          ...draftDb.auditLogs,
        ]
      : draftDb.auditLogs;

    const analytics = analyticsEvent
      ? [
          {
            id: `an-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            timestamp: now,
            actorRole: currentRole,
            eventName: analyticsEvent.eventName,
            metadata: analyticsEvent.metadata,
          },
          ...draftDb.analytics,
        ]
      : draftDb.analytics;

    return { ...draftDb, auditLogs, analytics };
  };

  const requireVerifiedUser = (actionLabel: string): UserProfile | null => {
    if (!currentUser) {
      setAuthModalOpen(true);
      pushToast('info', 'Sign in required', `Please sign in or create an account to ${actionLabel}.`);
      return null;
    }
    if (!currentUser.emailVerified) {
      pushToast('error', 'Email verification required', 'Verify your email in the banner or Profile settings to unlock write actions.');
      return null;
    }
    return currentUser;
  };

  // Auth & Account
  const switchAccount = (userId: string | null) => {
    setDb((prev) => ({ ...prev, currentUserId: userId }));
    if (!userId) {
      pushToast('info', 'Viewing as Guest', 'Private and team-only ideas/projects are strictly isolated.');
      if (activeNav === 'home' || activeNav === 'admin' || activeNav === 'profile') {
        setActiveNav('ideas');
      }
    } else {
      const target = db.users.find((u) => u.id === userId);
      if (target) {
        pushToast('success', `Signed in as ${target.displayName}`, `Role: ${target.role.toUpperCase()}`);
        const firstAccessible = db.projects.find(
          (p) => p.ownerId === target.id || p.members.some((m) => m.userId === target.id)
        );
        if (firstAccessible) setSelectedProjectId(firstAccessible.id);
      }
    }
  };

  const registerAccount: PlatformContextValue['registerAccount'] = (input) => {
    if (!input.ageConfirmed18Plus) {
      pushToast('error', '18+ Pilot Eligibility Required', 'INNOVA8 controlled pilot requires participants aged 18 or older.');
      return false;
    }
    if (!input.termsAccepted) {
      pushToast('error', 'Terms & Privacy Consent Required', 'Please accept Terms v1.1 and the Kenya DPA 2019 privacy notice.');
      return false;
    }
    const cleanEmail = input.email.trim().toLowerCase();
    if (!cleanEmail || !input.displayName.trim()) {
      pushToast('error', 'Missing required fields', 'Enter both your display name and email address.');
      return false;
    }
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      pushToast('error', 'Account already exists', 'An account with this email already exists — switch or sign in.');
      return false;
    }
    const now = new Date().toISOString();
    const initials = input.displayName
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const newUser: UserProfile = {
      id: `u-${Date.now()}`,
      email: cleanEmail,
      displayName: input.displayName.trim(),
      headline: input.headline.trim() || 'Emerging Innovator',
      bio: '',
      avatarInitials: initials || 'IN',
      role: 'user',
      emailVerified: false, // Starts unverified per J1 acceptance criteria!
      ageEligible18Plus: true,
      termsAcceptedVersion: 'v1.1-2026-12',
      termsAcceptedAt: now,
      skills: input.skills,
      interests: ['AgriTech & Food Systems'],
      experienceLevel: 'Early-Stage Builder',
      location: input.location.trim() || 'Kenya',
      availability: 'Open to Co-founding',
      portfolioLinks: [],
      profileVisibility: 'public',
      timezone: 'Africa/Nairobi',
      notificationPrefs: {
        invitations: true,
        tasksAndMilestones: true,
        comments: true,
        opportunityReminders: true,
        projectUpdates: true,
        securityAlerts: true,
      },
      blockedUserIds: [],
      createdAt: now,
    };

    const welcomeNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: newUser.id,
      category: 'security',
      title: 'Verify Your Email to Unlock Full INNOVA8 Pilot Access',
      body: 'Terms v1.1 acceptance recorded. Click "Verify Email Now" in the top banner to create ideas, projects, and join teams.',
      linkNav: 'profile',
      read: false,
      deliveredAt: now,
    };

    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          users: [...prev.users, newUser],
          currentUserId: newUser.id,
          notifications: [welcomeNotif, ...prev.notifications],
        },
        {
          actorId: newUser.id,
          action: 'ACCOUNT_REGISTERED_TERMS_ACCEPTED',
          entityType: 'User',
          entityId: newUser.id,
          summary: `Registered ${newUser.email} (Terms v1.1-2026-12 accepted, 18+ confirmed; awaiting email verification).`,
        },
        { eventName: 'user_registered' }
      )
    );
    setShowLanding(false);
    setActiveNav('home');
    setAuthModalOpen(false);
    pushToast('success', 'Account created — verify email', 'Click "Verify Email Now" in the top banner to activate full access.');
    return true;
  };

  const verifyCurrentEmail = () => {
    if (!currentUser) return;
    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, emailVerified: true } : u)),
        },
        {
          actorId: currentUser.id,
          action: 'EMAIL_VERIFIED',
          entityType: 'User',
          entityId: currentUser.id,
          summary: `Email ${currentUser.email} verified.`,
        }
      )
    );
    pushToast('success', 'Email Verified', 'Full idea, project, lab, and collaboration workflows are now unlocked.');
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    if (!currentUser) return;
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              ...patch,
              notificationPrefs: patch.notificationPrefs
                ? { ...patch.notificationPrefs, securityAlerts: true }
                : u.notificationPrefs,
            }
          : u
      ),
    }));
    pushToast('success', 'Profile & preferences saved');
  };

  const toggleBlockUser = (targetUserId: string) => {
    if (!currentUser || targetUserId === currentUser.id) return;
    const isBlocked = currentUser.blockedUserIds.includes(targetUserId);
    const nextBlocked = isBlocked
      ? currentUser.blockedUserIds.filter((id) => id !== targetUserId)
      : [...currentUser.blockedUserIds, targetUserId];
    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, blockedUserIds: nextBlocked } : u)),
        },
        {
          actorId: currentUser.id,
          action: isBlocked ? 'USER_UNBLOCKED' : 'USER_BLOCKED',
          entityType: 'User',
          entityId: targetUserId,
          summary: `${isBlocked ? 'Unblocked' : 'Blocked'} user ${targetUserId}.`,
        }
      )
    );
    pushToast('info', isBlocked ? 'User unblocked' : 'User blocked from collaboration discovery');
  };

  const exportUserDataJson = () => {
    if (!currentUser) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      platform: 'INNOVA8 MVP Pilot (v1.1)',
      dataProtectionNotice: 'Exported pursuant to user data portability rights (Kenya Data Protection Act, 2019 / AUTH-03).',
      profile: currentUser,
      ownedIdeas: db.ideas.filter((i) => i.ownerId === currentUser.id),
      projects: db.projects.filter((p) => p.ownerId === currentUser.id || p.members.some((m) => m.userId === currentUser.id)),
      assignedTasks: db.tasks.filter((t) => t.assigneeId === currentUser.id),
      savedOpportunities: db.savedOpportunities.filter((s) => s.userId === currentUser.id),
      notifications: db.notifications.filter((n) => n.userId === currentUser.id),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `innova8-data-export-${currentUser.id}.json`;
    a.click();
    URL.revokeObjectURL(url);

    setDb((prev) =>
      appendAuditAndAnalytics(
        prev,
        {
          actorId: currentUser.id,
          action: 'USER_DATA_EXPORTED',
          entityType: 'User',
          entityId: currentUser.id,
          summary: 'Generated authorized JSON personal & workspace data export.',
        },
        { eventName: 'data_exported' }
      )
    );
    pushToast('success', 'Personal data archive downloaded', `Saved innova8-data-export-${currentUser.id}.json`);
  };

  const deleteCurrentAccount = () => {
    if (!currentUser) return;
    const deletedId = currentUser.id;
    const deletedName = currentUser.displayName;
    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          users: prev.users.filter((u) => u.id !== deletedId),
          currentUserId: null,
          ideas: prev.ideas.filter((i) => i.ownerId !== deletedId),
          savedOpportunities: prev.savedOpportunities.filter((s) => s.userId !== deletedId),
          notifications: prev.notifications.filter((n) => n.userId !== deletedId),
        },
        {
          actorId: deletedId,
          action: 'ACCOUNT_DELETION_COMPLETED',
          entityType: 'User',
          entityId: deletedId,
          summary: `Account ${deletedName} (${deletedId}) and private records purged upon explicit deletion request.`,
        }
      )
    );
    setActiveNav('ideas');
    pushToast('info', 'Account deleted', 'Your profile and private records have been removed; you are now browsing as Guest.');
  };

  const resetPilotDemoState = () => {
    localStorage.removeItem(STORAGE_KEY);
    setDb(getInitialDatabase());
    setSelectedProjectId('proj-baridi');
    setActiveNav('home');
    setShowLanding(false);
    pushToast('success', 'Pilot dataset restored', 'All seed accounts, ideas, projects, and opportunities have been reset.');
  };

  // Ideas
  const saveIdea: PlatformContextValue['saveIdea'] = (draft) => {
    const user = requireVerifiedUser('create or edit an idea');
    if (!user) return null;

    const now = new Date().toISOString();
    if (draft.id) {
      const existing = db.ideas.find((i) => i.id === draft.id);
      if (!existing || existing.ownerId !== user.id) {
        pushToast('error', 'Unauthorized', 'Only the idea owner can edit this canvas.');
        return null;
      }
      const updated: Idea = {
        ...existing,
        ...draft,
        id: existing.id,
        ownerId: existing.ownerId,
        createdAt: existing.createdAt,
        updatedAt: now,
      };
      setDb((prev) =>
        appendAuditAndAnalytics(
          {
            ...prev,
            ideas: prev.ideas.map((i) => (i.id === updated.id ? updated : i)),
          },
          {
            actorId: user.id,
            action: 'IDEA_UPDATED',
            entityType: 'Idea',
            entityId: updated.id,
            summary: `Updated idea "${updated.title}" (visibility: ${updated.visibility}).`,
          }
        )
      );
      pushToast('success', 'Idea canvas updated', `Visibility: ${updated.visibility.toUpperCase()}`);
      return updated;
    }

    const created: Idea = {
      ...draft,
      id: `idea-${Date.now()}`,
      ownerId: user.id,
      createdAt: now,
      updatedAt: now,
    };

    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          ideas: [created, ...prev.ideas],
        },
        {
          actorId: user.id,
          action: 'IDEA_CREATED',
          entityType: 'Idea',
          entityId: created.id,
          summary: `Created idea "${created.title}" (${created.visibility}).`,
        },
        { eventName: 'idea_created', metadata: created.category }
      )
    );
    pushToast('success', 'Idea saved to Hub', created.visibility === 'private' ? 'Saved privately — visible only to you.' : 'Canvas published.');
    return created;
  };

  const archiveIdea = (ideaId: string) => {
    const user = requireVerifiedUser('archive an idea');
    if (!user) return;
    const idea = db.ideas.find((i) => i.id === ideaId);
    if (!idea || idea.ownerId !== user.id) return;
    setDb((prev) => ({
      ...prev,
      ideas: prev.ideas.map((i) => (i.id === ideaId ? { ...i, status: 'Archived', updatedAt: new Date().toISOString() } : i)),
    }));
    pushToast('info', 'Idea archived');
  };

  const deleteIdea = (ideaId: string) => {
    const user = requireVerifiedUser('delete an idea');
    if (!user) return;
    const idea = db.ideas.find((i) => i.id === ideaId);
    if (!idea || idea.ownerId !== user.id) return;
    setDb((prev) => ({
      ...prev,
      ideas: prev.ideas.filter((i) => i.id !== ideaId),
    }));
    if (selectedIdeaId === ideaId) setSelectedIdeaId(null);
    pushToast('info', 'Idea deleted');
  };

  // PROJ-06 (P0): Idea-to-Project Conversion preserving full context!
  const convertIdeaToProject: PlatformContextValue['convertIdeaToProject'] = (ideaId, overrides) => {
    const user = requireVerifiedUser('convert an idea into a project');
    if (!user) return null;
    const idea = db.ideas.find((i) => i.id === ideaId);
    if (!idea || idea.ownerId !== user.id) {
      pushToast('error', 'Permission denied', 'Only the idea owner can convert this idea into a project.');
      return null;
    }
    if (idea.linkedProjectId) {
      const existingProj = db.projects.find((p) => p.id === idea.linkedProjectId);
      if (existingProj) {
        setSelectedProjectId(existingProj.id);
        setActiveNav('projects');
        pushToast('info', 'Opened linked project', 'This idea is already linked to an active project workspace.');
        return existingProj;
      }
    }

    const now = new Date().toISOString();
    const projectId = `proj-${Date.now()}`;
    const copiedActions: NextActionItem[] =
      idea.nextThreeActions.length > 0
        ? idea.nextThreeActions.map((a, idx) => ({ ...a, id: `pna-${Date.now()}-${idx}`, assigneeId: user.id }))
        : [
            { id: `pna-${Date.now()}-1`, text: 'Validate core problem hypothesis with 8 target users', completed: false, assigneeId: user.id },
            { id: `pna-${Date.now()}-2`, text: 'Log top 3 risky assumptions in the Innovation Lab register', completed: false, assigneeId: user.id },
            { id: `pna-${Date.now()}-3`, text: 'Define first 14-day project milestone', completed: false, assigneeId: user.id },
          ];

    const newProject: Project = {
      id: projectId,
      ownerId: user.id,
      sourceIdeaId: idea.id,
      name: overrides?.name?.trim() || idea.title,
      description: idea.summary,
      objectives: `Validate and execute "${idea.proposedSolution.slice(0, 160)}" for ${idea.targetUsers.slice(0, 120)}.`,
      category: idea.category,
      tags: idea.tags,
      visibility: overrides?.visibility || idea.visibility,
      status: 'Active',
      labStage: 'frame',
      seekingCollaborators: idea.skillsNeeded.length > 0,
      openRoles: idea.skillsNeeded.map((s) => `${s} Contributor`).slice(0, 3),
      skillsNeeded: idea.skillsNeeded,
      members: [{ userId: user.id, role: 'Owner', joinedAt: now }],
      nextThreeActions: copiedActions,
      labData: createEmptyLabData({
        frame: {
          completedCriteria: true,
          updatedAt: now,
          fields: {
            problemStatement: idea.problemContext,
            contextAndWhyNow: idea.existingAlternatives || 'Transferred from Idea Canvas framing.',
            targetUsers: idea.targetUsers,
            proposedSolution: idea.proposedSolution,
            successSignals: idea.validationExperiment || 'Initial validation test to be scheduled.',
          },
        },
        research: {
          completedCriteria: !!idea.evidenceSources,
          updatedAt: now,
          fields: {
            researchNotes: idea.evidenceSources,
            sourcesAndLinks: idea.evidenceSources,
            existingAlternatives: idea.existingAlternatives,
            keyInsights: idea.constraintsRisks,
          },
        },
      }),
      stageHistory: [],
      files: idea.attachments.map((att, idx) => ({
        id: `fl-${Date.now()}-${idx}`,
        title: att.label,
        type: 'Document',
        url: att.url,
        addedBy: user.id,
        addedAt: now,
      })),
      showcase: {
        published: false,
        ownerConsentConfirmed: false,
        coverImage: '/showcase/baridi-coldchain.jpg',
        tagline: idea.summary,
        problemSummary: idea.problemContext,
        solutionSummary: idea.proposedSolution,
        projectStory: '',
        outcomes: '',
        lessonsLearned: '',
        relatedOpportunityIds: [],
      },
      createdAt: now,
      updatedAt: now,
    };

    const seededAssumptions: AssumptionItem[] = idea.keyAssumptions.trim()
      ? [
          {
            id: `as-${Date.now()}`,
            projectId,
            assumption: idea.keyAssumptions.trim(),
            risk: 'High',
            evidence: idea.evidenceSources || 'Carried over from Idea Canvas — awaiting structured test.',
            experiment: idea.validationExperiment || 'Customer discovery & concierge test',
            result: 'Untested',
            decision: 'Investigate',
            ownerId: user.id,
            updatedAt: now,
          },
        ]
      : [];

    const starterTask: ProjectTask = {
      id: `task-${Date.now()}`,
      projectId,
      title: copiedActions[0]?.text || 'Complete Frame & Validate checklist in Innovation Lab',
      description: 'Auto-created during Idea-to-Project conversion so execution begins immediately.',
      status: 'To Do',
      priority: 'High',
      assigneeId: user.id,
      dueDate: '2026-12-10',
      comments: [],
      createdAt: now,
    };

    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          ideas: prev.ideas.map((i) =>
            i.id === idea.id ? { ...i, status: 'Converted', linkedProjectId: projectId, updatedAt: now } : i
          ),
          projects: [newProject, ...prev.projects],
          assumptions: [...seededAssumptions, ...prev.assumptions],
          tasks: [starterTask, ...prev.tasks],
        },
        {
          actorId: user.id,
          action: 'PROJECT_CONVERTED_FROM_IDEA',
          entityType: 'Project',
          entityId: projectId,
          summary: `Converted idea "${idea.title}" (${idea.id}) into project "${newProject.name}" preserving canvas, frame data & assumptions.`,
        },
        { eventName: 'project_created', metadata: 'from_idea' }
      )
    );

    setSelectedProjectId(projectId);
    setActiveNav('projects');
    pushToast('success', 'Idea converted to Project Workspace!', 'Canvas context, Frame stage, and assumptions were linked automatically.');
    return newProject;
  };

  const createProject: PlatformContextValue['createProject'] = (input) => {
    const user = requireVerifiedUser('create a project');
    if (!user) return null;
    const now = new Date().toISOString();
    const proj: Project = {
      id: `proj-${Date.now()}`,
      ownerId: user.id,
      name: input.name.trim(),
      description: input.description.trim(),
      objectives: input.objectives.trim(),
      category: input.category,
      tags: [input.category.split(' ')[0]],
      visibility: input.visibility,
      status: input.status,
      labStage: 'frame',
      seekingCollaborators: input.seekingCollaborators,
      openRoles: input.openRoles,
      skillsNeeded: input.skillsNeeded,
      members: [{ userId: user.id, role: 'Owner', joinedAt: now }],
      nextThreeActions: [
        { id: `pna-${Date.now()}-1`, text: 'Complete Stage 1 (Frame) problem & target user definition', completed: false, assigneeId: user.id },
        { id: `pna-${Date.now()}-2`, text: 'Add top 2 risky assumptions to the Assumptions Register', completed: false, assigneeId: user.id },
        { id: `pna-${Date.now()}-3`, text: 'Create first milestone and assign initial tasks', completed: false, assigneeId: user.id },
      ],
      labData: createEmptyLabData(),
      stageHistory: [],
      files: [],
      showcase: {
        published: false,
        ownerConsentConfirmed: false,
        coverImage: '/showcase/twiga-grid.jpg',
        tagline: input.description.trim(),
        problemSummary: '',
        solutionSummary: '',
        projectStory: '',
        outcomes: '',
        lessonsLearned: '',
        relatedOpportunityIds: [],
      },
      createdAt: now,
      updatedAt: now,
    };

    setDb((prev) =>
      appendAuditAndAnalytics(
        { ...prev, projects: [proj, ...prev.projects] },
        {
          actorId: user.id,
          action: 'PROJECT_CREATED',
          entityType: 'Project',
          entityId: proj.id,
          summary: `Created standalone project "${proj.name}" (${proj.visibility}).`,
        },
        { eventName: 'project_created', metadata: 'standalone' }
      )
    );
    setSelectedProjectId(proj.id);
    setActiveNav('projects');
    pushToast('success', 'Project workspace created');
    return proj;
  };

  const updateProjectMeta: PlatformContextValue['updateProjectMeta'] = (projectId, patch) => {
    const proj = db.projects.find((p) => p.id === projectId);
    if (!proj || !canEditProject(proj)) {
      pushToast('error', 'Unauthorized', 'You do not have permission to edit this project.');
      return;
    }
    setDb((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
      ),
    }));
    pushToast('success', 'Project workspace updated');
  };

  const updateProjectShowcase = (projectId: string, showcase: ShowcaseConfig) => {
    const proj = db.projects.find((p) => p.id === projectId);
    if (!proj || !isProjectOwner(proj) || !currentUser) {
      pushToast('error', 'Owner permission required', 'Only the project owner can publish or change Showcase visibility.');
      return;
    }
    if (showcase.published && (!showcase.ownerConsentConfirmed || proj.visibility !== 'public')) {
      pushToast('error', 'Public visibility & explicit consent required', 'Set project visibility to Public and confirm owner consent before publishing to Showcase.');
      return;
    }
    const now = new Date().toISOString();
    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  showcase: {
                    ...showcase,
                    publishedAt: showcase.published ? showcase.publishedAt || now : undefined,
                  },
                  updatedAt: now,
                }
              : p
          ),
        },
        {
          actorId: currentUser.id,
          action: showcase.published ? 'SHOWCASE_PUBLISHED_WITH_CONSENT' : 'SHOWCASE_UNPUBLISHED',
          entityType: 'Project',
          entityId: projectId,
          summary: `${showcase.published ? 'Published' : 'Unpublished'} "${proj.name}" in public Showcase.`,
        }
      )
    );
    pushToast('success', showcase.published ? 'Published to Public Showcase!' : 'Removed from Public Showcase');
  };

  const addProjectFile: PlatformContextValue['addProjectFile'] = (projectId, file) => {
    const proj = db.projects.find((p) => p.id === projectId);
    if (!proj || !canEditProject(proj) || !currentUser) return;
    const newFile: ProjectFileLink = {
      ...file,
      id: `fl-${Date.now()}`,
      addedBy: currentUser.id,
      addedAt: new Date().toISOString(),
    };
    setDb((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, files: [newFile, ...p.files], updatedAt: new Date().toISOString() } : p
      ),
    }));
    pushToast('success', 'Artifact / link attached to project');
  };

  const saveLabStageFields: PlatformContextValue['saveLabStageFields'] = (projectId, stage, fields, completedCriteria) => {
    const proj = db.projects.find((p) => p.id === projectId);
    if (!proj || !canEditProject(proj)) {
      pushToast('error', 'Unauthorized', 'Join as an authorized team member to edit Innovation Lab records.');
      return;
    }
    const now = new Date().toISOString();
    setDb((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              labData: {
                ...p.labData,
                [stage]: { fields, completedCriteria, updatedAt: now },
              },
              updatedAt: now,
            }
          : p
      ),
    }));
    pushToast('success', `Saved Stage: ${stage.toUpperCase()}`);
  };

  const transitionLabStage: PlatformContextValue['transitionLabStage'] = (projectId, toStage, note) => {
    const proj = db.projects.find((p) => p.id === projectId);
    if (!proj || !canEditProject(proj) || !currentUser) return;
    const now = new Date().toISOString();
    const record = {
      id: `sh-${Date.now()}`,
      fromStage: proj.labStage,
      toStage,
      actorId: currentUser.id,
      note: note.trim() || `Moved active Innovation Lab focus to ${toStage}.`,
      timestamp: now,
    };
    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === projectId
              ? { ...p, labStage: toStage, stageHistory: [record, ...p.stageHistory], updatedAt: now }
              : p
          ),
        },
        {
          actorId: currentUser.id,
          action: 'LAB_STAGE_TRANSITION',
          entityType: 'Project',
          entityId: projectId,
          summary: `Moved "${proj.name}" Innovation Lab stage ${proj.labStage} -> ${toStage} (Project status remains ${proj.status}).`,
        },
        { eventName: 'stage_changed', metadata: `${proj.labStage}->${toStage}` }
      )
    );
    pushToast('success', `Innovation Lab moved to ${toStage.toUpperCase()}`, `Project status remains "${proj.status}".`);
  };

  // Tasks & Milestones
  const saveTask: PlatformContextValue['saveTask'] = (task) => {
    const proj = db.projects.find((p) => p.id === task.projectId);
    if (!proj || !canEditProject(proj) || !currentUser) {
      pushToast('error', 'Unauthorized', 'Project membership required to manage tasks.');
      return;
    }
    const now = new Date().toISOString();
    if (task.id) {
      setDb((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === task.id ? { ...t, ...task, id: t.id } : t)),
      }));
      pushToast('success', 'Task updated');
      return;
    }
    const created: ProjectTask = {
      ...task,
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      comments: [],
      createdAt: now,
    };
    const notifList: NotificationItem[] = [];
    if (created.assigneeId && created.assigneeId !== currentUser.id) {
      notifList.push({
        id: `notif-${Date.now()}`,
        userId: created.assigneeId,
        category: 'task',
        title: `New Task Assigned in ${proj.name}`,
        body: `${currentUser.displayName} assigned you: "${created.title}"`,
        linkNav: 'projects',
        linkTargetId: proj.id,
        read: false,
        deliveredAt: now,
      });
    }
    setDb((prev) => ({
      ...prev,
      tasks: [created, ...prev.tasks],
      notifications: [...notifList, ...prev.notifications],
    }));
    pushToast('success', 'Task added to workspace');
  };

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    const task = db.tasks.find((t) => t.id === taskId);
    if (!task) return;
    const proj = db.projects.find((p) => p.id === task.projectId);
    if (!proj || !canEditProject(proj)) {
      pushToast('error', 'Unauthorized', 'Only authorized project members can update task status.');
      return;
    }
    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
        },
        undefined,
        status === 'Completed' ? { eventName: 'task_completed' } : undefined
      )
    );
    pushToast('success', `Task marked ${status}`);
  };

  const addTaskComment = (taskId: string, text: string) => {
    if (!text.trim()) return;
    const task = db.tasks.find((t) => t.id === taskId);
    if (!task || !currentUser) return;
    const proj = db.projects.find((p) => p.id === task.projectId);
    if (!proj || !canEditProject(proj)) return;
    const comment = {
      id: `tc-${Date.now()}`,
      authorId: currentUser.id,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };
    setDb((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, comments: [...t.comments, comment] } : t)),
    }));
  };

  const deleteTask = (taskId: string) => {
    const task = db.tasks.find((t) => t.id === taskId);
    if (!task) return;
    const proj = db.projects.find((p) => p.id === task.projectId);
    if (!proj || !canEditProject(proj)) return;
    setDb((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== taskId) }));
    pushToast('info', 'Task removed');
  };

  const saveMilestone: PlatformContextValue['saveMilestone'] = (ms) => {
    const proj = db.projects.find((p) => p.id === ms.projectId);
    if (!proj || !canEditProject(proj)) return;
    if (ms.id) {
      setDb((prev) => ({
        ...prev,
        milestones: prev.milestones.map((m) => (m.id === ms.id ? { ...m, ...ms, id: m.id } : m)),
      }));
      pushToast('success', 'Milestone updated');
      return;
    }
    const created: ProjectMilestone = { ...ms, id: `ms-${Date.now()}-${Math.random().toString(36).slice(2, 5)}` };
    setDb((prev) => ({ ...prev, milestones: [...prev.milestones, created] }));
    pushToast('success', 'Milestone created');
  };

  const toggleMilestoneComplete = (milestoneId: string, evidenceNote?: string, evidenceUrl?: string) => {
    const ms = db.milestones.find((m) => m.id === milestoneId);
    if (!ms) return;
    const proj = db.projects.find((p) => p.id === ms.projectId);
    if (!proj || !canEditProject(proj)) return;
    const nextCompleted = !ms.completed;
    setDb((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) =>
        m.id === milestoneId
          ? {
              ...m,
              completed: nextCompleted,
              evidenceNote: evidenceNote !== undefined ? evidenceNote : m.evidenceNote,
              evidenceUrl: evidenceUrl !== undefined ? evidenceUrl : m.evidenceUrl,
            }
          : m
      ),
    }));
    pushToast('success', nextCompleted ? 'Milestone marked completed!' : 'Milestone reopened');
  };

  const deleteMilestone = (milestoneId: string) => {
    const ms = db.milestones.find((m) => m.id === milestoneId);
    if (!ms) return;
    const proj = db.projects.find((p) => p.id === ms.projectId);
    if (!proj || !canEditProject(proj)) return;
    setDb((prev) => ({ ...prev, milestones: prev.milestones.filter((m) => m.id !== milestoneId) }));
    pushToast('info', 'Milestone removed');
  };

  const saveAssumption: PlatformContextValue['saveAssumption'] = (item) => {
    const proj = db.projects.find((p) => p.id === item.projectId);
    if (!proj || !canEditProject(proj)) return;
    if (item.result === 'Supported' && !item.evidence.trim()) {
      pushToast('error', 'Evidence required', 'Do not mark an assumption Supported without documenting actual test evidence.');
      return;
    }
    const now = new Date().toISOString();
    if (item.id) {
      setDb((prev) => ({
        ...prev,
        assumptions: prev.assumptions.map((a) => (a.id === item.id ? { ...item, id: a.id, updatedAt: now } : a)),
      }));
      pushToast('success', 'Assumption record updated');
      return;
    }
    const created: AssumptionItem = { ...item, id: `as-${Date.now()}`, updatedAt: now };
    setDb((prev) => ({ ...prev, assumptions: [created, ...prev.assumptions] }));
    pushToast('success', 'Added to Assumptions Register');
  };

  const deleteAssumption = (id: string) => {
    const item = db.assumptions.find((a) => a.id === id);
    if (!item) return;
    const proj = db.projects.find((p) => p.id === item.projectId);
    if (!proj || !canEditProject(proj)) return;
    setDb((prev) => ({ ...prev, assumptions: prev.assumptions.filter((a) => a.id !== id) }));
    pushToast('info', 'Assumption removed');
  };

  // Collaboration & Ownership Transfer
  const sendInviteOrJoinRequest: PlatformContextValue['sendInviteOrJoinRequest'] = (input) => {
    const user = requireVerifiedUser('send collaboration invitations or join requests');
    if (!user) return;
    const proj = db.projects.find((p) => p.id === input.projectId);
    if (!proj) return;
    if (input.type === 'invitation' && !isProjectOwner(proj)) {
      pushToast('error', 'Owner permission required', 'Only the project owner can invite collaborators.');
      return;
    }
    const existingPending = db.invites.find(
      (inv) =>
        inv.projectId === input.projectId &&
        inv.status === 'pending' &&
        ((inv.fromUserId === user.id && inv.toUserId === input.toUserId) ||
          (inv.fromUserId === input.toUserId && inv.toUserId === user.id))
    );
    if (existingPending) {
      pushToast('info', 'Request already pending', 'There is already an active invitation or join request for this member.');
      return;
    }
    const now = new Date();
    const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const inv: CollaborationInvite = {
      id: `inv-${Date.now()}`,
      type: input.type,
      projectId: proj.id,
      fromUserId: user.id,
      toUserId: input.toUserId,
      proposedRole: input.proposedRole,
      message: input.message.trim() || 'Excited to collaborate on this project!',
      status: 'pending',
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    };
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: input.toUserId,
      category: 'invitation',
      title: input.type === 'invitation' ? `Project Invitation: ${proj.name}` : `Join Request on ${proj.name}`,
      body: `${user.displayName}: "${inv.message.slice(0, 100)}"`,
      linkNav: 'collaborate',
      linkTargetId: inv.id,
      read: false,
      deliveredAt: now.toISOString(),
    };
    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          invites: [inv, ...prev.invites],
          notifications: [notif, ...prev.notifications],
        },
        {
          actorId: user.id,
          action: input.type === 'invitation' ? 'COLLAB_INVITE_SENT' : 'JOIN_REQUEST_SENT',
          entityType: 'Project',
          entityId: proj.id,
          summary: `${input.type} sent from ${user.displayName} to ${input.toUserId} for role ${input.proposedRole} (pending acceptance — no protected access granted yet).`,
        },
        { eventName: 'invitation_sent' }
      )
    );
    pushToast('success', input.type === 'invitation' ? 'Invitation sent (expires in 7 days)' : 'Join request sent to owner');
  };

  const respondToInvite: PlatformContextValue['respondToInvite'] = (inviteId, decision) => {
    const user = requireVerifiedUser('manage collaboration invitations');
    if (!user) return;
    const inv = db.invites.find((i) => i.id === inviteId);
    if (!inv || inv.status !== 'pending') return;

    if (decision === 'revoked' && inv.fromUserId !== user.id) {
      pushToast('error', 'Unauthorized', 'Only the sender can revoke a pending invitation.');
      return;
    }
    if ((decision === 'accepted' || decision === 'declined') && inv.toUserId !== user.id) {
      pushToast('error', 'Unauthorized', 'Only the recipient can accept or decline this request.');
      return;
    }

    const proj = db.projects.find((p) => p.id === inv.projectId);
    if (!proj) return;
    const now = new Date().toISOString();
    const newMemberUserId = inv.type === 'invitation' ? inv.toUserId : inv.fromUserId;

    const updatedProjects =
      decision === 'accepted'
        ? db.projects.map((p) => {
            if (p.id !== proj.id) return p;
            if (p.members.some((m) => m.userId === newMemberUserId)) return p;
            return {
              ...p,
              members: [...p.members, { userId: newMemberUserId, role: inv.proposedRole, joinedAt: now }],
              updatedAt: now,
            };
          })
        : db.projects;

    const notifyBack: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: decision === 'revoked' ? inv.toUserId : inv.fromUserId,
      category: 'invitation',
      title: `Collaboration ${decision.toUpperCase()}: ${proj.name}`,
      body: `${user.displayName} ${decision} the ${inv.type.replace('_', ' ')} for ${proj.name}.`,
      linkNav: 'projects',
      linkTargetId: proj.id,
      read: false,
      deliveredAt: now,
    };

    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          invites: prev.invites.map((i) => (i.id === inviteId ? { ...i, status: decision } : i)),
          projects: updatedProjects,
          notifications: [notifyBack, ...prev.notifications],
        },
        {
          actorId: user.id,
          action: `COLLAB_${decision.toUpperCase()}`,
          entityType: 'Project',
          entityId: proj.id,
          summary: `${inv.type} ${inviteId} marked ${decision} on "${proj.name}".`,
        },
        decision === 'accepted' ? { eventName: 'invitation_accepted' } : undefined
      )
    );
    pushToast('success', `Request ${decision}`, decision === 'accepted' ? 'Team membership and workspace permissions are now active.' : undefined);
  };

  const removeProjectMember = (projectId: string, memberUserId: string) => {
    const proj = db.projects.find((p) => p.id === projectId);
    if (!proj || !isProjectOwner(proj) || !currentUser) return;
    if (memberUserId === proj.ownerId) {
      pushToast('error', 'Cannot remove owner', 'Transfer project ownership first before leaving.');
      return;
    }
    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === projectId
              ? { ...p, members: p.members.filter((m) => m.userId !== memberUserId), updatedAt: new Date().toISOString() }
              : p
          ),
        },
        {
          actorId: currentUser.id,
          action: 'MEMBER_ACCESS_REVOKED',
          entityType: 'Project',
          entityId: projectId,
          summary: `Revoked project membership & protected access for ${memberUserId} on "${proj.name}".`,
        }
      )
    );
    pushToast('info', 'Member removed & access revoked immediately');
  };

  const initiateOwnershipTransfer: PlatformContextValue['initiateOwnershipTransfer'] = (projectId, toUserId, reason) => {
    const proj = db.projects.find((p) => p.id === projectId);
    if (!proj || !isProjectOwner(proj) || !currentUser) return;
    if (!proj.members.some((m) => m.userId === toUserId)) {
      pushToast('error', 'Recipient must be an existing project member', 'Add the recipient to the project team before initiating ownership transfer.');
      return;
    }
    const now = new Date().toISOString();
    const req: OwnershipTransferRequest = {
      id: `otr-${Date.now()}`,
      projectId,
      fromOwnerId: currentUser.id,
      toUserId,
      reason: reason.trim() || 'Planned project leadership transition.',
      status: 'pending',
      initiatedAt: now,
    };
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: toUserId,
      category: 'security',
      title: `Ownership Transfer Requested: ${proj.name}`,
      body: `${currentUser.displayName} initiated transferring ownership of "${proj.name}" to you. Explicit acceptance required.`,
      linkNav: 'projects',
      linkTargetId: projectId,
      read: false,
      deliveredAt: now,
    };
    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          ownershipTransfers: [req, ...prev.ownershipTransfers.filter((o) => !(o.projectId === projectId && o.status === 'pending'))],
          notifications: [notif, ...prev.notifications],
        },
        {
          actorId: currentUser.id,
          action: 'OWNERSHIP_TRANSFER_INITIATED',
          entityType: 'Project',
          entityId: projectId,
          summary: `Initiated ownership transfer of "${proj.name}" to ${toUserId} (awaiting recipient consent).`,
        }
      )
    );
    pushToast('info', 'Ownership transfer initiated', 'Recipient must explicitly accept before ownership changes.');
  };

  const respondOwnershipTransfer = (transferId: string, accept: boolean) => {
    const req = db.ownershipTransfers.find((o) => o.id === transferId);
    if (!req || req.status !== 'pending' || !currentUser || req.toUserId !== currentUser.id) return;
    const proj = db.projects.find((p) => p.id === req.projectId);
    if (!proj) return;
    const now = new Date().toISOString();

    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          ownershipTransfers: prev.ownershipTransfers.map((o) =>
            o.id === transferId ? { ...o, status: accept ? 'accepted' : 'declined', resolvedAt: now } : o
          ),
          projects: accept
            ? prev.projects.map((p) =>
                p.id === proj.id
                  ? {
                      ...p,
                      ownerId: currentUser.id,
                      members: p.members.map((m) => {
                        if (m.userId === currentUser.id) return { ...m, role: 'Owner' };
                        if (m.userId === req.fromOwnerId) return { ...m, role: 'Lead Contributor' };
                        return m;
                      }),
                      updatedAt: now,
                    }
                  : p
              )
            : prev.projects,
        },
        {
          actorId: currentUser.id,
          action: accept ? 'OWNERSHIP_TRANSFER_ACCEPTED' : 'OWNERSHIP_TRANSFER_DECLINED',
          entityType: 'Project',
          entityId: proj.id,
          summary: `${currentUser.displayName} ${accept ? 'accepted' : 'declined'} ownership transfer of "${proj.name}".`,
        }
      )
    );
    pushToast('success', accept ? `You are now the Owner of ${proj.name}` : 'Ownership transfer declined');
  };

  // Opportunities & Reminders (OPP-03 & OPP-04 P0)
  const toggleSaveOpportunity = (opportunityId: string) => {
    const user = requireVerifiedUser('save opportunities and set deadline reminders');
    if (!user) return;
    const opp = db.opportunities.find((o) => o.id === opportunityId);
    if (!opp) return;
    const exists = db.savedOpportunities.find(
      (s) => s.userId === user.id && s.opportunityId === opportunityId
    );
    if (exists) {
      setDb((prev) => ({
        ...prev,
        savedOpportunities: prev.savedOpportunities.filter(
          (s) => !(s.userId === user.id && s.opportunityId === opportunityId)
        ),
      }));
      pushToast('info', 'Removed from Saved Opportunities');
      return;
    }
    const saved: SavedOpportunity = {
      userId: user.id,
      opportunityId,
      savedAt: new Date().toISOString(),
      reminderEnabled: opp.status !== 'Expired' && opp.status !== 'Archived',
      reminderLeadDays: [14, 7, 2],
      deliveredReminderKeys: [],
    };
    setDb((prev) =>
      appendAuditAndAnalytics(
        { ...prev, savedOpportunities: [saved, ...prev.savedOpportunities] },
        undefined,
        { eventName: 'opportunity_saved', metadata: opp.title }
      )
    );
    pushToast('success', 'Opportunity saved with deadline reminders (14d, 7d, 48h)');
  };

  const updateReminderPrefs = (opportunityId: string, reminderEnabled: boolean, leadDays: number[]) => {
    if (!currentUser) return;
    setDb((prev) => ({
      ...prev,
      savedOpportunities: prev.savedOpportunities.map((s) =>
        s.userId === currentUser.id && s.opportunityId === opportunityId
          ? { ...s, reminderEnabled, reminderLeadDays: leadDays }
          : s
      ),
    }));
    pushToast('success', 'Deadline reminder schedule updated');
  };

  const runDeadlineReminderSweep = (): number => {
    if (!currentUser) return 0;
    const todayMs = new Date(`${CURRENT_DATE_ISO}T00:00:00Z`).getTime();
    let sentCount = 0;
    const newNotifs: NotificationItem[] = [];
    const updatedSaved = db.savedOpportunities.map((saved) => {
      if (saved.userId !== currentUser.id || !saved.reminderEnabled) return saved;
      const opp = db.opportunities.find((o) => o.id === saved.opportunityId);
      if (!opp || opp.status === 'Expired' || opp.status === 'Archived') return saved;
      const deadlineMs = new Date(`${opp.deadline}T23:59:59Z`).getTime();
      const daysRemaining = Math.ceil((deadlineMs - todayMs) / (1000 * 60 * 60 * 24));
      if (daysRemaining < 0) return saved;

      // Find applicable window that hasn't been delivered yet (duplicate prevention!)
      const sortedLeads = [...saved.reminderLeadDays].sort((a, b) => a - b);
      const matchingWindow = sortedLeads.find((lead) => daysRemaining <= lead);
      const windowTag = matchingWindow ? `${matchingWindow}d` : `${daysRemaining}d-digest`;
      const dedupeKey = `${currentUser.id}:${opp.id}:${windowTag}`;

      if (saved.deliveredReminderKeys.includes(dedupeKey)) {
        return saved;
      }

      sentCount += 1;
      newNotifs.push({
        id: `notif-${Date.now()}-${sentCount}`,
        userId: currentUser.id,
        category: 'deadline_reminder',
        title: `Deadline Reminder (${daysRemaining}d left): ${opp.title}`,
        body: `Closes ${opp.deadline} (${opp.timezone}). Sponsor: ${opp.sponsor}.`,
        linkNav: 'opportunities',
        linkTargetId: opp.id,
        read: false,
        deliveredAt: new Date().toISOString(),
        dedupeKey,
      });

      return {
        ...saved,
        deliveredReminderKeys: [...saved.deliveredReminderKeys, dedupeKey],
      };
    });

    if (sentCount > 0) {
      setDb((prev) =>
        appendAuditAndAnalytics(
          {
            ...prev,
            savedOpportunities: updatedSaved,
            notifications: [...newNotifs, ...prev.notifications],
          },
          undefined,
          { eventName: 'deadline_reminder_sent', metadata: `${sentCount} reminders` }
        )
      );
      pushToast('success', `${sentCount} new deadline reminder(s) delivered`, 'Duplicate reminders for already-notified windows were skipped.');
    } else {
      pushToast('info', 'All active reminders already up to date', 'Duplicate prevention verified — no duplicate notifications sent.');
    }
    return sentCount;
  };

  const saveCuratedOpportunity: PlatformContextValue['saveCuratedOpportunity'] = (opp) => {
    if (!canCurate || !currentUser) {
      pushToast('error', 'Curator / Admin role required', 'Switch to Curator or Admin role to manage curated listings.');
      return;
    }
    if (opp.id) {
      const oppId = opp.id;
      setDb((prev) =>
        appendAuditAndAnalytics(
          {
            ...prev,
            opportunities: prev.opportunities.map((o) => (o.id === oppId ? { ...opp, id: oppId } : o)),
          },
          {
            actorId: currentUser.id,
            action: 'OPPORTUNITY_UPDATED',
            entityType: 'Opportunity',
            entityId: oppId,
            summary: `Updated curated listing "${opp.title}" (status: ${opp.status}, verified: ${opp.verificationDate}).`,
          }
        )
      );
      pushToast('success', 'Curated listing updated');
      return;
    }
    const created: Opportunity = { ...opp, id: `opp-${Date.now()}` };
    setDb((prev) =>
      appendAuditAndAnalytics(
        { ...prev, opportunities: [created, ...prev.opportunities] },
        {
          actorId: currentUser.id,
          action: 'OPPORTUNITY_CREATED',
          entityType: 'Opportunity',
          entityId: created.id,
          summary: `Published curated listing "${created.title}" (${created.status}).`,
        }
      )
    );
    pushToast('success', 'Curated opportunity published');
  };

  const setOpportunityStatus = (oppId: string, status: OpportunityStatus) => {
    if (!canCurate || !currentUser) return;
    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          opportunities: prev.opportunities.map((o) =>
            o.id === oppId ? { ...o, status, verificationDate: CURRENT_DATE_ISO } : o
          ),
        },
        {
          actorId: currentUser.id,
          action: 'OPPORTUNITY_STATUS_CHANGED',
          entityType: 'Opportunity',
          entityId: oppId,
          summary: `Changed listing ${oppId} status to ${status}.`,
        }
      )
    );
    pushToast('success', `Opportunity marked ${status}`);
  };

  // Comments, Reports, Moderation & Appeals
  const addComment = (targetType: 'idea' | 'project', targetId: string, content: string) => {
    const user = requireVerifiedUser('post feedback');
    if (!user || !content.trim()) return;
    const cm: CommentItem = {
      id: `cm-${Date.now()}`,
      targetType,
      targetId,
      authorId: user.id,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };
    setDb((prev) => ({ ...prev, comments: [...prev.comments, cm] }));
    pushToast('success', 'Feedback posted');
  };

  const submitReport: PlatformContextValue['submitReport'] = (input) => {
    const user = requireVerifiedUser('submit a moderation report');
    if (!user) return;
    const modCase: ModerationCase = {
      id: `mod-${Date.now()}`,
      reporterId: user.id,
      targetType: input.targetType,
      targetId: input.targetId,
      targetTitle: input.targetTitle,
      reason: input.reason,
      details: input.details.trim(),
      status: 'Open',
      createdAt: new Date().toISOString(),
    };
    setDb((prev) =>
      appendAuditAndAnalytics(
        { ...prev, moderationCases: [modCase, ...prev.moderationCases] },
        {
          actorId: user.id,
          action: 'MODERATION_REPORT_CREATED',
          entityType: input.targetType,
          entityId: input.targetId,
          summary: `Reported ${input.targetType} "${input.targetTitle}" (${input.reason}).`,
        },
        { eventName: 'moderation_case_created' }
      )
    );
    pushToast('success', 'Report logged with Trust & Moderation', 'Case added to moderator queue with audit trail.');
  };

  const resolveModerationCase: PlatformContextValue['resolveModerationCase'] = (caseId, actionTaken, decisionNote) => {
    if (!canModerate || !currentUser) {
      pushToast('error', 'Moderator permission required');
      return;
    }
    const targetCase = db.moderationCases.find((c) => c.id === caseId);
    if (!targetCase) return;
    const now = new Date().toISOString();

    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          moderationCases: prev.moderationCases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  status: actionTaken === 'None' ? 'Dismissed' : 'Action Taken',
                  actionTaken,
                  decisionNote,
                  moderatorId: currentUser.id,
                  resolvedAt: now,
                }
              : c
          ),
          ideas:
            actionTaken === 'Restrict Visibility' && targetCase.targetType === 'idea'
              ? prev.ideas.map((i) => (i.id === targetCase.targetId ? { ...i, visibility: 'private' } : i))
              : prev.ideas,
          projects:
            actionTaken === 'Restrict Visibility' && targetCase.targetType === 'project'
              ? prev.projects.map((p) =>
                  p.id === targetCase.targetId
                    ? { ...p, visibility: 'private', showcase: { ...p.showcase, published: false } }
                    : p
                )
              : prev.projects,
          opportunities:
            actionTaken === 'Mark Expired / Flag' && targetCase.targetType === 'opportunity'
              ? prev.opportunities.map((o) => (o.id === targetCase.targetId ? { ...o, status: 'Expired' } : o))
              : prev.opportunities,
          comments:
            actionTaken === 'Remove Comment' && targetCase.targetType === 'comment'
              ? prev.comments.map((cm) => (cm.id === targetCase.targetId ? { ...cm, restricted: true } : cm))
              : prev.comments,
        },
        {
          actorId: currentUser.id,
          action: 'MODERATION_DECISION_RECORDED',
          entityType: 'ModerationCase',
          entityId: caseId,
          summary: `Case ${caseId} resolved with "${actionTaken}": ${decisionNote}`,
        }
      )
    );
    pushToast('success', 'Moderation decision recorded & enforced');
  };

  const submitAppeal = (caseId: string, grounds: string) => {
    const user = requireVerifiedUser('submit an appeal');
    if (!user || !grounds.trim()) return;
    const appeal: AppealRecord = {
      id: `ap-${Date.now()}`,
      caseId,
      appellantId: user.id,
      grounds: grounds.trim(),
      status: 'Submitted',
      createdAt: new Date().toISOString(),
    };
    setDb((prev) =>
      appendAuditAndAnalytics(
        { ...prev, appeals: [appeal, ...prev.appeals] },
        {
          actorId: user.id,
          action: 'MODERATION_APPEAL_SUBMITTED',
          entityType: 'ModerationCase',
          entityId: caseId,
          summary: `Appeal submitted for case ${caseId}.`,
        },
        { eventName: 'appeal_submitted' }
      )
    );
    pushToast('success', 'Appeal submitted for review');
  };

  const resolveAppeal: PlatformContextValue['resolveAppeal'] = (appealId, status, reviewerNote) => {
    if (!canModerate || !currentUser) return;
    setDb((prev) =>
      appendAuditAndAnalytics(
        {
          ...prev,
          appeals: prev.appeals.map((a) =>
            a.id === appealId ? { ...a, status, reviewerNote, resolvedAt: new Date().toISOString() } : a
          ),
        },
        {
          actorId: currentUser.id,
          action: 'MODERATION_APPEAL_RESOLVED',
          entityType: 'Appeal',
          entityId: appealId,
          summary: `Appeal ${appealId} resolved as ${status}.`,
        }
      )
    );
    pushToast('success', `Appeal marked ${status}`);
  };

  // Notifications
  const markNotificationRead = (notifId: string) => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.userId === currentUser.id ? { ...n, read: true } : n)),
    }));
  };

  // Quota-enforced AI Service (20 requests/day free tier — 21st blocked gracefully!)
  const consumeAIQuota = (feature: AIUsageRecord['feature']): boolean => {
    const user = requireVerifiedUser('use AI assistance');
    if (!user) return false;
    const used = db.aiUsage.filter(
      (u) => u.userId === user.id && u.dateKey === CURRENT_DATE_ISO && u.status === 'success'
    ).length;

    if (used >= DAILY_FREE_AI_QUOTA) {
      const blockedEntry: AIUsageRecord = {
        id: `aiu-${Date.now()}`,
        userId: user.id,
        feature,
        dateKey: CURRENT_DATE_ISO,
        timestamp: new Date().toISOString(),
        status: 'quota_blocked',
        estimatedCostUsd: 0,
      };
      setDb((prev) => ({ ...prev, aiUsage: [blockedEntry, ...prev.aiUsage] }));
      pushToast(
        'error',
        `Daily AI Quota Reached (${DAILY_FREE_AI_QUOTA}/${DAILY_FREE_AI_QUOTA})`,
        'Free-tier daily limit reached. Manual canvas, lab, and task workflows remain 100% available.'
      );
      return false;
    }

    const okEntry: AIUsageRecord = {
      id: `aiu-${Date.now()}`,
      userId: user.id,
      feature,
      dateKey: CURRENT_DATE_ISO,
      timestamp: new Date().toISOString(),
      status: 'success',
      estimatedCostUsd: 0.005,
    };
    setDb((prev) =>
      appendAuditAndAnalytics(
        { ...prev, aiUsage: [okEntry, ...prev.aiUsage] },
        undefined,
        { eventName: 'ai_assistance_used', metadata: feature }
      )
    );
    return true;
  };

  const requestAIIdeaStructuring: PlatformContextValue['requestAIIdeaStructuring'] = (input) => {
    if (!consumeAIQuota('AI-01 Idea Structuring')) return null;
    return generateIdeaStructuringDraft(input);
  };

  const requestAIValidationHelp: PlatformContextValue['requestAIValidationHelp'] = (input) => {
    if (!consumeAIQuota('AI-02 Validation Assistance')) return null;
    return generateValidationAssistanceDraft(input);
  };

  const requestAIProjectPlan: PlatformContextValue['requestAIProjectPlan'] = (input) => {
    if (!consumeAIQuota('AI-03 Project Planner')) return null;
    return generateProjectPlanDraft(input);
  };

  const simulateExhaustAIQuotaForTesting = () => {
    if (!currentUser) return;
    const needed = Math.max(0, DAILY_FREE_AI_QUOTA - aiUsedToday);
    const filler: AIUsageRecord[] = Array.from({ length: needed }).map((_, i) => ({
      id: `aiu-sim-${Date.now()}-${i}`,
      userId: currentUser.id,
      feature: 'AI-01 Idea Structuring',
      dateKey: CURRENT_DATE_ISO,
      timestamp: new Date().toISOString(),
      status: 'success',
      estimatedCostUsd: 0.004,
    }));
    setDb((prev) => ({ ...prev, aiUsage: [...filler, ...prev.aiUsage] }));
    pushToast('info', 'Simulated 20/20 AI requests used', 'Try triggering AI now to verify the 21st request is gracefully blocked.');
  };

  const resetTodayAIQuotaForTesting = () => {
    if (!currentUser) return;
    setDb((prev) => ({
      ...prev,
      aiUsage: prev.aiUsage.filter((u) => !(u.userId === currentUser.id && u.dateKey === CURRENT_DATE_ISO)),
    }));
    pushToast('success', 'Daily AI quota reset to 0/20');
  };

  const value: PlatformContextValue = {
    db,
    currentUser,
    currentRole,
    activeNav,
    setActiveNav,
    showLanding,
    setShowLanding,
    selectedProjectId,
    setSelectedProjectId,
    selectedIdeaId,
    setSelectedIdeaId,
    authModalOpen,
    setAuthModalOpen,
    toasts,
    pushToast,
    dismissToast,
    canViewIdea,
    canEditIdea,
    canViewProject,
    canEditProject,
    isProjectOwner,
    canModerate,
    canCurate,
    isAdmin,
    visibleIdeas,
    visibleProjects,
    myNotifications,
    unreadNotificationCount,
    aiUsedToday,
    aiRemainingToday,
    switchAccount,
    registerAccount,
    verifyCurrentEmail,
    updateProfile,
    toggleBlockUser,
    exportUserDataJson,
    deleteCurrentAccount,
    resetPilotDemoState,
    saveIdea,
    archiveIdea,
    deleteIdea,
    convertIdeaToProject,
    createProject,
    updateProjectMeta,
    updateProjectShowcase,
    addProjectFile,
    saveLabStageFields,
    transitionLabStage,
    saveTask,
    updateTaskStatus,
    addTaskComment,
    deleteTask,
    saveMilestone,
    toggleMilestoneComplete,
    deleteMilestone,
    saveAssumption,
    deleteAssumption,
    sendInviteOrJoinRequest,
    respondToInvite,
    removeProjectMember,
    initiateOwnershipTransfer,
    respondOwnershipTransfer,
    toggleSaveOpportunity,
    updateReminderPrefs,
    runDeadlineReminderSweep,
    saveCuratedOpportunity,
    setOpportunityStatus,
    addComment,
    submitReport,
    resolveModerationCase,
    submitAppeal,
    resolveAppeal,
    markNotificationRead,
    markAllNotificationsRead,
    requestAIIdeaStructuring,
    requestAIValidationHelp,
    requestAIProjectPlan,
    simulateExhaustAIQuotaForTesting,
    resetTodayAIQuotaForTesting,
  };

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
};

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
