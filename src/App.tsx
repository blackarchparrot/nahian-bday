import {User} from 'firebase/auth';
import {useCallback, useEffect, useState} from 'react';
import confetti from 'canvas-confetti';
import {Power, Volume2, VolumeX} from 'lucide-react';
import {
  BIRTHDAY_CONFIG,
  CURATED_THEMES,
  LangCode,
  SystemPopupTemplate,
  ThemeId,
} from './config/birthday.config';
import {
  initFirebaseAnalytics,
  subscribeAuthAndEnsureAnonymous,
  testFirestoreConnection,
} from './config/firebase';
import {checkIsOwnerAdmin} from './services/guestbookService';
import {soundEngine} from './utils/soundEffects';
import {BootSequence} from './components/BootSequence/BootSequence';
import {NameReveal} from './components/BootSequence/NameReveal';
import {WorkstationView} from './components/BirthdayDashboard/WorkstationView';
import {PersonalityAuditView} from './components/PersonalityAudit/PersonalityAuditView';
import {BirthdayCelebrationView} from './components/BirthdayCelebration/BirthdayCelebrationView';
import {SystemErrorPopup} from './components/SystemPopups/SystemErrorPopup';
import {ShutdownSequence} from './components/ShutdownSequence/ShutdownSequence';
type AppPhase = 'boot' | 'reveal' | 'os' | 'shutdown';
type OsView = 'workstation' | 'personality' | 'celebration';
function getInitialPhase(): AppPhase {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'os';
    }
  }
  return 'boot';}
export default function App() {
  const [phase, setPhase] = useState<AppPhase>(getInitialPhase);
  const [activeView, setActiveView] = useState<OsView>('workstation');
  const [theme, setTheme] = useState<ThemeId>(BIRTHDAY_CONFIG.defaultTheme);
  const [lang, setLang] = useState<LangCode>(BIRTHDAY_CONFIG.defaultLang);
  const [muted, setMuted] = useState(false);
  const [celebrationActive, setCelebrationActive] = useState(false);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [activePopup, setActivePopup] = useState<SystemPopupTemplate | null>(null);
  const [popupCursor, setPopupCursor] = useState(0);

  useEffect(() => {
    void testFirestoreConnection();
    void initFirebaseAnalytics();
    const unsub = subscribeAuthAndEnsureAnonymous(({user, authReady: ready, authError: err}) => {
      setAuthUser(user);
      setAuthReady(ready);
      setAuthError(err);
      if (user) {
        void checkIsOwnerAdmin(user.uid).then(setIsAdmin);
      } else {
        setIsAdmin(false);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const triggerNextPopup = useCallback(() => {
    const templates = BIRTHDAY_CONFIG.errorPopups;
    const next = templates[popupCursor % templates.length];
    setPopupCursor((c) => c + 1);
    setActivePopup(next);
    soundEngine.playPopupNotice();
  }, [popupCursor]);

  const fireCelebrationConfetti = useCallback(() => {
    const colors = ['#263B5B', '#477B91', '#00D9FF', '#B47C55', '#9A6960'];
    try {
      void confetti({
        particleCount: 85,
        spread: 75,
        origin: {y: 0.6},
        colors,
      });
      window.setTimeout(() => {
        void confetti({
          particleCount: 55,
          angle: 60,
          spread: 55,
          origin: {x: 0.15, y: 0.65},
          colors,
        });
        void confetti({
          particleCount: 55,
          angle: 120,
          spread: 55,
          origin: {x: 0.85, y: 0.65},
          colors,
        });
      }, 220);
    } catch {
      // Safe fallback
    }
  }, []);

  const handleAuthorizeCelebration = useCallback(() => {
    setCelebrationActive(true);
    setActiveView('celebration');
    soundEngine.playCelebration();
    fireCelebrationConfetti();
  }, [fireCelebrationConfetti]);

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  };

  const handleToggleLang = () => {
    soundEngine.playButtonTap();
    setLang((prev) => (prev === 'bn' ? 'en' : 'bn'));
  };

  const handleRestartSystem = () => {
    soundEngine.playButtonTap();
    setCelebrationActive(false);
    setActivePopup(null);
    setActiveView('workstation');
    setPhase('boot');
  };

  useEffect(() => {
    window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
  }, [phase, activeView]);

  useEffect(() => {
    if (phase !== 'os') return;
    const timer = window.setTimeout(() => {
      setActivePopup((curr) => curr ?? BIRTHDAY_CONFIG.errorPopups[0]);
    }, 20000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === 'boot') {
    return (
      <BootSequence
        lang={lang}
        onToggleLang={handleToggleLang}
        muted={muted}
        onToggleMute={handleToggleMute}
        onComplete={() => setPhase('reveal')}
        onSkip={() => setPhase('reveal')}
      />
    );
  }

  if (phase === 'reveal') {
    return <NameReveal lang={lang} onContinue={() => setPhase('os')} />;
  }

  if (phase === 'shutdown') {
    return <ShutdownSequence lang={lang} onRestart={handleRestartSystem} />;
  }

  const navTabs: {id: OsView; label: string}[] = [
    {id: 'workstation', label: lang === 'bn' ? 'হোম' : 'Home'},
    {id: 'personality', label: lang === 'bn' ? 'স্বভাব-চরিত্র' : 'Personality Audit'},
    {id: 'celebration', label: lang === 'bn' ? 'উৎসব' : 'Celebration'},
  ];

  return (
    <div
      data-phase={phase}
      data-view={activeView}
      className="flex min-h-screen w-full flex-col bg-[var(--theme-bg)] text-[var(--theme-text)] transition-colors duration-200"
    >
      <header className="sticky top-0 z-40 border-b border-[var(--theme-border)] bg-[var(--theme-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              soundEngine.playButtonTap();
              setActiveView('workstation');
            }}
            className="font-display text-lg font-bold tracking-tight text-[var(--theme-primary)] whitespace-nowrap shrink-0"
          >
            {BIRTHDAY_CONFIG.appName}
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-6 md:flex"
          >
            {navTabs.map((tab) => {
              const active = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playButtonTap();
                    setActiveView(tab.id);
                  }}
                  className={`border-b-2 py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[var(--theme-primary)] text-[var(--theme-primary)]'
                      : 'border-transparent text-[var(--theme-secondary)] hover:text-[var(--theme-text)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleLang}
              className="rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-2.5 py-2 text-xs font-semibold text-[var(--theme-primary)] transition-all hover:border-[var(--theme-accent)] active:scale-95 whitespace-nowrap"
            >
              {lang === 'bn' ? 'EN' : 'বাংলা'}
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] text-[var(--theme-secondary)] transition-all hover:border-[var(--theme-accent)] hover:text-[var(--theme-primary)] active:scale-95"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonTap();
                setPhase('shutdown');
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--theme-primary)] px-3.5 py-2 text-xs font-semibold text-white transition-all hover:opacity-90 active:scale-95 whitespace-nowrap shrink-0"
            >
              <Power className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'বিদায় নিন' : 'Finish'}</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="Mobile Navigation"
          className="grid grid-cols-3 gap-1 border-t border-[var(--theme-border)] px-3 py-1.5 md:hidden"
        >
          {navTabs.map((tab) => {
            const active = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playButtonTap();
                  setActiveView(tab.id);
                }}
                className={`rounded-lg px-2 py-1.5 text-center text-xs font-medium whitespace-nowrap truncate ${
                  active
                    ? 'bg-[var(--theme-primary)] text-white'
                    : 'text-[var(--theme-secondary)] hover:text-[var(--theme-text)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1">
        {activeView === 'workstation' && (
          <WorkstationView
            lang={lang}
            celebrationActive={celebrationActive}
            uid={authUser?.uid ?? null}
            authReady={authReady}
            authError={authError}
            isAdmin={isAdmin}
            onQuickCelebrate={handleAuthorizeCelebration}
            onTriggerPopup={triggerNextPopup}
          />
        )}

        {activeView === 'personality' && <PersonalityAuditView lang={lang} />}

        {activeView === 'celebration' && (
          <BirthdayCelebrationView
            lang={lang}
            celebrationActive={celebrationActive}
            onAuthorize={handleAuthorizeCelebration}
            onOpenWorkstation={() => {
              soundEngine.playButtonTap();
              setActiveView('workstation');
            }}
            onExploreMore={() => {
              soundEngine.playEnterDashboard();
              setActiveView('personality');
            }}
          />
        )}
      </main>

      <footer className="border-t border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-4 text-xs text-[var(--theme-secondary)]">
          <span>
            {BIRTHDAY_CONFIG.appName} · {BIRTHDAY_CONFIG.developer.tagline[lang]}
          </span>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2">
              <span>{lang === 'bn' ? 'থিম' : 'Theme'}</span>
              <select
                aria-label="Select visual theme"
                value={theme}
                onChange={(e) => {
                  soundEngine.playButtonTap();
                  setTheme(e.target.value as ThemeId);
                }}
                className="rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-2.5 py-1 text-xs font-medium text-[var(--theme-text)] focus:border-[var(--theme-accent)] focus:outline-none"
              >
                {CURATED_THEMES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
            <span className="font-mono font-medium text-[var(--theme-primary)]">
              {BIRTHDAY_CONFIG.developer.signature[lang]}
            </span>
          </div>
        </div>
      </footer>

      <SystemErrorPopup lang={lang} popup={activePopup} onDismiss={() => setActivePopup(null)} />
    </div>
  );
}
