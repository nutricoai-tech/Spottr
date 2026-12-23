import React, { useEffect, useState } from 'react';
import { BarChart3, Dumbbell, Home, LogOut, MessageSquare, Moon, Plus, Sun, Utensils, X } from 'lucide-react';
import { apiRequest, getOfflineQueue, getToken, setToken, syncWearableReadOnly } from './services/api';
import { AuthScreen } from './screens/AuthScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { HomeScreen } from './screens/HomeScreen';
import { TrainScreen } from './screens/TrainScreen';
import { NutritionScreen } from './screens/NutritionScreen';
import { CoachScreen } from './screens/CoachScreen';
import { ProgressScreen } from './screens/ProgressScreen';

type Tab = 'home' | 'train' | 'nutrition' | 'coach' | 'progress';
type ViewState = 'auth' | 'onboarding' | 'app';
type ThemeMode = 'light' | 'dark';

export const App: React.FC = () => {
  const [theme, setTheme] = useState<ThemeMode>(() => (localStorage.getItem('athleos_theme_v2') as ThemeMode) || 'dark');
  const [view, setView] = useState<ViewState>(() => (getToken() ? 'app' : 'auth'));
  const [tab, setTab] = useState<Tab>('home');
  const [quickOpen, setQuickOpen] = useState(false);
  const [openCoachStudio, setOpenCoachStudio] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [autoShorten30, setAutoShorten30] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [dashboard, setDashboard] = useState<any>(null);
  const [program, setProgram] = useState<any>(null);
  const [nutritionData, setNutritionData] = useState<any>(null);
  const [coachData, setCoachData] = useState<any>({ messages: [], memories: [], proposals: [] });
  const [progressData, setProgressData] = useState<any>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('athleos_theme_v2', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  const loadAll = async () => {
    setLoading(true);
    try {
      setError('');
      const [dash, prog, nut, coach, progress] = await Promise.all([
        apiRequest('/v1/dashboard/today'),
        apiRequest('/v1/programs/active'),
        apiRequest('/v1/nutrition/today'),
        apiRequest('/v1/coach/messages'),
        apiRequest('/v1/progress/overview'),
      ]);
      setDashboard(dash);
      setProgram(prog.program);
      setNutritionData(nut);
      setCoachData(coach);
      setProgressData(progress);
      if (!dash?.profile) {
        setView('onboarding');
      } else {
        setView('app');
      }
    } catch (e: any) {
      setToken(null);
      setView('auth');
      setError(e.message || 'Session expired — please sign in.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (getToken()) {
      loadAll();
    }
  }, []);

  const handleSignOut = () => {
    setToken(null);
    setDashboard(null);
    setTab('home');
    setView('auth');
  };

  const toggleRamadan = async () => {
    const next = !dashboard?.user?.ramadanModeEnabled;
    await apiRequest('/v1/users/preferences', { method: 'PATCH', body: JSON.stringify({ ramadanModeEnabled: next }) });
    await loadAll();
  };

  const handleWearableSync = async (band: 'green' | 'red' = 'green') => {
    await syncWearableReadOnly(
      'apple_health',
      band === 'red'
        ? { sleepMinutes: 245, hrvMs: 36, restingHr: 68, subjectiveEnergy: 2, subjectiveSoreness: 4 }
        : { sleepMinutes: 465, hrvMs: 74, restingHr: 54, subjectiveEnergy: 5, subjectiveSoreness: 1 },
    );
    await loadAll();
  };

  const pendingSyncCount = getOfflineQueue().length;

  if (view === 'auth') {
    return (
      <div className="phone-shell">
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '12px 16px 0' }}>
          <button className="chip" onClick={toggleTheme} title="Switch Light / Dark Mode">
            {theme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </button>
        </div>
        <AuthScreen
          onAuthenticated={async (needsOnboarding) => {
            if (needsOnboarding) {
              setView('onboarding');
            } else {
              await loadAll();
            }
          }}
        />
      </div>
    );
  }

  if (view === 'onboarding') {
    return (
      <div className="phone-shell">
        <OnboardingScreen
          onCompleted={async () => {
            await loadAll();
            setTab('home');
            setView('app');
          }}
        />
      </div>
    );
  }

  return (
    <div className="phone-shell">
      {/* Top Bar */}
      <header
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'sticky',
          top: 0,
          background: 'var(--bg-header)',
          backdropFilter: 'blur(14px)',
          zIndex: 25,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 9,
              background: 'var(--lime)',
              color: 'var(--lime-ink)',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 900,
              fontSize: 15,
              fontFamily: 'Space Grotesk',
            }}
          >
            A
          </div>
          <div>
            <div className="display-font" style={{ fontWeight: 800, fontSize: 16, lineHeight: 1 }}>
              AthleOS
            </div>
            <div style={{ fontSize: 10, color: 'var(--lime)', fontWeight: 700, letterSpacing: '0.06em' }}>
              24/7 AI COACH
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button
            className="chip"
            style={{ padding: '6px 9px' }}
            onClick={toggleTheme}
            title={theme === 'light' ? 'Switch to Matte Slate Dark Mode' : 'Switch to Crisp Athletic Light Mode'}
          >
            {theme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
          </button>
          <button
            className={`chip ${dashboard?.user?.ramadanModeEnabled ? 'active' : ''}`}
            style={{ padding: '6px 9px' }}
            onClick={toggleRamadan}
            title="Toggle Ramadan Mode"
          >
            {dashboard?.user?.ramadanModeEnabled ? 'Ramadan ✓' : 'Ramadan'}
          </button>
          <button className="chip" style={{ padding: '6px 9px' }} onClick={handleSignOut} title="Sign Out">
            <LogOut size={12} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, overflowY: 'auto', paddingBottom: 24 }}>
        {loading && !dashboard ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-secondary)' }}>
            Syncing AthleOS Intelligence Engine...
          </div>
        ) : error ? (
          <div style={{ padding: 24, textAlign: 'center', color: 'var(--coral)' }}>{error}</div>
        ) : (
          <>
            {tab === 'home' && (
              <HomeScreen
                dashboard={dashboard}
                offlineMode={offlineMode}
                pendingSyncCount={pendingSyncCount}
                onNavigate={setTab}
                onStartWorkout={(shorten30) => {
                  setAutoShorten30(Boolean(shorten30));
                  setTab('train');
                }}
                onSyncWearable={handleWearableSync}
                onRefresh={loadAll}
              />
            )}
            {tab === 'train' && (
              <TrainScreen
                userId={dashboard?.user?.id || 'user-demo-athlete'}
                program={program}
                profile={dashboard?.profile}
                offlineMode={offlineMode}
                onToggleOffline={() => setOfflineMode((o) => !o)}
                onSyncComplete={loadAll}
                autoStartShortened={autoShorten30}
              />
            )}
            {tab === 'nutrition' && <NutritionScreen nutritionData={nutritionData} onRefresh={loadAll} />}
            {tab === 'coach' && (
              <CoachScreen
                messages={coachData.messages}
                memories={coachData.memories}
                proposals={coachData.proposals}
                initialOpenStudio={openCoachStudio}
                onStudioOpened={() => setOpenCoachStudio(false)}
                persona={
                  coachData.persona ?? {
                    coachName: dashboard?.profile?.coachName || 'Coach Marcus',
                    coachAvatar: dashboard?.profile?.coachAvatar || 'avatar-marcus',
                    coachPersonality: dashboard?.profile?.coachPersonality || 'supportive',
                  }
                }
                onRefresh={loadAll}
              />
            )}
            {tab === 'progress' && (
              <ProgressScreen
                ramadanEnabled={Boolean(dashboard?.user?.ramadanModeEnabled)}
                progressData={progressData}
                onToggleRamadan={toggleRamadan}
                onOpenCoachSettings={() => {
                  setOpenCoachStudio(true);
                  setTab('coach');
                }}
                onRerunOnboarding={() => setView('onboarding')}
                onSignOut={handleSignOut}
                onRefresh={loadAll}
              />
            )}
          </>
        )}
      </main>

      {/* Quick Action Sheet triggered by Center '+' FAB */}
      {quickOpen && (
        <div
          onClick={() => setQuickOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            zIndex: 45,
          }}
        >
          <div
            className="card pop-burst"
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: 420, margin: 14, display: 'flex', flexDirection: 'column', gap: 8 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <strong style={{ fontSize: 15 }}>Quick Action</strong>
              <button className="btn btn-ghost" style={{ padding: 6 }} onClick={() => setQuickOpen(false)}>
                <X size={14} />
              </button>
            </div>
            <button
              className="btn btn-lime"
              onClick={() => {
                setQuickOpen(false);
                setTab('train');
              }}
            >
              <Dumbbell size={15} /> Start Full A-to-Z Workout
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setQuickOpen(false);
                setTab('nutrition');
              }}
            >
              <Utensils size={15} /> Log Food / View Recipes
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setQuickOpen(false);
                setTab('coach');
              }}
            >
              <MessageSquare size={15} /> Talk to {dashboard?.profile?.coachName ?? 'Coach'}
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setQuickOpen(false);
                setTab('progress');
              }}
            >
              <BarChart3 size={15} /> Weekly Check-In &amp; Progress
            </button>
          </div>
        </div>
      )}

      {/* Floating Pill Dock with Center '+' FAB */}
      <div className="dock-wrap">
        <nav className="tab-bar">
          <button className={`tab-item ${tab === 'home' ? 'active' : ''}`} onClick={() => setTab('home')}>
            <Home size={18} />
            <span>Home</span>
          </button>
          <button
            className={`tab-item ${tab === 'train' ? 'active' : ''}`}
            onClick={() => {
              setAutoShorten30(false);
              setTab('train');
            }}
          >
            <Dumbbell size={18} />
            <span>Train</span>
          </button>
          <button className="dock-fab" onClick={() => setQuickOpen((q) => !q)} title="Quick Actions">
            <Plus size={22} />
          </button>
          <button className={`tab-item ${tab === 'nutrition' ? 'active' : ''}`} onClick={() => setTab('nutrition')}>
            <Utensils size={18} />
            <span>Fuel</span>
          </button>
          <button className={`tab-item ${tab === 'coach' ? 'active' : ''}`} onClick={() => setTab('coach')}>
            <MessageSquare size={18} />
            <span>Coach</span>
          </button>
        </nav>
      </div>
    </div>
  );
};
