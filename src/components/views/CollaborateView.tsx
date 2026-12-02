import React, { useMemo, useState } from 'react';
import {
  Ban,
  Check,
  Clock,
  MapPin,
  Search,
  Send,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { CollaborationInvite, IDEA_CATEGORIES, SKILL_CATALOG } from '../../types/innova8';

export const CollaborateView: React.FC = () => {
  const {
    db,
    currentUser,
    visibleProjects,
    setSelectedProjectId,
    setActiveNav,
    sendInviteOrJoinRequest,
    respondToInvite,
    toggleBlockUser,
  } = usePlatform();

  const [tab, setTab] = useState<'projects' | 'people' | 'requests'>('projects');
  const [skillFilter, setSkillFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  // Join / Invite Modal
  const [modalMode, setModalMode] = useState<'join' | 'invite' | null>(null);
  const [targetProjectId, setTargetProjectId] = useState<string>('');
  const [targetUserId, setTargetUserId] = useState<string>('');
  const [proposedRole, setProposedRole] = useState<CollaborationInvite['proposedRole']>('Collaborator');
  const [pitchMessage, setPitchMessage] = useState('');

  const myOwnedProjects = useMemo(
    () => (currentUser ? db.projects.filter((p) => p.ownerId === currentUser.id && p.status !== 'Archived') : []),
    [db.projects, currentUser]
  );

  const openProjectsSeeking = useMemo(() => {
    return visibleProjects.filter((p) => {
      if (!p.seekingCollaborators || p.status === 'Archived') return false;
      if (currentUser?.blockedUserIds.includes(p.ownerId)) return false;
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (skillFilter !== 'ALL' && !p.skillsNeeded.includes(skillFilter)) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.openRoles.some((r) => r.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [visibleProjects, currentUser, categoryFilter, skillFilter, search]);

  const discoverablePeople = useMemo(() => {
    return db.users.filter((u) => {
      if (u.profileVisibility === 'private') return false;
      if (u.profileVisibility === 'authenticated_only' && !currentUser) return false;
      if (currentUser?.blockedUserIds.includes(u.id)) return false;
      if (skillFilter !== 'ALL' && !u.skills.includes(skillFilter)) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          u.displayName.toLowerCase().includes(q) ||
          u.headline.toLowerCase().includes(q) ||
          u.bio.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [db.users, currentUser, skillFilter, search]);

  const myInvitesAndRequests = useMemo(() => {
    if (!currentUser) return [];
    return db.invites.filter(
      (i) => i.fromUserId === currentUser.id || i.toUserId === currentUser.id
    );
  }, [db.invites, currentUser]);

  const pendingCount = myInvitesAndRequests.filter(
    (i) => i.status === 'pending' && i.toUserId === currentUser?.id
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A0A2E]">
          Collaborate — People &amp; Project Discovery
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Connect around real project skill needs with consent-based invitations. Pending invitations never grant access to protected workspaces until accepted.
        </p>
      </div>

      {/* Tabs & Filters */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setTab('projects')}
              className={`rounded-lg px-3.5 py-2 transition cursor-pointer ${
                tab === 'projects' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
              }`}
            >
              Projects Seeking Skills ({openProjectsSeeking.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('people')}
              className={`rounded-lg px-3.5 py-2 transition cursor-pointer ${
                tab === 'people' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
              }`}
            >
              Discover Innovators ({discoverablePeople.length})
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={() => setTab('requests')}
                className={`rounded-lg px-3.5 py-2 transition cursor-pointer ${
                  tab === 'requests' ? 'bg-white text-[#0A0A2E] shadow-xs' : 'text-slate-600'
                }`}
              >
                Invitations &amp; Requests {pendingCount > 0 ? `(${pendingCount} action)` : ''}
              </button>
            )}
          </div>

          {tab !== 'requests' && (
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search roles, bio, project..."
                  className="rounded-xl border border-slate-200 pl-8 pr-3 py-1.5 text-xs focus:border-[#7B2FFF] focus:outline-none"
                />
              </div>
              <select
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                aria-label="Filter by skill"
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs bg-white"
              >
                <option value="ALL">All Skills</option>
                {SKILL_CATALOG.map((sk) => (
                  <option key={sk} value={sk}>
                    {sk}
                  </option>
                ))}
              </select>
              {tab === 'projects' && (
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="Filter by category"
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs bg-white"
                >
                  <option value="ALL">All Sectors</option>
                  {IDEA_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}
        </div>
      </div>

      {/* TAB 1: Projects Seeking Collaborators */}
      {tab === 'projects' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {openProjectsSeeking.map((proj) => {
            const owner = db.users.find((u) => u.id === proj.ownerId);
            const alreadyMember = !!currentUser && proj.members.some((m) => m.userId === currentUser.id);
            const matchingSkills = currentUser
              ? proj.skillsNeeded.filter((s) => currentUser.skills.includes(s))
              : [];

            return (
              <div
                key={proj.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-6 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#7B2FFF]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5B1FCC]">
                      {proj.category}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      Lab Stage: <strong className="text-[#0A0A2E]">{proj.labStage.toUpperCase()}</strong>
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold text-[#0A0A2E]">{proj.name}</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{proj.description}</p>

                  {proj.openRoles.length > 0 && (
                    <div className="mt-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Open Roles
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {proj.openRoles.map((r) => (
                          <span
                            key={r}
                            className="rounded-lg bg-indigo-50 border border-indigo-100 px-2.5 py-1 text-[11px] font-semibold text-indigo-900"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Skills Required
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {proj.skillsNeeded.map((sk) => {
                        const matched = matchingSkills.includes(sk);
                        return (
                          <span
                            key={sk}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                              matched
                                ? 'bg-emerald-100 text-emerald-800 font-semibold'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {sk} {matched ? '✓' : ''}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-500">
                    Lead: <strong className="text-[#0A0A2E]">{owner?.displayName}</strong>
                    {matchingSkills.length > 0 && (
                      <div className="text-[11px] text-emerald-700 font-semibold">
                        {matchingSkills.length} matching skill tag{matchingSkills.length > 1 ? 's' : ''} with your profile
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProjectId(proj.id);
                        setActiveNav('projects');
                      }}
                      className="rounded-full border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#0A0A2E] hover:border-[#7B2FFF] cursor-pointer"
                    >
                      View
                    </button>
                    {!alreadyMember && (
                      <button
                        type="button"
                        onClick={() => {
                          setTargetProjectId(proj.id);
                          setTargetUserId(proj.ownerId);
                          setProposedRole('Collaborator');
                          setPitchMessage('');
                          setModalMode('join');
                        }}
                        className="innova8-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Request to Join
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: Discover Innovator Profiles */}
      {tab === 'people' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {discoverablePeople.map((person) => {
            const isMe = currentUser?.id === person.id;
            const visibleUserProjects = db.projects.filter(
              (p) => p.visibility === 'public' && p.members.some((m) => m.userId === person.id)
            );
            return (
              <div
                key={person.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="innova8-gradient flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-white shrink-0">
                        {person.avatarInitials}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-display text-base font-bold text-[#0A0A2E]">
                            {person.displayName}
                          </h3>
                          {person.emailVerified && (
                            <span title="Verified Pilot Member" className="inline-flex">
                              <ShieldCheck className="h-4 w-4 text-emerald-600" />
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">{person.headline}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    {person.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#7B2FFF]" />
                        {person.location}
                      </span>
                    )}
                    <span>•</span>
                    <span className="font-semibold text-[#4F46E5]">{person.availability}</span>
                  </div>

                  {person.bio && (
                    <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">{person.bio}</p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {person.skills.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>

                  {visibleUserProjects.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500">
                      Active on:{' '}
                      <strong className="text-[#0A0A2E]">
                        {visibleUserProjects.map((p) => p.name).join(', ')}
                      </strong>
                    </div>
                  )}
                </div>

                {!isMe && currentUser && (
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleBlockUser(person.id)}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Ban className="h-3 w-3" />
                      Block
                    </button>

                    {myOwnedProjects.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setTargetProjectId(myOwnedProjects[0].id);
                          setTargetUserId(person.id);
                          setProposedRole('Collaborator');
                          setPitchMessage('');
                          setModalMode('invite');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0A0A2E] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#1A1A4E] cursor-pointer"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        Invite to Project
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: Invitations & Join Requests */}
      {tab === 'requests' && (
        <div className="space-y-3">
          {myInvitesAndRequests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
              <Users className="h-8 w-8 text-[#7B2FFF] mx-auto mb-2" />
              No invitations or join requests yet.
            </div>
          ) : (
            myInvitesAndRequests.map((inv) => {
              const proj = db.projects.find((p) => p.id === inv.projectId);
              const sender = db.users.find((u) => u.id === inv.fromUserId);
              const recipient = db.users.find((u) => u.id === inv.toUserId);
              const incoming = inv.toUserId === currentUser?.id;

              return (
                <div
                  key={inv.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#7B2FFF]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#5B1FCC]">
                        {inv.type === 'invitation' ? 'Project Invitation' : 'Join Request'}
                      </span>
                      <span className="text-xs font-bold text-[#0A0A2E]">{proj?.name}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        Role: {inv.proposedRole}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          inv.status === 'accepted'
                            ? 'bg-emerald-100 text-emerald-800'
                            : inv.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">&ldquo;{inv.message}&rdquo;</p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span>
                        From <strong className="text-slate-600">{sender?.displayName}</strong> →{' '}
                        <strong className="text-slate-600">{recipient?.displayName}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Expires {inv.expiresAt.slice(0, 10)}
                      </span>
                    </div>
                  </div>

                  {inv.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      {incoming ? (
                        <>
                          <button
                            type="button"
                            onClick={() => respondToInvite(inv.id, 'accepted')}
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => respondToInvite(inv.id, 'declined')}
                            className="rounded-full border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                          >
                            Decline
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => respondToInvite(inv.id, 'revoked')}
                          className="rounded-full border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          Revoke Pending Request
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Join / Invite Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 text-xs shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0A0A2E]">
                {modalMode === 'join' ? 'Request to Join Project' : 'Invite Collaborator to Project'}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalMode === 'invite' && (
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Your Project</label>
                <select
                  value={targetProjectId}
                  onChange={(e) => setTargetProjectId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                >
                  {myOwnedProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 mb-1">Proposed Membership Role</label>
              <select
                value={proposedRole}
                onChange={(e) => setProposedRole(e.target.value as CollaborationInvite['proposedRole'])}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
              >
                <option value="Lead Contributor">Lead Contributor</option>
                <option value="Collaborator">Collaborator</option>
                <option value="Viewer">Viewer (Read-Only)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Collaboration Note</label>
              <textarea
                rows={3}
                value={pitchMessage}
                onChange={(e) => setPitchMessage(e.target.value)}
                placeholder="Share relevant skills, availability, and how you'd like to contribute..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>

            <p className="text-[11px] text-slate-500">
              Disclosure: Collaboration roles manage INNOVA8 workspace permissions; teams should sign separate written agreements for formal equity or IP arrangements.
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="rounded-full border border-slate-200 px-4 py-2 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  sendInviteOrJoinRequest({
                    type: modalMode === 'invite' ? 'invitation' : 'join_request',
                    projectId: targetProjectId,
                    toUserId: targetUserId,
                    proposedRole,
                    message: pitchMessage,
                  });
                  setModalMode(null);
                }}
                className="innova8-gradient rounded-full px-5 py-2 font-semibold text-white cursor-pointer"
              >
                Send {modalMode === 'invite' ? 'Invitation' : 'Join Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
