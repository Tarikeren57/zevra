import React, { useState } from 'react';
import { NavigationTab, UserProfile } from '../types';
import { ZevraLogoMark } from '../components/ZevraLogo';
import { Lock, User, Mail, ArrowRight, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';

export function getZevraDeviceId(): string {
  try {
    let id = localStorage.getItem('zevra_device_id_v1');
    if (!id) {
      id = `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem('zevra_device_id_v1', id);
    }
    return id;
  } catch {
    return 'dev-default';
  }
}

interface RegisterPageProps {
  onNavigate: (tab: NavigationTab) => void;
  onRegisterSuccess: (user: UserProfile) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigate, onRegisterSuccess }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanUsername) {
      setErrorMessage('Lütfen bir kullanıcı adı belirle.');
      return;
    }
    if (cleanUsername.length < 2 || cleanUsername.length > 30) {
      setErrorMessage('Kullanıcı adı 2-30 karakter arasında olmalıdır.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMessage('Lütfen geçerli bir e-posta adresi gir (Örn: ogrenci@gmail.com).');
      return;
    }
    if (!password || password.length < 3) {
      setErrorMessage('Şifre en az 3 karakter olmalıdır.');
      return;
    }
    if (password !== passwordConfirm) {
      setErrorMessage('Şifreler birbiriyle eşleşmiyor.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUsername,
          email: cleanEmail,
          password,
          passwordConfirm,
          deviceId: getZevraDeviceId(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Kayıt sırasında bir sorun oluştu.');
        return;
      }
      onRegisterSuccess(data.user);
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
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-white border border-sky-400/40 mb-3 shadow-md">
              <ZevraLogoMark className="w-11 h-11" variant="onLight" />
            </div>
            <div className="text-[11px] font-black tracking-[0.2em] text-sky-400 uppercase mb-1">
              ZEVRA · Zero Exclusion, Voice, Respect & Awareness
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white font-['Outfit'] tracking-tight">
              ZEVRA'ya Kayıt Ol
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Kullanıcı adını, e-posta adresini ve şifreni belirleyerek güvenli hesabını oluştur.
            </p>
            <p className="text-[11px] font-semibold text-teal-400 mt-1">
              Respect Beyond the Screen. — Ekranın ötesinde saygı.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3 rounded-xl bg-rose-950/40 border border-rose-500/50 text-rose-300 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Form: Kullanıcı adı, E-posta, Şifre, Şifre tekrar */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="register-username"
                className="block text-xs font-black text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Kullanıcı Adı
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="register-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Kendine bir rumuz seç"
                  autoComplete="username"
                  disabled={isSubmitting}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0f172b] border border-[#1f2d4e] text-white placeholder-slate-500 text-sm font-bold focus:outline-none focus:border-[#2dd4bf] transition-all min-h-[44px] disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-xs font-black text-slate-300 uppercase tracking-wider mb-1.5"
              >
                E-Posta Adresi (Güvenlik & Kilit Doğrulaması İçin Zorunlu)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="register-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@ogrenci.edu.tr"
                  autoComplete="email"
                  disabled={isSubmitting}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0f172b] border border-[#1f2d4e] text-white placeholder-slate-500 text-sm font-bold focus:outline-none focus:border-[#2dd4bf] transition-all min-h-[44px] disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-black text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Şifre
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Şifren (en az 6 karakter)"
                  autoComplete="new-password"
                  disabled={isSubmitting}
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#0f172b] border border-[#1f2d4e] text-white placeholder-slate-500 text-sm font-bold focus:outline-none focus:border-[#2dd4bf] transition-all min-h-[44px] disabled:opacity-60"
                />
                <button
                  type="button"
                  id="register-toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 min-h-[44px]"
                  aria-label="Şifreyi göster/gizle"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="register-password-confirm"
                className="block text-xs font-black text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Şifre Tekrar
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="register-password-confirm"
                  type={showPasswordConfirm ? 'text' : 'password'}
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  placeholder="Şifreni tekrar yaz"
                  autoComplete="new-password"
                  disabled={isSubmitting}
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#0f172b] border border-[#1f2d4e] text-white placeholder-slate-500 text-sm font-bold focus:outline-none focus:border-[#2dd4bf] transition-all min-h-[44px] disabled:opacity-60"
                />
                <button
                  type="button"
                  id="register-toggle-password-confirm"
                  onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 min-h-[44px]"
                  aria-label="Şifre tekrarını göster/gizle"
                >
                  {showPasswordConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                id="register-submit-button"
                disabled={isSubmitting}
                className="game-btn-mint w-full py-3.5 px-4 rounded-xl font-black text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg min-h-[44px] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Kayıt Yapılıyor...</span>
                  </>
                ) : (
                  <>
                    <span>Kayıt Ol & İletişim Profilini Oluştur</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-[#1f2d4e] text-center">
            <p className="text-xs text-slate-400 font-bold">
              Zaten bir hesabın var mı?{' '}
              <button
                type="button"
                id="register-go-to-login"
                onClick={() => onNavigate('login')}
                className="text-[#f59e0b] hover:text-[#fbbf24] font-black underline ml-1 cursor-pointer min-h-[40px] inline-flex items-center"
              >
                Giriş Yap
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
