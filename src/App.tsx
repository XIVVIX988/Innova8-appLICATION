import React, { useState } from 'react';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { StartupSplash } from './components/brand/AnimatedBrandLogo';
import { LandingView } from './components/LandingView';
import { AppShell } from './components/layout/AppShell';
import { HomeView } from './components/views/HomeView';
import { IdeasView } from './components/views/IdeasView';
import { InnovationLabView } from './components/views/InnovationLabView';
import { CollaborateView } from './components/views/CollaborateView';
import { ProjectsView } from './components/views/ProjectsView';
import { OpportunitiesView } from './components/views/OpportunitiesView';
import { ShowcaseView } from './components/views/ShowcaseView';
import { ProfileSettingsView } from './components/views/ProfileSettingsView';
import { AdminConsoleView } from './components/views/AdminConsoleView';

const SESSION_SPLASH_KEY = 'innova8_splash_shown_v1';

const Innova8Router: React.FC = () => {
  const { activeNav, setActiveNav, showLanding } = usePlatform();
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_SPLASH_KEY) !== '1';
    } catch {
      return false;
    }
  });

  const [createIdeaSignal, setCreateIdeaSignal] = useState(0);
  const [createProjectSignal, setCreateProjectSignal] = useState(0);

  const handleDismissSplash = () => {
    try {
      sessionStorage.setItem(SESSION_SPLASH_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
    setShowSplash(false);
  };

  const triggerQuickIdea = () => {
    setActiveNav('ideas');
    setCreateIdeaSignal((n) => n + 1);
  };

  const triggerQuickProject = () => {
    setActiveNav('projects');
    setCreateProjectSignal((n) => n + 1);
  };

  return (
    <>
      {showSplash && <StartupSplash onFinish={handleDismissSplash} />}

      {showLanding ? (
        <LandingView />
      ) : (
        <AppShell
          onQuickCreateIdea={triggerQuickIdea}
          onQuickCreateProject={triggerQuickProject}
        >
          {activeNav === 'home' && (
            <HomeView
              onOpenNewIdea={triggerQuickIdea}
              onOpenNewProject={triggerQuickProject}
            />
          )}
          {activeNav === 'ideas' && <IdeasView externalCreateTrigger={createIdeaSignal} />}
          {activeNav === 'lab' && <InnovationLabView />}
          {activeNav === 'collaborate' && <CollaborateView />}
          {activeNav === 'projects' && <ProjectsView externalCreateTrigger={createProjectSignal} />}
          {activeNav === 'opportunities' && <OpportunitiesView />}
          {activeNav === 'showcase' && <ShowcaseView />}
          {activeNav === 'profile' && <ProfileSettingsView />}
          {activeNav === 'admin' && <AdminConsoleView />}
        </AppShell>
      )}
    </>
  );
};

export function App() {
  return (
    <PlatformProvider>
      <Innova8Router />
    </PlatformProvider>
  );
}

export default App;
