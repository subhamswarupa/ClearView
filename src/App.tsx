import React, { useState, useEffect } from 'react';
import { LanguageProvider } from './hooks/useLanguage';
import { Navbar } from './components/Navbar/Navbar';
import { Hero } from './components/Hero/Hero';
import { ProblemStrip } from './components/ProblemStrip/ProblemStrip';
import { HowItWorks } from './components/HowItWorks/HowItWorks';
import { CorePlatform } from './components/CorePlatform/CorePlatform';
import { AiShowcase } from './components/AiShowcase/AiShowcase';
import { WhyClearView } from './components/WhyClearView/WhyClearView';
import { FinalCTA } from './components/FinalCTA/FinalCTA';
import { Footer } from './components/Footer/Footer';
import { AppShellModal } from './components/AppShellPreview/AppShellModal';
import { WalkthroughModal } from './components/WalkthroughModal/WalkthroughModal';
import { LoginPage, LoggedInUser } from './components/Auth/LoginPage';

export const AppContent: React.FC = () => {
  const [view, setView] = useState<'home' | 'login'>('home');
  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [isWalkthroughOpen, setIsWalkthroughOpen] = useState(false);
  const [demoTab, setDemoTab] = useState('overview');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('clearview_user');
      if (saved) setUser(JSON.parse(saved));
    } catch { /* ignore */ }
  }, []);

  const openDemo = (tab = 'overview') => {
    setDemoTab(tab);
    setIsDemoOpen(true);
  };

  const openLogin = () => {
    setView('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (u: LoggedInUser) => {
    setUser(u);
    setView('home');
    openDemo('overview');
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  if (view === 'login') {
    return <LoginPage onBack={() => setView('home')} onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] font-sans selection:bg-[var(--accent)]/25 selection:text-white">

      {/* Navigation */}
      <Navbar
        onSignIn={openLogin}
        onGetStarted={openLogin}
        user={user}
        onOpenApp={() => openDemo('overview')}
      />

      <main>
        {/* 1. Hero */}
        <Hero
          onStartDemo={() => openDemo('overview')}
          onWatchWalkthrough={() => setIsWalkthroughOpen(true)}
          onSignIn={openLogin}
          user={user}
        />

        {/* 2. The Problem */}
        <ProblemStrip />

        {/* 3. How It Works */}
        <HowItWorks />

        {/* 4. Core Capabilities */}
        <CorePlatform />

        {/* 5. Platform Preview (renamed AiShowcase) */}
        <AiShowcase onStartDemo={() => openDemo('recommendations')} />

        {/* 6. Why ClearView */}
        <WhyClearView />

        {/* 7. Final CTA */}
        <FinalCTA onGetStarted={openLogin} />
      </main>

      {/* Footer */}
      <Footer onNavigateSection={scrollTo} onOpenLogin={openLogin} />

      {/* Modals */}
      <AppShellModal
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
        initialTab={demoTab}
        user={user}
      />
      <WalkthroughModal
        isOpen={isWalkthroughOpen}
        onClose={() => setIsWalkthroughOpen(false)}
        onLaunchDemo={() => { setIsWalkthroughOpen(false); openDemo('overview'); }}
      />
    </div>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
