import React, { useState } from 'react';
import { NavigationTab, UserProfile } from '../types';
import { CharacterStage } from '../components/CharacterStage';
import { GameWorldHub } from '../components/GameWorldHub';
import { QuestModal } from '../components/QuestModal';
import { ShieldCheck, HeartHandshake, Gamepad2, BookOpen, ArrowRight } from 'lucide-react';

interface HomePageProps {
  user: UserProfile;
  onNavigateTab: (tab: NavigationTab) => void;
  onUpdateXp?: (additionalXp: number) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  user,
  onNavigateTab,
  onUpdateXp,
}) => {
  const [questModalOpen, setQuestModalOpen] = useState(false);

  const handleCompleteQuest = (xpEarned: number) => {
    if (onUpdateXp) {
      onUpdateXp(xpEarned);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 animate-fade-in">
      {/* 1. MERKEZİ SAHNE: 2D KARAKTER ALANI & "MACERANA DEVAM ET" ANA AKSİYONU */}
      <section id="central-character-stage">
        <CharacterStage
          user={user}
          onContinueQuest={() => onNavigateTab('scenarios')}
        />
      </section>

      {/* 1.5 TEMEL PLATFORM MODÜLLERİ (DertBot / ÇözümBot / 3 Rollü Simülasyon / Akademik Kaynaklar) */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => onNavigateTab('vent')}
          className="synkra-card synkra-card-interactive rounded-2xl p-5 text-left flex flex-col justify-between gap-3 cursor-pointer"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#2dd4bf]">
                Modül 01 · Dinleyici
              </span>
              <HeartHandshake className="w-5 h-5 text-[#2dd4bf]" />
            </div>
            <h3 className="text-base font-black text-white">Dert Bot</h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Yargılamadan dinleyen, duygularını ifade etmene yardımcı olan ve bağımlılık sınırlarını koruyan dijital dinleyici.
            </p>
          </div>
          <span className="text-xs font-bold text-[#2dd4bf] flex items-center gap-1">
            DertBot ile Konuş <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          onClick={() => onNavigateTab('cozumbot')}
          className="synkra-card synkra-card-interactive rounded-2xl p-5 text-left flex flex-col justify-between gap-3 cursor-pointer"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#f59e0b]">
                Modül 02 · 3 Risk Seviyesi
              </span>
              <ShieldCheck className="w-5 h-5 text-[#f59e0b]" />
            </div>
            <h3 className="text-base font-black text-white">Çözüm Bot</h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Düşük, Orta ve Yüksek risk seviyelerine göre 12–18 yaş grubuna uygun güvenli çözüm planları sunar.
            </p>
          </div>
          <span className="text-xs font-bold text-[#f59e0b] flex items-center gap-1">
            Çözüm Planı Al <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          onClick={() => onNavigateTab('scenarios')}
          className="synkra-card synkra-card-interactive rounded-2xl p-5 text-left flex flex-col justify-between gap-3 cursor-pointer"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-purple-300">
                Modül 03 · 3 Farklı Rol
              </span>
              <Gamepad2 className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className="text-base font-black text-white">Siber Zorbalık Simülasyonu</h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Zorba, Mağdur ve Tanık rolleriyle tekrar etmeyen ve kararlarına göre dallanan senaryoları deneyimle.
            </p>
          </div>
          <span className="text-xs font-bold text-purple-300 flex items-center gap-1">
            Simülasyona Başla <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          onClick={() => onNavigateTab('academic-sources')}
          className="synkra-card synkra-card-interactive rounded-2xl p-5 text-left flex flex-col justify-between gap-3 cursor-pointer"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#38bdf8]">
                Bilimsel Temel · 5 PDF
              </span>
              <BookOpen className="w-5 h-5 text-[#38bdf8]" />
            </div>
            <h3 className="text-base font-black text-white">Akademik Makaleler</h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              BERTurk, ProTect CNN-RF, Van Hee (2018) ve Talpur (2020) hakemli PDF makale kaynaklarını incele.
            </p>
          </div>
          <span className="text-xs font-bold text-[#38bdf8] flex items-center gap-1">
            PDF Kaynakları Aç <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>
      </section>

      {/* 2. ORGANİK OYUN MENÜSÜ / OYUN DÜNYASI BÖLGELERİ */}
      <section id="game-world-regions">
        <GameWorldHub
          user={user}
          onNavigate={onNavigateTab}
          onSelectScenarioQuest={() => setQuestModalOpen(true)}
        />
      </section>

      {/* 3. İNTERAKTİF MACERA GÖREV MODALI */}
      {questModalOpen && (
        <QuestModal
          user={user}
          onClose={() => setQuestModalOpen(false)}
          onCompleteQuest={handleCompleteQuest}
        />
      )}
    </div>
  );
};
