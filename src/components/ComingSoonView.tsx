import React from 'react';
import { FeatureCardData, NavigationTab } from '../types';
import { DynamicIcon } from './DynamicIcon';
import { ArrowLeft, Lock, Sparkles, Trophy } from 'lucide-react';

interface ComingSoonViewProps {
  card?: FeatureCardData | null;
  tabName?: string;
  onBack: () => void;
  onNavigateTab: (tab: NavigationTab) => void;
}

export const ComingSoonView: React.FC<ComingSoonViewProps> = ({
  card,
  tabName,
  onBack,
  onNavigateTab,
}) => {
  const title = card?.title || tabName || 'Oyun Bölgesi';
  const icon = card?.icon || 'Compass';
  const teaser = card?.teaserText || 'Bu bölge yakında yeni siber kalkan görevleri ve sürprizlerle açılacak!';

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12 animate-fade-in">
      {/* Back button */}
      <div className="mb-6">
        <button
          id="coming-soon-back-btn"
          onClick={onBack}
          className="px-4 py-2 rounded-xl bg-[#172138] hover:bg-[#1f2c4a] text-slate-300 hover:text-white text-xs font-bold transition-colors flex items-center gap-2 border border-[#233357] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Ana Sayfaya Dön</span>
        </button>
      </div>

      {/* Main Feature Container */}
      <div className="synkra-card rounded-2xl p-6 sm:p-10 shadow-2xl text-center relative overflow-hidden">
        {/* Soft center glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-[#38bdf8]/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          {/* Locked Badge Icon */}
          <div className="relative mb-5">
            <div className="w-20 h-20 rounded-2xl bg-[#0d1323] border border-[#223052] flex items-center justify-center text-[#38bdf8] shadow-lg">
              <DynamicIcon name={icon} className="w-10 h-10 text-[#2dd4bf]" />
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg bg-[#f59e0b] text-[#1a1608] flex items-center justify-center border-2 border-[#0d1323] shadow">
              <Lock className="w-4 h-4" />
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-md bg-[#0d1323] border border-[#223052] text-[11px] font-bold text-[#f59e0b] mb-3 tracking-wide">
            Yakında Açılıyor
          </span>

          <h1 className="text-2xl sm:text-4xl font-black text-white font-['Outfit'] tracking-tight mb-3">
            {title}
          </h1>

          <p className="text-slate-300 text-sm sm:text-base max-w-lg mx-auto leading-relaxed mb-8">
            {teaser}
          </p>

          {/* Mini Game Teaser Box */}
          <div className="w-full max-w-md bg-[#0d1323] p-4 rounded-xl border border-[#1d2845] mb-8 text-left space-y-2 tabular-nums">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300">
              <span className="text-slate-400">Gerekli Seviye:</span>
              <span className="text-[#38bdf8]">Seviye 3+</span>
            </div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-300">
              <span className="text-slate-400">Tahmini Ödül:</span>
              <span className="text-[#f59e0b] flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5" /> +150 XP & Özel Rozet
              </span>
            </div>
          </div>

          {/* Primary Return Button */}
          <button
            id="coming-soon-return-home"
            onClick={onBack}
            className="game-btn-primary px-7 py-3 rounded-xl font-black text-sm shadow-xl flex items-center gap-2 cursor-pointer"
          >
            <span>Ana Sayfaya Dön</span>
          </button>
        </div>
      </div>
    </div>
  );
};
