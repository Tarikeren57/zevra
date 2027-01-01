import React, { useState } from 'react';
import { Shield, Trophy, X, CheckCircle2, AlertCircle, ArrowRight, Sparkles, MessageSquare } from 'lucide-react';
import { UserProfile } from '../types';

interface QuestModalProps {
  user: UserProfile;
  onClose: () => void;
  onCompleteQuest: (xpEarned: number) => void;
}

export const QuestModal: React.FC<QuestModalProps> = ({
  user,
  onClose,
  onCompleteQuest,
}) => {
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);

  const choices = [
    {
      id: 1,
      text: 'Hiçbir şey yazmadan grubu sessize alıp maça devam etmek.',
      isCorrect: false,
      feedback: 'Sessiz kalmak zorbalık yapanları cesaretlendirir. Arkadaşın kendini yalnız hisseder.',
    },
    {
      id: 2,
      text: 'Zorbalık yapanlara sen de küfür ve tehditle karşılık vermek.',
      isCorrect: false,
      feedback: 'Öfkeyle karşılık vermek durumu tırmandırır ve senin de ceza almana sebep olabilir.',
    },
    {
      id: 3,
      text: 'Arkadaşına grupta destek çıkıp ekran görüntüsü almak ve lobiden raporlamak.',
      isCorrect: true,
      feedback: 'Harika bir siber koruyucu kararı! Hem arkadaşını yalnız bırakmadın hem de kanıtları güvenli şekilde raporladın.',
    },
  ];

  const handleSelect = (idx: number) => {
    if (hasAnswered) return;
    setSelectedChoice(idx);
    setHasAnswered(true);

    if (choices[idx].isCorrect) {
      onCompleteQuest(120);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070b16]/85 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-xl synkra-card rounded-2xl p-6 sm:p-8 shadow-2xl relative text-left">
        {/* Close Button */}
        <button
          id="quest-modal-close"
          onClick={onClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-xl bg-[#0d1323] border border-[#1d2845] flex items-center justify-center text-slate-300 hover:text-white hover:border-[#2e4270] transition-colors cursor-pointer"
          aria-label="Kapat"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Quest Header */}
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-0.5 rounded-md bg-[#f59e0b]/15 border border-[#f59e0b]/35 text-[#fbbf24] text-xs font-bold">
            Bölüm 3
          </span>
          <span className="text-xs font-semibold text-slate-400">
            İnteraktif Senaryo Deneyimi
          </span>
        </div>

        <h2 className="text-2xl font-black text-white font-['Outfit'] tracking-tight mb-3">
          Oyun Grubundaki Tehdit
        </h2>

        {/* Story Scenario Prompt */}
        <div className="bg-[#0d1323] p-4 rounded-xl border border-[#1d2845] mb-5">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#38bdf8]/15 flex items-center justify-center text-[#38bdf8] shrink-0 mt-0.5">
              <MessageSquare className="w-4 h-4" />
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Online oyundan sonra arkadaşın Mert bir hata yaptı diye takım sohbetinde iki kişi ona
              küfür etmeye ve <em>"Bir daha bizimle oynarsan hesabını patlatırız"</em> demeye başladı.
              Mert çok üzgün görünüyor.
            </p>
          </div>
        </div>

        <div className="text-xs font-bold text-slate-400 mb-3">
          Sen olsan ne yapardın?
        </div>

        {/* Interactive Choices */}
        <div className="space-y-2.5 mb-5">
          {choices.map((choice, idx) => {
            const isSelected = selectedChoice === idx;
            let btnStyle = 'bg-[#0d1323] border-[#1d2845] text-slate-200 hover:border-[#38bdf8]';

            if (hasAnswered) {
              if (choice.isCorrect) {
                btnStyle = 'bg-[#0f302a] border-[#2dd4bf] text-[#2dd4bf]';
              } else if (isSelected && !choice.isCorrect) {
                btnStyle = 'bg-[#3b1922] border-rose-500 text-rose-300';
              } else {
                btnStyle = 'bg-[#0d1323] border-[#182138] text-slate-500 opacity-60';
              }
            }

            return (
              <button
                key={choice.id}
                id={`quest-choice-${choice.id}`}
                onClick={() => handleSelect(idx)}
                disabled={hasAnswered}
                className={`w-full p-3.5 sm:p-4 rounded-xl border text-left text-xs sm:text-sm font-bold transition-all flex items-start gap-3 cursor-pointer ${btnStyle}`}
              >
                <span className="w-6 h-6 rounded-lg bg-[#131c31] border border-[#223052] flex items-center justify-center font-black text-xs shrink-0 mt-0.5">
                  {choice.isCorrect && hasAnswered ? '✓' : String.fromCharCode(65 + idx)}
                </span>
                <span className="flex-1 leading-snug">{choice.text}</span>
              </button>
            );
          })}
        </div>

        {/* Feedback Section */}
        {hasAnswered && selectedChoice !== null && (
          <div
            className={`p-4 rounded-2xl border mb-5 animate-fade-in ${
              choices[selectedChoice].isCorrect
                ? 'bg-[#10362f]/80 border-[#2dd4bf]/60 text-[#2dd4bf]'
                : 'bg-[#3d1924]/80 border-rose-500/60 text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2 font-black text-sm mb-1">
              {choices[selectedChoice].isCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>DOĞRU HAMLE! +120 XP KAZANDIN</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-5 h-5" />
                  <span>DİKKAT! Başka bir yol dene</span>
                </>
              )}
            </div>
            <p className="text-xs leading-relaxed text-slate-200">
              {choices[selectedChoice].feedback}
            </p>
          </div>
        )}

        {/* Action Button */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {hasAnswered ? (
            <button
              id="quest-complete-finish"
              onClick={onClose}
              className="game-btn-primary px-6 py-3 rounded-xl font-black text-sm flex items-center gap-2 shadow-lg"
            >
              <span>{choices[selectedChoice ?? 0].isCorrect ? 'Ödülü Al & Devam Et' : 'Anladım'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              id="quest-cancel-btn"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#18233e] text-slate-300 hover:text-white text-xs font-bold"
            >
              Sonra Çöz
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
