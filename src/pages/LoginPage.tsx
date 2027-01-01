import React, { useState } from 'react';
import { NavigationTab, UserProfile, UserRole } from '../types';
import { ZevraLogoMark } from '../components/ZevraLogo';
import { getZevraDeviceId } from './RegisterPage';
import {
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  GraduationCap,
  HeartHandshake,
  Settings,
} from 'lucide-react';

interface LoginPageProps {
  onNavigate: (tab: NavigationTab) => void;
  onAuthSuccess: (payload: {
    role: UserRole;
    user?: UserProfile;
    staffInfo?: { id: string; username: string; fullName: string; title: string; schoolName?: string };
  }) => void;
  defaultRole?: UserRole;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigate,
  onAuthSuccess,
  defaultRole = 'student',
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(defaultRole);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const roleConfigs: Record<
    UserRole,
    {
      label: string;
      title: string;
      subtitle: string;
      icon: React.ReactNode;
      accentClass: string;
      demoAccounts: { label: string; user: string; pass: string }[];
    }
  > = {
    student: {
      label: 'Öğrenci / Genel',
      title: 'ZEVRA Kullanıcı Girişi',
      subtitle: 'Öğrenci hesabınla (veya admin/pdr bilgilerinle) hemen giriş yap.',
      icon: <GraduationCap className="w-7 h-7" />,
      accentClass: 'text-[#2dd4bf]',
      demoAccounts: [
        { label: 'Öğrenci (SiberKahraman)', user: 'SiberKahraman', pass: '123456' },
        { label: 'Gözlem Modu (ZeynepKaya)', user: 'ZeynepKaya', pass: '123456' },
        { label: 'PDR Paneli (pdr / pdr)', user: 'pdr', pass: 'pdr' },
        { label: 'Admin Paneli (admin / admin)', user: 'admin', pass: 'admin' },
      ],
    },
    counselor: {
      label: 'PDR Öğretmeni',
      title: 'Rehberlik (PDR) Girişi',
      subtitle: 'Öğrenci durumları, DertBot özetleri ve bildirimler için yetkili rehberlik girişi (pdr / pdr).',
      icon: <HeartHandshake className="w-7 h-7" />,
      accentClass: 'text-[#38bdf8]',
      demoAccounts: [{ label: 'PDR Rehber Öğretmen (pdr / pdr)', user: 'pdr', pass: 'pdr' }],
    },
    admin: {
      label: 'Özel Yönetici',
      title: 'Yönetici Kontrol Girişi',
      subtitle: 'PDR dışı tam sistem kontrolü, yapay zeka ayarları ve ham kayıt denetimi (admin / admin).',
      icon: <Settings className="w-7 h-7" />,
      accentClass: 'text-[#f59e0b]',
      demoAccounts: [{ label: 'Özel Yönetici (admin / admin)', user: 'admin', pass: 'admin' }],
    },
  };

  const activeConfig = roleConfigs[selectedRole];

  const handleRoleSwitch = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMessage(null);
    setUsername('');
    setPassword('');
  };

  const fillDemo = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!username.trim()) {
      setErrorMessage('Lütfen kullanıcı adını gir.');
      return;
    }
    if (!password) {
      setErrorMessage('Lütfen şifreni gir.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
          role: selectedRole,
          deviceId: getZevraDeviceId(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Giriş yapılamadı.');
        return;
      }

      if (data.role === 'counselor') {
        onAuthSuccess({ role: 'counselor', staffInfo: data.counselor });
      } else if (data.role === 'admin') {
        onAuthSuccess({ role: 'admin', staffInfo: data.admin });
      } else {
        onAuthSuccess({ role: 'student', user: data.user });
      }
    } catch (err) {
      setErrorMessage('Sunucuya bağlanılamadı. Lütfen tekrar dene.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-4 py-8 animate-fade-in">
      <div className="w-full max-w-md">
        <div className="synkra-card rounded-2xl p-6 sm:p-8 shadow-xl">
          {/* Role Switcher Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#0e1526] border border-[#1d2a4a] mb-6">
            {(['student', 'counselor', 'admin'] as UserRole[]).map((role) => {
              const active = selectedRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  id={`login-role-tab-${role}`}
                  onClick={() => handleRoleSwitch(role)}
                  className={`py-2 px-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1e2d4f] text-white shadow-sm border border-[#2f4578]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {roleConfigs[role].label}
                </button>
              );
            })}
          </div>

          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-white border border-sky-400/40 mb-3 shadow-md">
              <ZevraLogoMark className="w-11 h-11" variant="onLight" />
            </div>
            <div className="text-[11px] font-black tracking-[0.2em] text-sky-400 uppercase mb-1">
              ZEVRA · Zero Exclusion, Voice, Respect & Awareness
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white font-['Outfit'] tracking-tight">
              {activeConfig.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">{activeConfig.subtitle}</p>
            <p className="text-[11px] font-semibold text-teal-400 mt-1">
              Respect Beyond the Screen. — Ekranın ötesinde saygı.
            </p>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-5 p-3 rounded-xl bg-rose-950/40 border border-rose-500/50 text-rose-300 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-username"
                className="block text-xs font-black text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Kullanıcı Adı veya E-Posta
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="login-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={
                    selectedRole === 'counselor'
                      ? 'pdr'
                      : selectedRole === 'admin'
                      ? 'admin'
                      : 'Kullanıcı adın (veya pdr / admin)'
                  }
                  autoComplete="username"
                  disabled={isSubmitting}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0f172b] border border-[#1f2d4e] text-white placeholder-slate-500 text-sm font-bold focus:outline-none focus:border-[#38bdf8] transition-all min-h-[44px] disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-black text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Şifre
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Şifren"
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#0f172b] border border-[#1f2d4e] text-white placeholder-slate-500 text-sm font-bold focus:outline-none focus:border-[#38bdf8] transition-all min-h-[44px] disabled:opacity-60"
                />
                <button
                  type="button"
                  id="login-toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 min-h-[44px]"
                  aria-label="Şifreyi göster/gizle"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                id="login-submit-button"
                disabled={isSubmitting}
                className={`w-full py-3.5 px-4 rounded-xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg min-h-[44px] disabled:opacity-70 disabled:cursor-not-allowed ${
                  selectedRole === 'student'
                    ? 'game-btn-primary'
                    : selectedRole === 'counselor'
                    ? 'game-btn-mint'
                    : 'game-btn-primary'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Giriş Yapılıyor...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {selectedRole === 'counselor'
                        ? 'PDR Paneline Giriş Yap'
                        : selectedRole === 'admin'
                        ? 'Yönetici Paneline Giriş Yap'
                        : 'Giriş Yap'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Demo Credentials for Review Convenience */}
          <div className="mt-5 pt-4 border-t border-[#1f2d4e]">
            <span className="block text-[11px] font-bold text-slate-400 mb-2">
              Hızlı Test Hesapları ({activeConfig.label}):
            </span>
            <div className="flex flex-wrap gap-2">
              {activeConfig.demoAccounts.map((acc) => (
                <button
                  key={acc.user}
                  type="button"
                  onClick={() => fillDemo(acc.user, acc.pass)}
                  className="px-3 py-1.5 rounded-xl bg-[#0e1526] hover:bg-[#192542] border border-[#223258] text-xs font-bold text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  {acc.label} ({acc.user})
                </button>
              ))}
            </div>
          </div>

          {/* Altında: "Hesabın yok mu? Kayıt Ol" (Only for Student tab) */}
          {selectedRole === 'student' && (
            <div className="mt-5 pt-4 border-t border-[#1f2d4e] text-center">
              <p className="text-xs text-slate-400 font-bold">
                Hesabın yok mu?{' '}
                <button
                  type="button"
                  id="login-go-to-register"
                  onClick={() => onNavigate('register')}
                  className="text-[#2dd4bf] hover:text-[#5eead4] font-black underline ml-1 cursor-pointer min-h-[40px] inline-flex items-center"
                >
                  Kayıt Ol
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
