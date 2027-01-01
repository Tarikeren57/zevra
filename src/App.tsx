import React, { useEffect, useState } from 'react';
import { FeatureCardData, NavigationTab, UserProfile, UserRole } from './types';
import { initialUserProfile, mainFeatureCards } from './data/mockData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ComingSoonView } from './components/ComingSoonView';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { AddictionTestPage } from './pages/AddictionTestPage';
import { LockedAccountScreen } from './pages/LockedAccountScreen';
import { PdrCounselorPanel } from './pages/PdrCounselorPanel';
import { AdminControlPanel } from './pages/AdminControlPanel';
import { DertBotPage } from './pages/DertBotPage';
import { CozumBotPage } from './pages/CozumBotPage';
import { ScenarioCreatorPage } from './pages/ScenarioCreatorPage';
import { SimulationPage } from './pages/SimulationPage';
import { AcademicSourcesPage } from './pages/AcademicSourcesPage';
import { Home, Gamepad2, HeartHandshake, User as UserIcon } from 'lucide-react';

interface StaffInfo {
  id: string;
  username: string;
  fullName: string;
  title: string;
  schoolName?: string;
}

const SESSION_STORAGE_KEY = 'zevra_auth_session_v1';

interface StoredSession {
  isLoggedIn: boolean;
  activeRole: UserRole;
  currentTab: NavigationTab;
  user: UserProfile;
  staffInfo: StaffInfo | null;
  testStage: 'stage1' | 'stage2';
}

function loadInitialSession(): StoredSession {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredSession>;
      if (parsed && typeof parsed.isLoggedIn === 'boolean') {
        return {
          isLoggedIn: parsed.isLoggedIn,
          activeRole: parsed.activeRole || 'student',
          currentTab: parsed.currentTab || (parsed.isLoggedIn ? 'home' : 'login'),
          user: parsed.user ? { ...initialUserProfile, ...parsed.user } : initialUserProfile,
          staffInfo: parsed.staffInfo || null,
          testStage: parsed.testStage || 'stage1',
        };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    isLoggedIn: false,
    activeRole: 'student',
    currentTab: 'login',
    user: initialUserProfile,
    staffInfo: null,
    testStage: 'stage1',
  };
}

export default function App() {
  const initialSession = loadInitialSession();
  const [currentTab, setCurrentTab] = useState<NavigationTab>(initialSession.currentTab);
  const [activeRole, setActiveRole] = useState<UserRole>(initialSession.activeRole);
  const [user, setUser] = useState<UserProfile>(initialSession.user);
  const [staffInfo, setStaffInfo] = useState<StaffInfo | null>(initialSession.staffInfo);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(initialSession.isLoggedIn);
  const [testStage, setTestStage] = useState<'stage1' | 'stage2'>(initialSession.testStage);
  const [selectedFeatureCard, setSelectedFeatureCard] = useState<FeatureCardData | null>(null);

  // Persist session in localStorage so messages/reloads never log the user out
  useEffect(() => {
    try {
      const sessionData: StoredSession = {
        isLoggedIn,
        activeRole,
        currentTab,
        user,
        staffInfo,
        testStage,
      };
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionData));
    } catch {
      // Ignore storage write errors
    }
  }, [isLoggedIn, activeRole, currentTab, user, staffInfo, testStage]);

  // Sync student state with server when logged in as student
  useEffect(() => {
    if (isLoggedIn && activeRole === 'student' && user.username) {
      fetch(`/api/student/${encodeURIComponent(user.username)}/state`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.user) {
            setUser((prev) => ({
              ...prev,
              ...data.user,
              badges: prev.badges,
            }));
            if (data.user.isLockedOut) {
              setCurrentTab('locked-screen');
            }
          }
        })
        .catch(() => {});
    }
  }, [isLoggedIn, activeRole, user.username]);

  // Tab Navigation Handler with strict auth & role guards
  const handleNavigate = (tab: NavigationTab) => {
    const publicTabs: NavigationTab[] = ['login', 'register', 'landing', 'academic-sources'];
    if (!isLoggedIn && !publicTabs.includes(tab)) {
      setCurrentTab('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Role guard: Students CANNOT navigate to PDR Panel or Admin Panel
    if (tab === 'pdr-panel' && activeRole !== 'counselor' && activeRole !== 'admin') {
      setCurrentTab('login');
      return;
    }
    if (tab === 'admin-panel' && activeRole !== 'admin') {
      setCurrentTab('login');
      return;
    }

    // Locked student guard (only when currently logged in as a locked student)
    if (
      isLoggedIn &&
      activeRole === 'student' &&
      user.isLockedOut &&
      tab !== 'locked-screen' &&
      tab !== 'login' &&
      tab !== 'register' &&
      tab !== 'landing'
    ) {
      setCurrentTab('locked-screen');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSelectedFeatureCard(null);
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // XP & Progression update
  const handleUpdateXp = (additionalXp: number) => {
    setUser((prev) => {
      const newXp = prev.xp + additionalXp;
      let newLevel = prev.level;
      let newLeague = prev.league;
      let newXpGoal = prev.xpForNextLevel;

      if (newXp >= prev.xpForNextLevel) {
        newLevel += 1;
        newLeague = 'Gümüş';
        newXpGoal = prev.xpForNextLevel + 1000;
      }

      const updatedBadges = prev.badges.map((b) =>
        b.id === 'b3' || b.id === 'b4' ? { ...b, unlocked: true, unlockedDate: 'Bugün' } : b
      );

      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        league: newLeague,
        xpForNextLevel: newXpGoal,
        badges: updatedBadges,
      };
    });
  };

  // Role-separated Auth Handler
  const handleAuthSuccess = (payload: {
    role: UserRole;
    user?: UserProfile;
    staffInfo?: StaffInfo;
  }) => {
    setActiveRole(payload.role);
    setIsLoggedIn(true);

    if (payload.role === 'counselor' && payload.staffInfo) {
      setStaffInfo(payload.staffInfo);
      setCurrentTab('pdr-panel');
      return;
    }

    if (payload.role === 'admin' && payload.staffInfo) {
      setStaffInfo(payload.staffInfo);
      setCurrentTab('admin-panel');
      return;
    }

    if (payload.user) {
      const mergedUser: UserProfile = {
        ...initialUserProfile,
        ...payload.user,
        badges: initialUserProfile.badges,
      };
      setUser(mergedUser);
      setStaffInfo(null);

      if (mergedUser.isLockedOut) {
        setCurrentTab('locked-screen');
      } else if (mergedUser.addictionTestStatus === 'pending') {
        setTestStage('stage1');
        setCurrentTab('addiction-test');
      } else if (mergedUser.requiresStage2Test) {
        setTestStage('stage2');
        setCurrentTab('addiction-test');
      } else {
        setCurrentTab('home');
      }
    }
  };

  // Register Handler: Student registration goes straight to Stage 1 Dependency Test
  const handleRegisterSuccess = (newUser: UserProfile) => {
    setActiveRole('student');
    setStaffInfo(null);
    setUser({
      ...initialUserProfile,
      ...newUser,
      badges: initialUserProfile.badges,
    });
    setIsLoggedIn(true);
    setTestStage('stage1');
    setCurrentTab('addiction-test');
  };

  // Dependency Test Completion Handler (Stage 1 or Stage 2)
  const handleTestCompleted = (updatedUser: UserProfile, passed: boolean) => {
    setUser((prev) => ({
      ...prev,
      ...updatedUser,
      badges: prev.badges,
    }));

    if (passed) {
      setCurrentTab('home');
    } else {
      setCurrentTab('locked-screen');
    }
  };

  // Trigger Stage 2 Dependency Test dynamically from DertBot or Profile
  const handleTriggerStage2Test = () => {
    setTestStage('stage2');
    setCurrentTab('addiction-test');
  };

  // Unlock Student via Counselor PIN on LockedAccountScreen
  const handleUnlockStudent = (updatedUser: UserProfile) => {
    setUser((prev) => ({
      ...prev,
      ...updatedUser,
      badges: prev.badges,
    }));
    setCurrentTab('home');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setStaffInfo(null);
    setUser(initialUserProfile);
    setActiveRole('student');
    setCurrentTab('login');
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const mobileNavItems: { id: NavigationTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Ana Sayfa', icon: <Home className="w-5 h-5" /> },
    { id: 'scenarios', label: 'Senaryolar', icon: <Gamepad2 className="w-5 h-5" /> },
    { id: 'vent', label: 'Dertleşme', icon: <HeartHandshake className="w-5 h-5" /> },
    { id: 'profile', label: 'Profil', icon: <UserIcon className="w-5 h-5" /> },
  ];

  const renderContent = () => {
    // 1. Dedicated Role-Protected Counselor Panel
    if (currentTab === 'pdr-panel') {
      if (!isLoggedIn || (activeRole !== 'counselor' && activeRole !== 'admin') || !staffInfo) {
        return <LoginPage onNavigate={handleNavigate} onAuthSuccess={handleAuthSuccess} defaultRole="counselor" />;
      }
      return (
        <PdrCounselorPanel
          staffInfo={staffInfo}
          roleHeader={activeRole === 'admin' ? 'admin' : 'counselor'}
          onLogout={handleLogout}
        />
      );
    }

    // 2. Dedicated Role-Protected Non-PDR Owner Admin Panel
    if (currentTab === 'admin-panel') {
      if (!isLoggedIn || activeRole !== 'admin' || !staffInfo) {
        return <LoginPage onNavigate={handleNavigate} onAuthSuccess={handleAuthSuccess} defaultRole="admin" />;
      }
      return (
        <AdminControlPanel
          adminInfo={staffInfo}
          onLogout={handleLogout}
          onOpenPdrView={() => setCurrentTab('pdr-panel')}
        />
      );
    }

    if (currentTab === 'landing') {
      return <LandingPage onNavigate={handleNavigate} />;
    }

    if (currentTab === 'academic-sources') {
      return <AcademicSourcesPage onNavigate={handleNavigate} />;
    }

    if (currentTab === 'login') {
      return <LoginPage onNavigate={handleNavigate} onAuthSuccess={handleAuthSuccess} />;
    }

    if (currentTab === 'register') {
      return <RegisterPage onNavigate={handleNavigate} onRegisterSuccess={handleRegisterSuccess} />;
    }

    if (!isLoggedIn) {
      return <LoginPage onNavigate={handleNavigate} onAuthSuccess={handleAuthSuccess} />;
    }

    // 3. Locked Student Guard
    if (activeRole === 'student' && user.isLockedOut) {
      return (
        <LockedAccountScreen
          user={user}
          onNavigate={handleNavigate}
          onUnlockStudent={handleUnlockStudent}
          onLogout={handleLogout}
        />
      );
    }

    if (currentTab === 'addiction-test') {
      return (
        <AddictionTestPage
          user={user}
          testStage={testStage}
          onNavigate={handleNavigate}
          onTestCompleted={handleTestCompleted}
        />
      );
    }

    if (currentTab === 'locked-screen') {
      return (
        <LockedAccountScreen
          user={user}
          onNavigate={handleNavigate}
          onUnlockStudent={handleUnlockStudent}
          onLogout={handleLogout}
        />
      );
    }

    if (currentTab === 'home') {
      return (
        <HomePage
          user={user}
          onNavigateTab={handleNavigate}
          onUpdateXp={handleUpdateXp}
        />
      );
    }

    if (currentTab === 'profile') {
      return (
        <ProfilePage
          user={user}
          onLogout={handleLogout}
          onNavigateTab={handleNavigate}
          onStartBalanceCheck={() => {
            setTestStage('stage1');
            setCurrentTab('addiction-test');
          }}
        />
      );
    }

    if (currentTab === 'vent') {
      return (
        <DertBotPage
          user={user}
          onNavigate={handleNavigate}
          onTriggerStage2Test={handleTriggerStage2Test}
        />
      );
    }

    if (currentTab === 'cozumbot') {
      return <CozumBotPage user={user} onNavigate={handleNavigate} />;
    }

    if (currentTab === 'scenarios') {
      return (
        <SimulationPage
          user={user}
          onNavigate={handleNavigate}
          onUpdateXp={handleUpdateXp}
        />
      );
    }

    if (currentTab === 'create-scenario') {
      return (
        <ScenarioCreatorPage
          user={user}
          onNavigate={handleNavigate}
          onUpdateXp={handleUpdateXp}
        />
      );
    }

    const activeCard =
      selectedFeatureCard ||
      mainFeatureCards.find((c) => c.targetTab === currentTab) ||
      null;

    const tabTitleMap: Record<string, string> = {
      scenarios: 'Senaryolar & Seviye Yolu',
      leagues: 'Ligler & Sıralama',
      badges: 'Kazanılan Rozetler Koleksiyonu',
      'daily-streak': 'Günlük Seri & Sadakat',
    };

    return (
      <ComingSoonView
        card={activeCard}
        tabName={tabTitleMap[currentTab] || 'Oyun Bölgesi'}
        onBack={() => handleNavigate('home')}
        onNavigateTab={handleNavigate}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0d1323] text-slate-100 selection:bg-amber-400/30 selection:text-amber-200">
      <Navbar
        currentTab={currentTab}
        onNavigate={handleNavigate}
        user={user}
        activeRole={activeRole}
        staffName={staffInfo?.fullName}
        isLoggedIn={isLoggedIn}
        onLogout={handleLogout}
      />

      <main className="flex-1 pb-20 md:pb-10">{renderContent()}</main>

      {isLoggedIn && activeRole === 'student' && !user.isLockedOut && (
        <nav
          id="mobile-bottom-bar"
          aria-label="Mobil Alt Menü"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0d1323]/95 backdrop-blur-md border-t border-[#1d2845] px-3 py-1.5 flex items-center justify-around shadow-2xl"
        >
          {mobileNavItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                id={`mobile-bottom-tab-${item.id}`}
                onClick={() => handleNavigate(item.id)}
                className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all min-h-[44px] min-w-[52px] ${
                  isActive ? 'text-[#f59e0b] font-black' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div
                  className={`p-1 rounded-lg transition-transform ${
                    isActive ? 'bg-[#f59e0b]/20 scale-110 text-[#fbbf24]' : ''
                  }`}
                >
                  {item.icon}
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight font-bold whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
