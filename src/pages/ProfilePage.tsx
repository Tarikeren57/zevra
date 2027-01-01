import React from 'react';
import { Badge, NavigationTab, UserProfile } from '../types';
import { DynamicIcon } from '../components/DynamicIcon';
import {
  Trophy,
  Flame,
  Zap,
  Medal,
  Calendar,
  LogOut,
  Lock,
  Smile,
  ArrowLeft,
} from 'lucide-react';

interface ProfilePageProps {
  user: UserProfile;
  onLogout: () => void;
  onNavigateTab: (tab: NavigationTab) => void;
  onStartBalanceCheck: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  user,
  onLogout,
  onNavigateTab,
  onStartBalanceCheck,
}) => {
  const earnedBadges = user.badges.filter((b) => b.unlocked);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-7 animate-fade-in">
      {/* Üst Geri Dön Butonu */}
      <div>
        <button
          id="profile-back-home"
          onClick={() => onNavigateTab('home')}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#172138] border border-[#233357] text-slate-300 hover:text-white text-xs font-bold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Ana Sayfaya Dön</span>
        </button>
      </div>

      {/* Oyuncu Kimlik Kartı */}
      <section className="synkra-card rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-6 border-b border-[#1d2845]">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-[#0d1323] border border-[#2dd4bf]/60 flex items-center justify-center text-[#2dd4bf]">
                <Smile className="w-10 h-10" />
              </div>
              <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-md bg-[#f59e0b] text-[#1a1608] text-[10px] font-black tabular-nums">
                Sv. {user.level}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-white font-['Outfit']">
                  {user.username}
                </h1>
                <span className="px-2.5 py-0.5 rounded-md bg-[#0d1323] text-[#2dd4bf] text-xs font-bold border border-[#2dd4bf]/30">
                  {user.league}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Katılım: {user.joinDate}
              </p>
            </div>
          </div>

          <button
            id="profile-logout-button"
            onClick={onLogout}
            className="px-4 py-2 rounded-xl bg-[#0d1323] hover:bg-rose-950/40 border border-[#1d2845] hover:border-rose-500/50 text-slate-300 hover:text-rose-300 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Oturumu Kapat / Hesap Değiştir</span>
          </button>
        </div>

        {/* Temel Alanlar: Kullanıcı Adı, Lig, XP, Günlük Seri */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6">
          <div className="bg-[#0d1323] p-4 rounded-xl border border-[#1d2845]">
            <span className="text-[11px] font-bold text-slate-400 block mb-1">Kullanıcı</span>
            <span className="text-base font-black text-white truncate block">{user.username}</span>
          </div>

          <div className="bg-[#0d1323] p-4 rounded-xl border border-[#1d2845]">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#38bdf8] mb-1">
              <span>Lig</span>
              <Trophy className="w-3.5 h-3.5 text-[#fbbf24]" />
            </div>
            <span className="text-base font-black text-white block">{user.league}</span>
          </div>

          <div className="bg-[#0d1323] p-4 rounded-xl border border-[#1d2845]">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#a78bfa] mb-1">
              <span>Deneyim</span>
              <Zap className="w-3.5 h-3.5 text-[#a78bfa]" />
            </div>
            <span className="text-base font-black text-[#a78bfa] block tabular-nums">{user.xp} XP</span>
          </div>

          <div className="bg-[#0d1323] p-4 rounded-xl border border-[#1d2845]">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#fbbf24] mb-1">
              <span>Seri</span>
              <Flame className="w-3.5 h-3.5 fill-[#f59e0b] text-[#f59e0b]" />
            </div>
            <span className="text-base font-black text-[#fbbf24] block tabular-nums">🔥 {user.streakDays} Gün</span>
          </div>
        </div>

        {/* Dijital Denge Durumu (Öğrenci yalnızca kendi denge bilgisini görür, PDR paneline erişemez) */}
        <div className="mt-6 pt-6 border-t border-[#1d2845]">
          <div className="bg-[#0d1323] p-4 sm:p-5 rounded-xl border border-[#1d2845] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-black tracking-wide text-[#38bdf8]">
                  Dijital Denge & Sağlıklı Kullanım Durumu
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                    user.isLockedOut
                      ? 'bg-rose-950/70 text-rose-300 border border-rose-500/40'
                      : user.dependencyProfile === 'watch'
                      ? 'bg-amber-950/70 text-amber-300 border border-amber-500/40'
                      : 'bg-teal-950/70 text-[#2dd4bf] border border-teal-500/40'
                  }`}
                >
                  {user.isLockedOut
                    ? 'Kısıtlı (PDR Görüşmesi)'
                    : user.dependencyProfile === 'watch'
                    ? 'Dengeli Gözlem Modu'
                    : 'Sağlıklı Denge'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Son Test: {user.lastTestDate || 'Kayıt esnasında'} • Okul Rehber Öğretmenin:{' '}
                <strong className="text-white">
                  {user.counselorTeacher || 'PDR Uzm. Selin Aydın'}
                </strong>
              </p>
            </div>

            <button
              type="button"
              id="profile-retake-addiction-test-btn"
              onClick={onStartBalanceCheck}
              className="px-3.5 py-2 rounded-xl bg-[#131c31] hover:bg-[#1a2642] text-[#38bdf8] text-xs font-bold border border-[#223052] transition-all cursor-pointer whitespace-nowrap"
            >
              Dijital Denge Kontrolünü Yenile
            </button>
          </div>
        </div>
      </section>

      {/* KAZANILAN ROZETLER VİTRİNİ */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-white font-['Outfit'] flex items-center gap-2">
            <Medal className="w-5 h-5 text-[#fbbf24]" />
            <span>
              Kazanılan Rozetler ({earnedBadges.length} / {user.badges.length})
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {user.badges.map((badge: Badge) => {
            const isUnlocked = badge.unlocked;

            return (
              <div
                key={badge.id}
                id={`profile-badge-${badge.id}`}
                className={`p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                  isUnlocked
                    ? 'synkra-card border-[#f59e0b]/35'
                    : 'bg-[#0d1323] border-[#1b2745] opacity-55'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                    isUnlocked
                      ? 'bg-[#f59e0b]/15 border-[#f59e0b]/35 text-[#fbbf24]'
                      : 'bg-[#131c31] border-[#1d2845] text-slate-500'
                  }`}
                >
                  <DynamicIcon name={badge.icon} className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <h3 className="text-sm font-black text-white truncate">{badge.name}</h3>
                    {isUnlocked ? (
                      <span className="text-[10px] font-black text-[#2dd4bf] bg-[#2dd4bf]/20 px-2 py-0.5 rounded">
                        Kazanıldı
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Kilitli
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 leading-normal">{badge.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
