import React from 'react';
import { FeatureCardData } from '../types';
import { DynamicIcon } from './DynamicIcon';
import { ArrowRight, Sparkles, Lock } from 'lucide-react';

interface FeatureCardProps {
  card: FeatureCardData;
  onClick: (card: FeatureCardData) => void;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({ card, onClick }) => {
  // Color configuration mapping based on user accent preferences: purple, blue, green
  const getTheme = (accent: FeatureCardData['accent']) => {
    switch (accent) {
      case 'purple':
        return {
          border: 'border-purple-500/30 hover:border-purple-500/60',
          bgGlow: 'group-hover:bg-purple-600/10',
          iconBg: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
          badge: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
          btn: 'bg-purple-600/20 hover:bg-purple-600 text-purple-200 hover:text-white border-purple-500/40',
        };
      case 'green':
        return {
          border: 'border-emerald-500/30 hover:border-emerald-500/60',
          bgGlow: 'group-hover:bg-emerald-600/10',
          iconBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
          badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
          btn: 'bg-emerald-600/20 hover:bg-emerald-600 text-emerald-200 hover:text-white border-emerald-500/40',
        };
      case 'blue':
        return {
          border: 'border-sky-500/30 hover:border-sky-500/60',
          bgGlow: 'group-hover:bg-sky-600/10',
          iconBg: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
          badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
          btn: 'bg-sky-600/20 hover:bg-sky-600 text-sky-200 hover:text-white border-sky-500/40',
        };
      case 'rose':
        return {
          border: 'border-rose-500/30 hover:border-rose-500/60',
          bgGlow: 'group-hover:bg-rose-600/10',
          iconBg: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
          badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
          btn: 'bg-rose-600/20 hover:bg-rose-600 text-rose-200 hover:text-white border-rose-500/40',
        };
      case 'indigo':
        return {
          border: 'border-indigo-500/30 hover:border-indigo-500/60',
          bgGlow: 'group-hover:bg-indigo-600/10',
          iconBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
          badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
          btn: 'bg-indigo-600/20 hover:bg-indigo-600 text-indigo-200 hover:text-white border-indigo-500/40',
        };
      default:
        return {
          border: 'border-amber-500/30 hover:border-amber-500/60',
          bgGlow: 'group-hover:bg-amber-600/10',
          iconBg: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
          badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
          btn: 'bg-amber-600/20 hover:bg-amber-600 text-amber-200 hover:text-white border-amber-500/40',
        };
    }
  };

  const theme = getTheme(card.accent);

  return (
    <div
      id={`feature-card-${card.id}`}
      onClick={() => onClick(card)}
      className={`group relative rounded-3xl bg-[#0f1a38]/85 backdrop-blur-sm p-6 sm:p-7 border ${theme.border} transition-all duration-300 hover:-translate-y-1.5 shadow-xl hover:shadow-2xl cursor-pointer flex flex-col justify-between overflow-hidden`}
    >
      {/* Background Soft Glow */}
      <div
        className={`absolute inset-0 transition-colors duration-300 pointer-events-none ${theme.bgGlow}`}
      />

      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <span
            className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${theme.badge} whitespace-nowrap`}
          >
            {card.tag}
          </span>
          <span className="text-[11px] font-semibold text-slate-300 bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-700/60 flex items-center gap-1 whitespace-nowrap">
            <Sparkles className="w-3 h-3 text-amber-400" />
            Geliştiriliyor
          </span>
        </div>

        {/* Icon & Title */}
        <div className="flex items-start gap-4 mb-3">
          <div
            className={`w-13 h-13 rounded-2xl flex items-center justify-center p-3 border shrink-0 transition-transform duration-300 group-hover:scale-110 shadow-md ${theme.iconBg}`}
          >
            <DynamicIcon name={card.icon} className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white group-hover:text-slate-100 transition-colors">
              {card.title}
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              {card.category}
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-slate-300 text-sm leading-relaxed mb-6 font-normal">
          {card.shortDesc}
        </p>
      </div>

      {/* Action Footer */}
      <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
        <span className="text-xs text-slate-400 font-medium">
          Keşfetmek için tıkla
        </span>
        <button
          id={`feature-card-btn-${card.id}`}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap min-h-[44px] ${theme.btn}`}
        >
          <span>Aç</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};
