import React from 'react';
import { Heart } from 'lucide-react';
import { NavigationTab } from '../types';
import { ZevraLogo } from './ZevraLogo';

interface FooterProps {
  onNavigate: (tab: NavigationTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="mt-auto border-t border-[#1d2845] bg-[#0a0f1d] text-slate-400 text-sm py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <ZevraLogo size="sm" showWordmark={false} />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-white font-black font-['Outfit'] text-sm tracking-[0.18em]">
                  ZEVRA
                </span>
                <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider">
                  Zero Exclusion, Voice, Respect & Awareness
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                <strong className="text-slate-200">Respect Beyond the Screen.</strong> — Ekranın ötesinde saygı.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-slate-300">
            <button
              id="footer-landing-link"
              onClick={() => onNavigate('landing')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Tanıtım
            </button>
            <button
              id="footer-home-link"
              onClick={() => onNavigate('home')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Ana Sayfa
            </button>
            <button
              id="footer-scenarios-link"
              onClick={() => onNavigate('scenarios')}
              className="hover:text-[#38bdf8] transition-colors cursor-pointer whitespace-nowrap"
            >
              Simülasyon (3 Rol)
            </button>
            <button
              id="footer-vent-link"
              onClick={() => onNavigate('vent')}
              className="hover:text-[#2dd4bf] transition-colors cursor-pointer whitespace-nowrap"
            >
              DertBot
            </button>
            <button
              id="footer-cozumbot-link"
              onClick={() => onNavigate('cozumbot')}
              className="hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              ÇözümBot
            </button>
            <button
              id="footer-academic-link"
              onClick={() => onNavigate('academic-sources')}
              className="hover:text-purple-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              Bilimsel Makaleler (PDF)
            </button>
            <button
              id="footer-login-link"
              onClick={() => onNavigate('login')}
              className="hover:text-[#f59e0b] transition-colors cursor-pointer whitespace-nowrap"
            >
              Giriş Portalları
            </button>
          </div>

          <div className="text-xs text-slate-400 flex items-center gap-1.5 whitespace-nowrap">
            <span>Nazik ol, kalkanını koru</span>
            <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
          </div>
        </div>
      </div>
    </footer>
  );
};
