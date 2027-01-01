import React from 'react';
import { Play, Shield, Trophy } from 'lucide-react';
import { UserProfile } from '../types';
import { ZevraLogo } from './ZevraLogo';

interface CharacterStageProps {
  user: UserProfile;
  onContinueQuest: () => void;
}

export const CharacterStage: React.FC<CharacterStageProps> = ({
  user,
  onContinueQuest,
}) => {
  return (
    <div className="synkra-card rounded-2xl p-6 sm:p-8 lg:p-10 shadow-xl overflow-hidden relative">
      {/* Top Brand Bar inside Hero Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-[#1d2845]">
        <div className="flex flex-wrap items-center gap-3">
          <ZevraLogo size="md" showWordmark={true} />
          <div className="border-l border-slate-700/80 pl-3">
            <div className="text-xs font-black text-sky-400 tracking-wide">
              Zero Exclusion, Voice, Respect & Awareness
            </div>
            <div className="text-[11px] font-semibold text-slate-300">
              Respect Beyond the Screen. <span className="text-teal-400">· Ekranın ötesinde saygı.</span>
            </div>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-[11px] font-bold text-sky-300">
          12–18 Yaş Dijital Rehber & Simülasyon Platformu
        </span>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* SOL: 2D KARAKTER SAHNESİ */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center text-center bg-[#0d1323] rounded-2xl border border-[#1d2845] p-6">
          <div className="bg-[#151f38] border border-[#25365e] text-slate-200 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold max-w-xs mb-5">
            <span className="text-[#38bdf8] font-bold mr-1">ZEVRA-BOT:</span>
            "Hazır mısın? Bugün ekranın ötesinde saygıyı birlikte koruyacağız!"
          </div>

          <div className="relative flex flex-col items-center">
            <div className="relative z-10 animate-character-idle select-none">
              <svg
                viewBox="0 0 200 220"
                className="w-40 h-44 sm:w-48 sm:h-52 drop-shadow-2xl"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="55" cy="85" r="14" fill="#2dd4bf" />
                <circle cx="145" cy="85" r="14" fill="#2dd4bf" />
                <rect x="94" y="32" width="12" height="24" rx="6" fill="#38bdf8" />
                <circle cx="100" cy="28" r="9" fill="#f59e0b" />
                <rect
                  x="48"
                  y="50"
                  width="104"
                  height="88"
                  rx="32"
                  fill="#1e2942"
                  stroke="#38bdf8"
                  strokeWidth="4"
                />
                <rect x="60" y="66" width="80" height="54" rx="20" fill="#0b1329" />
                <ellipse cx="80" cy="90" rx="9" ry="12" fill="#2dd4bf" />
                <circle cx="83" cy="86" r="3" fill="#ffffff" />
                <ellipse cx="120" cy="90" rx="9" ry="12" fill="#2dd4bf" />
                <circle cx="123" cy="86" r="3" fill="#ffffff" />
                <path
                  d="M93 103 Q100 110 107 103"
                  stroke="#f59e0b"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <path
                  d="M62 138 C62 138 72 188 100 188 C128 188 138 138 138 138 Z"
                  fill="#243354"
                  stroke="#2dd4bf"
                  strokeWidth="3.5"
                />
                <polygon
                  points="100,146 112,154 100,172 88,154"
                  fill="#f59e0b"
                  stroke="#b45309"
                  strokeWidth="1.5"
                />
                <circle cx="44" cy="154" r="13" fill="#38bdf8" />
                <circle cx="156" cy="154" r="13" fill="#38bdf8" />
                <rect x="74" y="186" width="20" height="14" rx="7" fill="#1e2942" />
                <rect x="106" y="186" width="20" height="14" rx="7" fill="#1e2942" />
              </svg>
            </div>

            <div className="w-44 sm:w-52 h-7 bg-[#151f38] border border-[#24355a] rounded-full flex items-center justify-center -mt-3">
              <div className="w-32 h-2.5 bg-[#2dd4bf]/20 rounded-full animate-podium-pulse" />
            </div>

            <div className="mt-3 text-xs font-semibold text-slate-300">
              <span className="font-bold text-white">{user.username}</span>
              <span className="text-slate-500 mx-1.5">·</span>
              <span className="text-[#2dd4bf]">Siber Muhafız</span>
            </div>
          </div>
        </div>

        {/* SAĞ: ANA GÖREV KARTI */}
        <div className="lg:col-span-6 flex flex-col justify-between bg-[#162139] rounded-2xl p-6 sm:p-8 border border-[#25365e]">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#f59e0b]">
                Bölüm 03 · Önerilen Görev
              </span>
              <span className="text-xs font-bold text-slate-400 tabular-nums">
                Sv. {user.level}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight font-['Outfit']">
              Oyun Grubundaki Tehdit
            </h2>
            <p className="text-slate-300 text-sm mt-2.5 leading-relaxed">
              Online oyun lobisinde bir arkadaşına haksız yere yükleniliyor.
              Hemen müdahale et, doğru hamleleri seç ve zorbalığı durdur.
            </p>
          </div>

          <div className="space-y-4 mt-6">
            <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-300 pt-4 border-t border-[#223257] tabular-nums">
              <span className="flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-[#fbbf24]" />
                +120 XP Ödül
              </span>
              <span className="text-slate-500">·</span>
              <span className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#2dd4bf]" />
                Zorba Savar Rozeti
              </span>
            </div>

            <button
              id="continue-quest-button"
              onClick={onContinueQuest}
              className="game-btn-primary w-full py-3.5 px-6 rounded-xl font-black text-base flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Maceraya Devam Et</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
