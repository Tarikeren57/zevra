import React, { useState } from 'react';
import { NavigationTab, UserProfile, UserRole } from '../types';
import { ZevraLogo } from './ZevraLogo';
import {
  Flame,
  Trophy,
  Menu,
  X,
  LogIn,
  UserPlus,
  Lock,
  LogOut,
  HeartHandshake,
  Settings,
} from 'lucide-react';

interface NavbarProps {
  currentTab: NavigationTab;
  onNavigate: (tab: NavigationTab) => void;
  user: UserProfile;
  activeRole: UserRole;
  staffName?: string;
  isLoggedIn: boolean;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onNavigate,
  user,
  activeRole,
  staffName,
  isLoggedIn,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [streakTooltip, setStreakTooltip] = useState(false);

  const navItems: { id: NavigationTab; label: string }[] = [
    { id: 'home', label: 'Ana Sayfa' },
    { id: 'scenarios', label: 'Simülasyon' },
    { id: 'vent', label: 'DertBot' },
    { id: 'cozumbot', label: 'ÇözümBot' },
    { id: 'academic-sources', label: 'Kaynaklar' },
    { id: 'profile', label: 'Profil' },
  ];

  const handleNavClick = (tab: NavigationTab) => {
    onNavigate(tab);
    setMobileMenuOpen(false);
  };

  const xpPercent = Math.min(100, Math.round((user.xp / user.xpForNextLevel) * 100));

  return (
    <header className="sticky top-0 z-40 bg-[#0d1323]/90 backdrop-blur-md border-b border-[#1d2845]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-8 h-16">
          {/* Zone 1: ZEVRA Logo & Wordmark */}
          <div
            id="nav-logo"
            onClick={() => {
              if (!isLoggedIn) handleNavClick('landing');
              else if (activeRole === 'counselor') handleNavClick('pdr-panel');
              else if (activeRole === 'admin') handleNavClick('admin-panel');
              else handleNavClick('home');
            }}
            className="flex items-center gap-3 cursor-pointer group select-none whitespace-nowrap shrink-0"
            title="ZEVRA — Zero Exclusion, Voice, Respect & Awareness | Ekranın ötesinde saygı."
          >
            <ZevraLogo size="sm" showWordmark={true} />
            <span className="hidden xl:inline-block text-[10px] font-bold tracking-wider uppercase text-sky-400/90 border-l border-slate-700/80 pl-2.5">
              Ekranın Ötesinde Saygı
            </span>
          </div>

          {/* Zone 2: Concise Single-Line Nav Links */}
          {isLoggedIn && activeRole === 'student' && (
            <nav className="hidden md:flex items-center gap-1.5">
              {navItems.map((item) => {
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    id={`nav-link-${item.id}`}
                    onClick={() => handleNavClick(item.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#18233d] text-white border border-[#26365c]'
                        : 'text-slate-300 hover:text-white hover:bg-[#131c31]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          )}

          {isLoggedIn && activeRole === 'counselor' && (
            <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-[#38bdf8] whitespace-nowrap shrink-0">
              <HeartHandshake className="w-4 h-4" />
              <span>PDR Rehberlik Oturumu</span>
            </div>
          )}

          {isLoggedIn && activeRole === 'admin' && (
            <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-[#f59e0b] whitespace-nowrap shrink-0">
              <Settings className="w-4 h-4" />
              <span>Özel Yönetici Oturumu</span>
            </div>
          )}

          {/* Zone 3: Primary Action / Student Progression */}
          <div className="flex items-center gap-2.5 shrink-0">
            {isLoggedIn && activeRole === 'student' ? (
              <>
                <div className="relative">
                  <button
                    id="streak-indicator"
                    onClick={() => handleNavClick('daily-streak')}
                    onMouseEnter={() => setStreakTooltip(true)}
                    onMouseLeave={() => setStreakTooltip(false)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#161b26] border border-[#f59e0b]/35 text-[#fbbf24] hover:border-[#f59e0b]/60 transition-colors cursor-pointer font-bold text-xs tabular-nums whitespace-nowrap shrink-0"
                    title={`${user.streakDays} günlük seri`}
                  >
                    <Flame className="w-3.5 h-3.5 fill-[#f59e0b] text-[#f59e0b]" />
                    <span>{user.streakDays}</span>
                  </button>

                  {streakTooltip && (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2.5 py-1 bg-[#131c31] border border-[#223052] text-amber-200 text-xs font-bold rounded-lg shadow-xl whitespace-nowrap pointer-events-none z-50">
                      🔥 {user.streakDays} günlük seri
                    </div>
                  )}
                </div>

                <div
                  id="xp-league-badge"
                  onClick={() => handleNavClick('leagues')}
                  className="hidden sm:flex flex-col justify-center px-3 py-1 rounded-lg bg-[#131c31] border border-[#223052] hover:border-[#38bdf8]/50 transition-colors cursor-pointer"
                  title="Lig & Deneyim Puanı"
                >
                  <div className="flex items-center justify-between gap-3 text-[11px] font-bold mb-1 tabular-nums whitespace-nowrap">
                    <span className="text-[#38bdf8] flex items-center gap-1">
                      <Trophy className="w-3 h-3 text-[#fbbf24]" />
                      {user.league}
                    </span>
                    <span className="text-slate-300">
                      {user.xp} / {user.xpForNextLevel} XP
                    </span>
                  </div>
                  <div className="w-28 bg-[#0b101d] h-1 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-[#38bdf8] to-[#2dd4bf] h-full rounded-full transition-all duration-300"
                      style={{ width: `${xpPercent}%` }}
                    />
                  </div>
                </div>

                <button
                  id="nav-profile-avatar"
                  onClick={() => handleNavClick('profile')}
                  className="w-9 h-9 rounded-lg bg-[#18233d] border border-[#283a63] hover:border-[#38bdf8] flex items-center justify-center text-white font-black text-xs transition-colors relative cursor-pointer shrink-0"
                  title={`${user.username} Profili`}
                >
                  <span className="text-[#2dd4bf]">
                    {user.username.slice(0, 2).toUpperCase()}
                  </span>
                  {user.isLockedOut && (
                    <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-rose-500 rounded-full border-2 border-[#0d1323] flex items-center justify-center">
                      <Lock className="w-2 h-2 text-white" />
                    </span>
                  )}
                </button>
              </>
            ) : isLoggedIn ? (
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-xs font-semibold text-slate-300 whitespace-nowrap">
                  {staffName}
                </span>
                <button
                  type="button"
                  id="nav-staff-logout"
                  onClick={onLogout}
                  className="px-3.5 py-1.5 rounded-lg bg-[#162139] hover:bg-rose-950/50 text-slate-200 hover:text-rose-300 text-xs font-bold border border-[#24355a] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Çıkış Yap</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  id="nav-login-btn"
                  onClick={() => handleNavClick('login')}
                  className="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-slate-200 hover:text-white hover:bg-[#162139] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-4 h-4 text-[#38bdf8]" />
                  <span>Giriş Yap</span>
                </button>
                <button
                  id="nav-register-btn"
                  onClick={() => handleNavClick('register')}
                  className="game-btn-primary px-4 py-1.5 rounded-lg text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Kayıt Ol</span>
                </button>
              </div>
            )}

            {/* Mobile Hamburger */}
            <div className="flex md:hidden items-center">
              <button
                id="mobile-menu-toggle"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="w-9 h-9 rounded-lg bg-[#131c31] border border-[#223052] flex items-center justify-center text-slate-200 hover:text-white"
                aria-label="Menü"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#11182b] border-b border-[#223052] px-4 py-4 space-y-2">
          {isLoggedIn && activeRole === 'student' ? (
            <>
              <div className="p-3 bg-[#0d1323] rounded-xl border border-[#1d2845] mb-3">
                <div className="flex items-center justify-between text-xs font-bold mb-1.5 tabular-nums">
                  <span className="text-[#38bdf8] flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5 text-[#fbbf24]" />
                    {user.league} Ligi
                  </span>
                  <span className="text-slate-300">
                    {user.xp} / {user.xpForNextLevel} XP
                  </span>
                </div>
                <div className="w-full bg-[#090e1a] h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-[#38bdf8] to-[#2dd4bf] h-full rounded-full"
                    style={{ width: `${xpPercent}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    id={`mobile-nav-${item.id}`}
                    onClick={() => handleNavClick(item.id)}
                    className={`py-2.5 px-3 rounded-xl text-sm font-bold text-center ${
                      currentTab === item.id
                        ? 'bg-[#1e2d4f] text-white'
                        : 'bg-[#162139] text-slate-300'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-[#1d2845] flex gap-2 mt-2">
                <button
                  id="mobile-nav-landing"
                  onClick={() => handleNavClick('landing')}
                  className="flex-1 py-2 text-xs font-bold text-slate-400 hover:text-white"
                >
                  Tanıtım Sayfası
                </button>
                <button
                  id="mobile-nav-logout"
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="py-2 px-3 text-xs font-bold text-rose-400 hover:text-rose-300"
                >
                  Çıkış / Rol Değiştir
                </button>
              </div>
            </>
          ) : isLoggedIn ? (
            <button
              onClick={() => {
                onLogout();
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 rounded-xl bg-rose-950/40 text-rose-300 font-bold text-sm"
            >
              Oturumu Kapat
            </button>
          ) : (
            <div className="space-y-2">
              <button
                id="mobile-login"
                onClick={() => handleNavClick('login')}
                className="w-full py-2.5 rounded-xl bg-[#162139] text-slate-200 font-bold text-sm"
              >
                Giriş Yap
              </button>
              <button
                id="mobile-register"
                onClick={() => handleNavClick('register')}
                className="w-full py-2.5 rounded-xl game-btn-primary font-black text-sm text-center block"
              >
                Kayıt Ol
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
