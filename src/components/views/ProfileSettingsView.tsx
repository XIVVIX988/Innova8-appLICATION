import React, { useState } from 'react';
import {
  AlertTriangle,
  Download,
  Lock,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { SKILL_CATALOG, UserProfile } from '../../types/innova8';

export const ProfileSettingsView: React.FC = () => {
  const {
    db,
    currentUser,
    setAuthModalOpen,
    updateProfile,
    toggleBlockUser,
    exportUserDataJson,
    deleteCurrentAccount,
    submitAppeal,
  } = usePlatform();

  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [headline, setHeadline] = useState(currentUser?.headline || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [location, setLocation] = useState(currentUser?.location || '');
  const [availability, setAvailability] = useState<UserProfile['availability']>(
    currentUser?.availability || 'Open to Co-founding'
  );
  const [profileVisibility, setProfileVisibility] = useState<UserProfile['profileVisibility']>(
    currentUser?.profileVisibility || 'public'
  );
  const [skills, setSkills] = useState<string[]>(currentUser?.skills || []);
  const [confirmDeleteText, setConfirmDeleteText] = useState('');
  const [appealGrounds, setAppealGrounds] = useState<Record<string, string>>({});

  if (!currentUser) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center max-w-xl mx-auto">
        <Lock className="h-8 w-8 text-[#7B2FFF] mx-auto" />
        <h2 className="mt-3 font-display text-xl font-bold text-[#0A0A2E]">Sign In to Manage Profile &amp; Data</h2>
        <p className="mt-1 text-xs text-slate-500">
          Profile visibility, notification preferences, JSON data portability export, and account deletion require an authenticated account.
        </p>
        <button
          type="button"
          onClick={() => setAuthModalOpen(true)}
          className="mt-5 innova8-gradient rounded-full px-6 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          Sign In / Register
        </button>
      </div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      displayName: displayName.trim() || currentUser.displayName,
      headline: headline.trim(),
      bio: bio.trim(),
      location: location.trim(),
      availability,
      profileVisibility,
      skills,
    });
  };

  const myModerationCases = db.moderationCases.filter(
    (c) => c.reporterId === currentUser.id || c.status === 'Action Taken'
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A0A2E]">
          Profile, Privacy &amp; Account Controls
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Control how collaborators discover you, configure notifications, submit moderation appeals, or export/delete your data.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0A0A2E] flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-[#7B2FFF]" />
              Innovator Profile
            </h2>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-[11px] font-semibold text-emerald-800">
              {currentUser.emailVerified ? 'Verified Account' : 'Verification Pending'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Voluntary Region / Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Optional (e.g. Nairobi, Kenya)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Headline</label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Biography</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Collaboration Availability</label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value as UserProfile['availability'])}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
              >
                <option value="Open to Co-founding">Open to Co-founding</option>
                <option value="Part-time (5-10 hrs/wk)">Part-time (5-10 hrs/wk)</option>
                <option value="Advisory / Peer Feedback">Advisory / Peer Feedback</option>
                <option value="Currently Focused">Currently Focused</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Profile Visibility</label>
              <select
                value={profileVisibility}
                onChange={(e) => setProfileVisibility(e.target.value as UserProfile['profileVisibility'])}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
              >
                <option value="public">Public (Collaborate Directory)</option>
                <option value="authenticated_only">Signed-In Pilot Members Only</option>
                <option value="private">Private (Hidden from Discovery)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1.5">Skills</label>
            <div className="flex flex-wrap gap-1.5">
              {SKILL_CATALOG.map((sk) => {
                const active = skills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() =>
                      setSkills((prev) => (active ? prev.filter((s) => s !== sk) : [...prev, sk]))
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

          <button
            type="submit"
            className="innova8-gradient rounded-full px-6 py-2.5 font-semibold text-white cursor-pointer"
          >
            Save Profile &amp; Visibility
          </button>
        </form>

        {/* Right Column: Notifications, Privacy/DPA, Appeals, Export & Deletion */}
        <div className="lg:col-span-5 space-y-5">
          {/* Notification Preferences */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#0A0A2E]">Notification Preferences</h3>
            {(
              [
                ['invitations', 'Collaboration invitations & join requests'],
                ['tasksAndMilestones', 'Task assignments & milestone updates'],
                ['opportunityReminders', 'Saved opportunity deadline reminders'],
                ['comments', 'Comments & peer feedback'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between cursor-pointer">
                <span className="text-slate-700">{label}</span>
                <input
                  type="checkbox"
                  checked={currentUser.notificationPrefs[key]}
                  onChange={(e) =>
                    updateProfile({
                      notificationPrefs: {
                        ...currentUser.notificationPrefs,
                        [key]: e.target.checked,
                        securityAlerts: true,
                      },
                    })
                  }
                  className="rounded accent-[#7B2FFF]"
                />
              </label>
            ))}
            <div className="flex items-center justify-between text-slate-400 pt-1 border-t border-slate-100">
              <span>Mandatory security &amp; ownership notices</span>
              <span className="font-bold text-slate-600">Always On</span>
            </div>
          </div>

          {/* Blocked Users & Appeals */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#0A0A2E]">Trust, Blocks &amp; Moderation Appeals</h3>
            {currentUser.blockedUserIds.length > 0 && (
              <div className="space-y-1.5">
                <div className="font-semibold text-slate-600">Blocked Users:</div>
                {currentUser.blockedUserIds.map((bid) => {
                  const bu = db.users.find((u) => u.id === bid);
                  return (
                    <div key={bid} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5">
                      <span>{bu?.displayName || bid}</span>
                      <button
                        type="button"
                        onClick={() => toggleBlockUser(bid)}
                        className="text-[#7B2FFF] font-semibold cursor-pointer"
                      >
                        Unblock
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {myModerationCases.length > 0 && (
              <div className="space-y-2">
                <div className="font-semibold text-slate-600">Recent Cases &amp; Appeal Route:</div>
                {myModerationCases.slice(0, 3).map((mc) => (
                  <div key={mc.id} className="rounded-xl border border-slate-100 bg-[#FAFAFF] p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0A0A2E]">{mc.targetTitle}</span>
                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold">{mc.status}</span>
                    </div>
                    {mc.status === 'Action Taken' && (
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={appealGrounds[mc.id] || ''}
                          onChange={(e) =>
                            setAppealGrounds((prev) => ({ ...prev, [mc.id]: e.target.value }))
                          }
                          placeholder="Grounds for appeal..."
                          className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            submitAppeal(mc.id, appealGrounds[mc.id] || '');
                            setAppealGrounds((prev) => ({ ...prev, [mc.id]: '' }));
                          }}
                          className="rounded-lg bg-[#0A0A2E] px-3 py-1 text-white font-semibold cursor-pointer"
                        >
                          Appeal
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Data Export & Account Deletion (AUTH-03 & Kenya DPA 2019) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#0A0A2E] flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Data Protection (Kenya DPA 2019) &amp; Export
            </h3>
            <p className="text-slate-600 leading-relaxed">
              Terms Accepted: <strong>{currentUser.termsAcceptedVersion}</strong> ({currentUser.termsAcceptedAt.slice(0, 10)}) • Pilot Eligibility: <strong>18+ Confirmed</strong>. Platform timestamps do not constitute legal IP protection.
            </p>

            <button
              type="button"
              onClick={exportUserDataJson}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#0A0A2E] py-2.5 font-bold text-[#0A0A2E] hover:bg-[#0A0A2E] hover:text-white transition cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Export My Complete Data Archive (.JSON)
            </button>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="font-bold text-rose-700 flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5" /> Permanent Account Deletion
              </div>
              <p className="text-[11px] text-slate-500">
                Type <strong>DELETE</strong> below to purge your profile, private ideas, and saved preferences.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={confirmDeleteText}
                  onChange={(e) => setConfirmDeleteText(e.target.value)}
                  placeholder="Type DELETE"
                  className="flex-1 rounded-xl border border-rose-200 px-3 py-1.5"
                />
                <button
                  type="button"
                  disabled={confirmDeleteText !== 'DELETE'}
                  onClick={deleteCurrentAccount}
                  className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-1.5 font-semibold text-white disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
