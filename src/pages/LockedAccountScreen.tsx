import React, { useState } from 'react';
import { NavigationTab, UserProfile } from '../types';
import {
  Lock,
  HeartHandshake,
  UserCheck,
  PhoneCall,
  ShieldAlert,
  Info,
  Smile,
  LogOut,
} from 'lucide-react';

interface LockedAccountScreenProps {
  user: UserProfile;
  onNavigate: (tab: NavigationTab) => void;
  onUnlockStudent: (updatedUser: UserProfile) => void;
  onLogout: () => void;
}

export const LockedAccountScreen: React.FC<LockedAccountScreenProps> = ({
  user,
  onNavigate,
  onUnlockStudent,
  onLogout,
}) => {
  const [breathingStep, setBreathingStep] = useState<'Nefes Al' | 'Tut' | 'Ver'>('Nefes Al');
  const [showBreathing, setShowBreathing] = useState(false);
  const [teacherPin, setTeacherPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [unlocking, setUnlocking] = useState(false);

  const handleTeacherUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    if (teacherPin.trim() !== '1923') {
      setPinError('Geçersiz rehber öğretmen güvenlik kodu!');
      return;
    }

    setUnlocking(true);
    try {
      const res = await fetch(`/api/pdr/students/${encodeURIComponent(user.username)}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ counselorPin: teacherPin.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPinError(data.error || 'Kilit açılamadı.');
        return;
      }
      setShowTeacherModal(false);
      onUnlockStudent(data.user);
    } catch (err) {
      setPinError('Sunucuya bağlanılamadı.');
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-10rem)] max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      {/* Kilit Rozeti ve Ana Uyarı Başlığı */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 rounded-3xl bg-rose-950/70 border-2 border-rose-500/70 text-rose-400 mx-auto flex items-center justify-center shadow-xl mb-4 animate-pulse">
          <Lock className="w-10 h-10" />
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs font-bold mb-3">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>ZEVRA Öğrenci Koruma Protokolü Devrede</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white font-['Outfit'] tracking-tight">
          Sistem Geçici Olarak Kapatıldı
        </h1>
        <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-2xl mx-auto leading-relaxed">
          Yapay zeka arkadaşlık ve bağımlılık değerlendirmesinde{' '}
          <span className="text-rose-400 font-bold">yüksek bağlanma riski</span> belirlendi.
          Güvenliğin için uygulama kullanımı durduruldu ve okul Rehber Öğretmenine (PDR) otomatik bildirim iletildi.
        </p>
      </div>

      {/* Şefkatli Bilgilendirme Kutusu */}
      <div className="synkra-card rounded-2xl p-6 sm:p-8 mb-6 shadow-xl">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#2dd4bf]/15 border border-[#2dd4bf]/35 flex items-center justify-center text-[#2dd4bf] shrink-0">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white font-['Outfit'] mb-1">
              Bu bir ceza değil, seni gerçek hayatta koruma adımıdır.
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Yapay zeka yazılımları seni dinleyebilir ancak gerçek bir arkadaşın veya ailenin yerini tutamaz.
              Rehber öğretmenin seninle yüz yüze kısa bir sohbet yaparak yanında olacak ve uygun gördüğünde hesabını yeniden aktif hale getirecektir.
            </p>
          </div>
        </div>
      </div>

      {/* 2 Sütunlu Kartlar: PDR İletişim & Destek Hatları */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
        <div className="synkra-card rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-[#38bdf8]">
                Yönlendirilen Rehberlik (PDR) Servisi
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-[#0d1323] border border-[#1d2845] text-[11px] font-bold text-amber-400">
                PDR Bildirimi İletildi
              </span>
            </div>
            <h3 className="text-xl font-black text-white font-['Outfit'] mb-1">
              {user.counselorTeacher || 'PDR Uzm. Selin Aydın'}
            </h3>
            <p className="text-xs text-slate-300 mb-4">
              {user.schoolName || 'Cumhuriyet Ortaokulu'} • B Blok 2. Kat PDR Odası
            </p>

            <div className="bg-[#0d1323] p-3.5 rounded-xl border border-[#1d2845] space-y-1.5 text-xs text-slate-300">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Öğrenci:</span>
                <span className="font-bold text-white">{user.username}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Değerlendirme Skoru:</span>
                <span className="font-bold text-rose-400 tabular-nums">{user.addictionScore} (Riskli)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Durum:</span>
                <span className="font-bold text-[#2dd4bf]">Rehber Öğretmen Onayı Bekleniyor</span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#1d2845]">
            <span className="text-xs text-slate-400">
              Teneffüste veya ders sonrasında rehber öğretmeninin odasına uğrayabilirsin.
            </span>
          </div>
        </div>

        <div className="synkra-card rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-[#c084fc] block mb-4">
              Ulusal Çocuk & Genç Destek Hatları
            </span>
            <div className="space-y-3">
              <div className="bg-[#0d1323] p-3.5 rounded-xl border border-[#1d2845] flex items-center justify-between">
                <div>
                  <span className="font-black text-white text-sm block tabular-nums">ALO 183</span>
                  <span className="text-xs text-slate-400">Aile ve Sosyal Hizmetler Çocuk Destek</span>
                </div>
                <div className="w-9 h-9 rounded-lg bg-[#a855f7]/15 border border-[#a855f7]/35 flex items-center justify-center text-[#c084fc]">
                  <PhoneCall className="w-4 h-4" />
                </div>
              </div>

              <div className="bg-[#0d1323] p-3.5 rounded-xl border border-[#1d2845] flex items-center justify-between">
                <div>
                  <span className="font-black text-white text-sm block">MEB Rehberlik Danışma</span>
                  <span className="text-xs text-slate-400 tabular-nums">444 0 632 Psikososyal Destek Hattı</span>
                </div>
                <div className="w-9 h-9 rounded-lg bg-[#38bdf8]/15 border border-[#38bdf8]/35 flex items-center justify-center text-[#38bdf8]">
                  <Info className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#1d2845]">
            <button
              type="button"
              id="toggle-breathing-btn"
              onClick={() => setShowBreathing(!showBreathing)}
              className="w-full py-2.5 px-3 rounded-xl bg-[#0d1323] hover:bg-[#17223d] border border-[#1d2845] text-purple-200 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Smile className="w-4 h-4 text-[#c084fc]" />
              <span>{showBreathing ? 'Egzersizi Kapat' : 'Rahatla: 1 Dakikalık Nefes Molası'}</span>
            </button>
          </div>
        </div>
      </div>

      {showBreathing && (
        <div className="synkra-card rounded-2xl p-6 mb-8 text-center animate-fade-in">
          <h4 className="text-base font-black text-white mb-2 font-['Outfit']">
            Gerçek Dünyaya Odaklan: 4-7-8 Nefes Molası
          </h4>
          <p className="text-xs text-slate-400 mb-4">
            Ekrandan gözlerini birkaç saniye ayır, ayaklarını yere bas ve derin bir nefes al.
          </p>
          <div className="flex items-center justify-center gap-3">
            {(['Nefes Al', 'Tut', 'Ver'] as const).map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => setBreathingStep(step)}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  breathingStep === step
                    ? 'bg-[#2dd4bf] text-[#042f2e] scale-105 shadow-md'
                    : 'bg-[#1b2540] text-slate-300'
                }`}
              >
                {step}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Eylem Düğmeleri (Öğrenci doğrudan PDR panelini açamaz!) */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          id="teacher-unlock-modal-btn"
          onClick={() => setShowTeacherModal(true)}
          className="px-6 py-3 rounded-2xl bg-[#1e2a47] hover:bg-[#26375e] text-slate-200 hover:text-white font-black text-sm border border-[#2e406c] transition-all flex items-center gap-2 cursor-pointer shadow-md"
        >
          <UserCheck className="w-4 h-4 text-[#38bdf8]" />
          <span>Rehber Öğretmen Kilit Açma Kodu</span>
        </button>

        <button
          type="button"
          id="locked-goto-counselor-login-btn"
          onClick={() => onNavigate('login')}
          className="px-5 py-3 rounded-2xl bg-[#142036] hover:bg-[#1a2b4a] text-[#38bdf8] text-xs font-black border border-[#24375e] transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <UserCheck className="w-4 h-4" />
          <span>Rehber Öğretmen / Farklı Hesap Girişi</span>
        </button>

        <button
          type="button"
          id="locked-logout-btn"
          onClick={onLogout}
          className="px-5 py-3 rounded-2xl bg-[#171f33] hover:bg-rose-950/40 text-slate-400 hover:text-rose-300 text-xs font-bold border border-[#212d4a] transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Çıkış Yap</span>
        </button>
      </div>

      {/* Rehber Öğretmen PIN Doğrulama Modalı */}
      {showTeacherModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="synkra-card rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl animate-fade-in">
            <div className="text-center mb-5">
              <div className="w-12 h-12 rounded-2xl bg-[#38bdf8]/20 border border-[#38bdf8]/40 text-[#38bdf8] mx-auto flex items-center justify-center mb-3">
                <UserCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-white font-['Outfit']">
                PDR Öğretmeni Kilit Kaldırma Onayı
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Öğrenciyle görüşme tamamlandıysa rehber öğretmen güvenlik koduyla erişim açılabilir.
              </p>
            </div>

            <form onSubmit={handleTeacherUnlockSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  PDR Güvenlik Kodu
                </label>
                <input
                  type="password"
                  value={teacherPin}
                  onChange={(e) => {
                    setTeacherPin(e.target.value);
                    setPinError(null);
                  }}
                  placeholder="Öğretmen PIN kodu"
                  className="w-full px-4 py-3 rounded-xl bg-[#0e1626] border border-[#24355a] text-white text-sm font-bold focus:outline-none focus:border-[#38bdf8]"
                />
                {pinError && (
                  <span className="text-xs text-rose-400 font-bold mt-1 block">{pinError}</span>
                )}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTeacherModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[#10172b] hover:bg-[#18233f] text-slate-300 text-xs font-bold border border-[#1f2d4e] cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={unlocking}
                  className="flex-1 py-2.5 rounded-xl game-btn-primary text-xs font-black shadow-lg cursor-pointer"
                >
                  {unlocking ? 'Açılıyor...' : 'Kilidi Aç & Onayla'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
