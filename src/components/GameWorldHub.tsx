import React from 'react';
import { NavigationTab, UserProfile } from '../types';
import {
  Gamepad2,
  HeartHandshake,
  Trophy,
  Medal,
  Sparkles,
  ArrowRight,
  Shield,
  CheckCircle2,
  Lock,
  Compass,
} from 'lucide-react';

interface GameWorldHubProps {
  user: UserProfile;
  onNavigate: (tab: NavigationTab) => void;
  onSelectScenarioQuest: () => void;
}

export const GameWorldHub: React.FC<GameWorldHubProps> = ({
  user,
  onNavigate,
}) => {
  const earnedBadgesCount = user.badges.filter((b) => b.unlocked).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#1d2845] pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white font-['Outfit'] tracking-tight flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#38bdf8]" />
            <span>Siber Dünya Bölgeleri</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Bölgeleri keşfet, rozetleri topla ve kalkanını güçlendir.
          </p>
        </div>
      </div>

      {/* Synkra Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 1. SENARYOLAR (Span 8) */}
        <div
          id="hub-scenarios-tile"
          onClick={() => onNavigate('scenarios')}
          className="lg:col-span-8 synkra-card synkra-card-interactive rounded-2xl p-6 sm:p-7 cursor-pointer group flex flex-col justify-between gap-6"
        >
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#192642] border border-[#2a3f6b] flex items-center justify-center text-[#38bdf8]">
                  <Gamepad2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-white font-['Outfit'] group-hover:text-[#38bdf8] transition-colors">
                    Senaryolar & Seviye Yolu
                  </h3>
                  <span className="text-xs text-slate-400">
                    İnteraktif Hikayeler · 3. Seviye Açık
                  </span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#38bdf8] group-hover:translate-x-1 transition-all" />
            </div>

            <p className="text-slate-300 text-sm mb-5 leading-relaxed">
              Sosyal medya dedikoduları, oyun içi küfürler ve sahte hesap durumlarında kendi kararlarınla olay örgüsünü yönet.
            </p>

            {/* Seviye Yolu */}
            <div className="bg-[#0d1323] p-4 rounded-xl border border-[#1d2845]">
              <div className="flex items-center justify-between relative">
                <div className="absolute top-1/2 left-6 right-6 -translate-y-1/2 h-0.5 bg-[#1e2a47]" />
                <div className="absolute top-1/2 left-6 w-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-[#2dd4bf] to-[#38bdf8]" />

                {[1, 2].map((lvl) => (
                  <div key={lvl} className="relative z-10 flex flex-col items-center">
                    <div className="w-9 h-9 rounded-xl bg-[#2dd4bf] text-[#042f2e] flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-300 mt-1.5">
                      Bölüm {lvl}
                    </span>
                  </div>
                ))}

                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-10 h-10 rounded-xl bg-[#f59e0b] text-[#1f1605] font-black text-sm flex items-center justify-center border-2 border-white">
                    3
                  </div>
                  <span className="text-[11px] font-bold text-[#f59e0b] mt-1.5">Aktif Görev</span>
                </div>

                <div className="relative z-10 flex flex-col items-center opacity-55">
                  <div className="w-9 h-9 rounded-xl bg-[#162139] border border-[#273961] text-slate-400 flex items-center justify-center">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 mt-1.5">Bölüm 4</span>
                </div>

                <div className="relative z-10 flex flex-col items-center opacity-55">
                  <div className="w-9 h-9 rounded-xl bg-[#162139] border border-[#273961] text-slate-400 flex items-center justify-center">
                    <Trophy className="w-3.5 h-3.5 text-amber-400/70" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 mt-1.5">Final</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. DERTBOT & ÇÖZÜMBOT (Span 4) */}
        <div
          id="hub-vent-tile"
          onClick={() => onNavigate('vent')}
          className="lg:col-span-4 synkra-card synkra-card-interactive rounded-2xl p-6 cursor-pointer group flex flex-col justify-between gap-5"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-[#122b2f] border border-[#1d4c52] flex items-center justify-center text-[#2dd4bf]">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-[#2dd4bf]">Güvenli Sığınak</span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-white font-['Outfit'] group-hover:text-[#2dd4bf] transition-colors mb-1.5">
              DertBot ile Konuş
            </h3>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Canını sıkan bir siber zorbalık durumu mu var? Olumlu düşünmeni sağlayan dijital rehberin burada.
            </p>
          </div>

          <div className="bg-[#0d1323] p-3.5 rounded-xl border border-[#1d2845] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300">Adım Adım Plan:</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate('cozumbot');
                }}
                className="text-[#38bdf8] hover:underline font-bold cursor-pointer"
              >
                ÇözümBot'u Aç →
              </button>
            </div>
            <span className="text-[11px] text-slate-400 block">
              Hiçbir şey senin suçun değil. Güvenle paylaşabilirsin.
            </span>
          </div>
        </div>

        {/* 3. LİG SIRALAMASI (Span 4) */}
        <div
          id="hub-leagues-tile"
          onClick={() => onNavigate('leagues')}
          className="lg:col-span-4 synkra-card synkra-card-interactive rounded-2xl p-5 sm:p-6 cursor-pointer group flex flex-col justify-between gap-4"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#16233d] border border-[#243863] flex items-center justify-center text-[#38bdf8]">
                <Trophy className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-400">Haftalık Sıralama</span>
            </div>
            <h3 className="text-lg font-black text-white font-['Outfit'] group-hover:text-[#38bdf8] transition-colors">
              Ligler
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              XP kazanarak Bronz Ligden Gümüş ve Altın Lige yüksel.
            </p>

            <div className="mt-4 bg-[#0d1323] p-3 rounded-xl border border-[#1d2845] space-y-2 tabular-nums">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-amber-400">1. SiberEge</span>
                <span className="text-slate-400">920 XP</span>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-[#2dd4bf] bg-[#14223a] px-2.5 py-1 rounded-lg">
                <span>3. {user.username} (Sen)</span>
                <span>{user.xp} XP</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1d2845] flex items-center justify-between text-xs font-bold text-[#38bdf8]">
            <span>Lig Tablosu</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* 4. ROZET KOLEKSİYONU (Span 4) */}
        <div
          id="hub-badges-tile"
          onClick={() => onNavigate('badges')}
          className="lg:col-span-4 synkra-card synkra-card-interactive rounded-2xl p-5 sm:p-6 cursor-pointer group flex flex-col justify-between gap-4"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#241b36] border border-[#3a2b57] flex items-center justify-center text-[#c084fc]">
                <Medal className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-[#c084fc] tabular-nums">
                {earnedBadgesCount} / {user.badges.length} Açık
              </span>
            </div>
            <h3 className="text-lg font-black text-white font-['Outfit'] group-hover:text-[#c084fc] transition-colors">
              Rozetler
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Görevleri tamamladıkça yeni siber koruma unvanları aç.
            </p>

            <div className="mt-4 bg-[#0d1323] p-3 rounded-xl border border-[#1d2845] flex items-center justify-around">
              {user.badges.slice(0, 4).map((badge) => (
                <div
                  key={badge.id}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    badge.unlocked
                      ? 'bg-[#2a2112] border border-[#f59e0b]/40 text-[#fbbf24]'
                      : 'bg-[#151e34] border border-[#223052] text-slate-600'
                  }`}
                  title={badge.name}
                >
                  <Shield className="w-4 h-4" />
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#1d2845] flex items-center justify-between text-xs font-bold text-[#c084fc]">
            <span>Koleksiyonu Gör</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* 5. KENDİ SENARYONU OLUŞTUR (Span 4) */}
        <div
          id="hub-create-scenario-tile"
          onClick={() => onNavigate('create-scenario')}
          className="lg:col-span-4 synkra-card synkra-card-interactive rounded-2xl p-5 sm:p-6 cursor-pointer group flex flex-col justify-between gap-4"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#292014] border border-[#47371d] flex items-center justify-center text-[#fbbf24]">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-[#fbbf24]">AI Atölyesi</span>
            </div>
            <h3 className="text-lg font-black text-white font-['Outfit'] group-hover:text-[#fbbf24] transition-colors">
              Kendi Senaryonu Oluştur
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Karşılaştığın bir durumu yaz, yapay zeka ile interaktif simülasyona dönüştür.
            </p>

            <div className="mt-4 bg-[#0d1323] p-3 rounded-xl border border-[#1d2845] text-xs font-semibold text-slate-300">
              Topluluk oylamasına uygun senaryo kurgula ve XP kazan.
            </div>
          </div>

          <div className="pt-3 border-t border-[#1d2845] flex items-center justify-between text-xs font-bold text-[#fbbf24]">
            <span>Atölyeye Git</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </div>
  );
};
