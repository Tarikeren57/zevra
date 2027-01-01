import React, { useState } from 'react';
import { NavigationTab, UserProfile } from '../types';
import {
  Sparkles,
  Gamepad2,
  Send,
  Trophy,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RefreshCw,
  BookOpen,
  ArrowLeft,
} from 'lucide-react';

interface ScenarioCreatorPageProps {
  user: UserProfile;
  onNavigate: (tab: NavigationTab) => void;
  onUpdateXp?: (additionalXp: number) => void;
}

interface ScenarioOption {
  id: string;
  text: string;
  isCorrect: boolean;
  feedback: string;
  xp: number;
}

interface GeneratedScenario {
  title: string;
  situation: string;
  character: string;
  options: ScenarioOption[];
  takeaway: string;
}

export const ScenarioCreatorPage: React.FC<ScenarioCreatorPageProps> = ({
  user,
  onNavigate,
  onUpdateXp,
}) => {
  const [topicInput, setTopicInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [scenario, setScenario] = useState<GeneratedScenario | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [awardedXp, setAwardedXp] = useState<number | null>(null);

  const presetTopics = [
    'Discord oyun odasında küfür ve trollük yapan oyuncular',
    'Sınıf WhatsApp grubundan bir öğrenciyi dışlayıp arkasından konuşma',
    'Instagram’da bir arkadaşın adına sahte hesap açılması',
    'Oyun içi pahalı eşyayı çalmak için şifre isteme tuzağı',
  ];

  const handleGenerateScenario = async (chosenTopic?: string) => {
    const topic = (chosenTopic || topicInput).trim();
    if (!topic || loading) return;

    setLoading(true);
    setScenario(null);
    setSelectedOptionId(null);
    setAwardedXp(null);

    try {
      const res = await fetch('/api/gemini/scenario-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      });

      const data = await res.json();
      if (data.scenario) {
        setScenario(data.scenario);
      }
    } catch (err) {
      console.error('Senaryo oluşturma hatası:', err);
      // Fallback
      setScenario({
        title: 'Oyun Odasındaki Gizli Tuzak',
        situation:
          'Çok sevdiğin bir online oyunda takım arkadaşın Kerem, karşı takımdaki oyuncular tarafından küçük düşürülüyor ve "seni banlatırız" denilerek tehdit ediliyor.',
        character: 'Kerem',
        options: [
          {
            id: 'A',
            text: 'Zorbalarla tartışmaya gir ve onlara küfürle karşılık ver.',
            isCorrect: false,
            feedback: 'Öfkeye öfkeyle karşılık vermek ortamı kızıştırır ve seni de suçlu duruma düşürebilir.',
            xp: 20,
          },
          {
            id: 'B',
            text: 'Gülüp geç, olaya hiç karışma ve sessiz kal.',
            isCorrect: false,
            feedback: 'Zorbalığa seyirci kalmak zorbalara cesaret verir.',
            xp: 15,
          },
          {
            id: 'C',
            text: 'Sohbet ekranının görüntüsünü al, Kerem’i koru ve oyuncuları oyun içi destek sistemine rapor et.',
            isCorrect: true,
            feedback: 'Harika bir hamle! Kurallara uygun davranarak hem arkadaşını savundun hem de zorbalığı durdurdun.',
            xp: 100,
          },
        ],
        takeaway: 'Siber ortamlarda doğru duruş, kurallar çerçevesinde kanıt toplayarak haksızlığa karşı durmaktır.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (opt: ScenarioOption) => {
    if (selectedOptionId) return; // Prevent multiple answers
    setSelectedOptionId(opt.id);
    setAwardedXp(opt.xp);

    if (onUpdateXp) {
      onUpdateXp(opt.xp);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-6 animate-fade-in">
      {/* Üst Başlık & Geri Dönüş */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="px-3.5 py-1.5 rounded-xl bg-[#16213b] hover:bg-[#1e2a47] text-slate-300 hover:text-white text-xs font-bold transition-colors flex items-center gap-1.5 border border-[#223258] mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ana Sayfaya Dön</span>
          </button>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#131c31] border border-[#223052] text-[#c084fc] text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CYPERS AI Senaryo Atölyesi</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-['Outfit'] tracking-tight">
            İnteraktif Senaryo Oluşturucu
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Aklına gelen bir siber zorbalık konusunu yaz; yapay zeka senin için karar anları ve eğitici seçenekler üretsin.
          </p>
        </div>
      </div>

      {/* Konu Giriş Kartı */}
      <div className="synkra-card rounded-2xl p-6 shadow-xl space-y-4">
        <label className="block text-sm font-black text-white font-['Outfit']">
          Hangi konuda bir simülasyon senaryosu üretelim?
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            id="scenario-topic-input"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            placeholder="Örn: Roblox oyununda şifremi isteyen sahte arkadaş..."
            className="flex-1 px-4 py-3 rounded-xl bg-[#0d1323] border border-[#1d2845] text-white placeholder-slate-500 text-sm font-bold focus:outline-none focus:border-[#38bdf8]"
          />
          <button
            type="button"
            id="generate-scenario-btn"
            onClick={() => handleGenerateScenario()}
            disabled={!topicInput.trim() || loading}
            className={`px-5 py-3 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 shrink-0 ${
              !topicInput.trim() || loading
                ? 'opacity-40 cursor-not-allowed bg-slate-800 text-slate-500'
                : 'game-btn-primary cursor-pointer'
            }`}
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Senaryoyu Kur</span>
          </button>
        </div>

        {/* Hazır Konular */}
        <div className="space-y-1.5 pt-1">
          <span className="text-xs font-bold text-slate-400 block">Örnek Konulardan Seç:</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {presetTopics.map((top, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setTopicInput(top);
                  handleGenerateScenario(top);
                }}
                className="p-2.5 rounded-xl bg-[#0e1626] hover:bg-[#18233b] border border-[#1d2b47] text-left text-xs text-slate-300 hover:text-white font-semibold transition-colors line-clamp-1 cursor-pointer"
              >
                🎮 {top}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Üretilen Senaryo Görünümü */}
      {scenario && (
        <div className="synkra-card rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 animate-fade-in">
          {/* Başlık */}
          <div className="flex items-center justify-between pb-4 border-b border-[#1d2845]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#38bdf8]/15 border border-[#38bdf8]/35 flex items-center justify-center text-[#38bdf8]">
                <Gamepad2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white font-['Outfit']">{scenario.title}</h2>
                <span className="text-xs text-[#38bdf8] font-bold">
                  Karakter: {scenario.character}
                </span>
              </div>
            </div>
            <span className="px-3 py-1 rounded-lg bg-[#0d1323] border border-[#1d2845] text-xs font-black text-amber-400 flex items-center gap-1 tabular-nums">
              <Trophy className="w-3.5 h-3.5" /> +100 XP
            </span>
          </div>

          {/* Durum Metni */}
          <div className="p-4 rounded-xl bg-[#0d1323] border border-[#1d2845] text-slate-100 text-sm leading-relaxed font-semibold">
            {scenario.situation}
          </div>

          {/* Karar Seçenekleri */}
          <div className="space-y-3">
            <h3 className="text-sm font-black text-white font-['Outfit']">Sen Olsan Ne Yapardın?</h3>
            {scenario.options.map((opt) => {
              const isSelected = selectedOptionId === opt.id;
              const hasAnswered = selectedOptionId !== null;

              return (
                <div key={opt.id} className="space-y-2">
                  <button
                    type="button"
                    onClick={() => handleSelectOption(opt)}
                    disabled={hasAnswered}
                    className={`w-full p-4 rounded-xl border text-left font-bold text-sm transition-all flex items-start justify-between cursor-pointer ${
                      isSelected
                        ? opt.isCorrect
                          ? 'bg-[#112e25] border-teal-400 text-white shadow-lg'
                          : 'bg-[#3b1720] border-rose-400 text-white shadow-lg'
                        : hasAnswered
                        ? opt.isCorrect
                          ? 'bg-[#102920] border-teal-500/50 text-slate-300 opacity-80'
                          : 'bg-[#0d1323] border-[#1d2845] text-slate-500 opacity-50'
                        : 'bg-[#0d1323] border-[#1d2845] text-slate-200 hover:border-[#38bdf8] hover:bg-[#131d36]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-lg bg-[#182542] border border-[#253966] text-xs font-black text-[#38bdf8] flex items-center justify-center shrink-0 mt-0.5">
                        {opt.id}
                      </span>
                      <span>{opt.text}</span>
                    </div>

                    {hasAnswered && (
                      <div className="shrink-0 ml-2">
                        {opt.isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-teal-400" />
                        ) : isSelected ? (
                          <XCircle className="w-5 h-5 text-rose-400" />
                        ) : null}
                      </div>
                    )}
                  </button>

                  {/* Geribildirim */}
                  {isSelected && (
                    <div
                      className={`p-3 rounded-xl text-xs font-bold leading-relaxed animate-fade-in ${
                        opt.isCorrect
                          ? 'bg-teal-950/70 border border-teal-500/40 text-teal-200'
                          : 'bg-rose-950/70 border border-rose-500/40 text-rose-200'
                      }`}
                    >
                      <p>{opt.feedback}</p>
                      {awardedXp && (
                        <span className="block mt-1 font-black text-amber-300">
                          +{awardedXp} XP Hesabına Eklendi!
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Ana Çıkarım / Takeaway */}
          {selectedOptionId && (
            <div className="p-4 rounded-2xl bg-[#121c33] border border-[#203157] text-xs text-slate-200 flex items-start gap-2.5 animate-fade-in">
              <BookOpen className="w-4 h-4 text-[#38bdf8] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white block mb-0.5">Günün Çıkarımı:</span>
                <span>{scenario.takeaway}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
