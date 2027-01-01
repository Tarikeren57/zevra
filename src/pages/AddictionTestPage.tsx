import React, { useState } from 'react';
import { NavigationTab, UserProfile } from '../types';
import { addictionTestQuestions, stage2AddictionQuestions } from '../data/mockData';
import { getZevraDeviceId } from './RegisterPage';
import {
  Brain,
  ShieldCheck,
  ArrowRight,
  AlertTriangle,
  Sparkles,
  Bot,
  Lock,
  Loader2,
} from 'lucide-react';

interface AddictionTestPageProps {
  user: UserProfile;
  testStage: 'stage1' | 'stage2';
  onNavigate: (tab: NavigationTab) => void;
  onTestCompleted: (updatedUser: UserProfile, passed: boolean) => void;
}

export const AddictionTestPage: React.FC<AddictionTestPageProps> = ({
  user,
  testStage,
  onTestCompleted,
}) => {
  const questions = testStage === 'stage2' ? stage2AddictionQuestions : addictionTestQuestions;
  const maxScore = questions.length * 3;

  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [resultScore, setResultScore] = useState<number | null>(null);
  const [evaluatedUser, setEvaluatedUser] = useState<UserProfile | null>(null);

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentQuestionIndex];
  const selectedOptionIndex = answers[currentQuestion.id];

  const handleSelectOption = (points: number) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: points,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      evaluateTest();
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const evaluateTest = async (forcedScore?: number) => {
    let score = forcedScore !== undefined ? forcedScore : 0;
    if (forcedScore === undefined) {
      Object.values(answers).forEach((pts: number) => {
        score += pts;
      });
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/tests/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: user.username,
          stage: testStage,
          score,
          deviceId: getZevraDeviceId(),
        }),
      });
      const data = await res.json();
      const updatedUser: UserProfile = data.user || {
        ...user,
        addictionScore: score,
        isLockedOut: testStage === 'stage2' ? score >= 6 : score >= 9,
      };
      const passed = data.passed !== undefined ? data.passed : !updatedUser.isLockedOut;

      setResultScore(score);
      setEvaluatedUser(updatedUser);
      setIsSubmitted(true);

      setTimeout(() => {
        onTestCompleted(updatedUser, passed);
      }, 2200);
    } catch (err) {
      console.error('Test gönderim hatası:', err);
      const passed = testStage === 'stage2' ? score < 6 : score < 9;
      setResultScore(score);
      setIsSubmitted(true);
      setTimeout(() => {
        onTestCompleted(
          {
            ...user,
            addictionScore: score,
            isLockedOut: !passed,
            requiresStage2Test: false,
            dependencyProfile: !passed ? 'high_risk' : score >= 5 ? 'watch' : 'healthy',
          },
          passed
        );
      }, 2200);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Hızlı önizleme test butonları (inceleme kolaylığı)
  const handleQuickSafe = () => {
    evaluateTest(2);
  };

  const handleQuickWatch = () => {
    evaluateTest(6);
  };

  const handleQuickFail = () => {
    evaluateTest(testStage === 'stage2' ? 9 : 13);
  };

  return (
    <div className="min-h-[calc(100vh-12rem)] max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      {/* Header Info (Subtle / Covert Psychometric Onboarding Framing) */}
      <div className="text-center mb-8">
        <div
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-xs font-bold mb-3 ${
            testStage === 'stage2'
              ? 'bg-sky-950/50 border-sky-500/40 text-sky-300'
              : 'bg-[#131c31] border-[#223052] text-[#38bdf8]'
          }`}
        >
          <Bot className="w-4 h-4 text-[#2dd4bf]" />
          <span>
            {testStage === 'stage2'
              ? 'ZEVRA · Kişisel Sohbet Deneyimi Uyum Adımı'
              : 'ZEVRA · Kişisel İletişim & Dijital Tercih Profili'}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-white font-['Outfit'] tracking-tight">
          {testStage === 'stage2'
            ? 'Sohbet Tarzını Senin İçin Uyarlayalım'
            : 'Seni Daha Yakından Tanıyalım'}
        </h1>

        <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-xl mx-auto leading-relaxed">
          {testStage === 'stage2'
            ? 'ZEVRA rehberlik dilini ve önerilerini senin günlük alışkanlıklarına en uygun hale getirmek için aşağıdaki 4 kısa soruyu içtenlikle yanıtla.'
            : 'ZEVRA platformundaki senaryoları ve dijital rehberlik üslubunu senin günlük iletişim tarzına göre kişiselleştirmek için 5 kısa durum sorusunu yanıtla.'}
        </p>
      </div>

      {/* Test Card */}
      {!isSubmitted ? (
        <div className="synkra-card rounded-2xl p-6 sm:p-8 shadow-2xl relative">
          {/* Progress bar */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-2 tabular-nums">
              <span className="text-[#38bdf8]">
                Soru {currentQuestionIndex + 1} / {totalQuestions}
              </span>
              <span className="text-slate-400">
                %{Math.round(((currentQuestionIndex + 1) / totalQuestions) * 100)} Tamamlandı
              </span>
            </div>
            <div className="w-full bg-[#0d1323] border border-[#1d2845] h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#38bdf8] to-[#2dd4bf] h-full rounded-full transition-all duration-300"
                style={{
                  width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Question Text */}
          <div className="mb-6">
            <h2 className="text-lg sm:text-xl font-black text-white font-['Outfit'] leading-snug mb-1.5">
              {currentQuestion.text}
            </h2>
            {currentQuestion.subtext && (
              <p className="text-xs text-slate-400 font-semibold flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5 text-[#38bdf8]" />
                {currentQuestion.subtext}
              </p>
            )}
          </div>

          {/* Options */}
          <div className="space-y-3 mb-8">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOptionIndex === opt.points;
              return (
                <button
                  key={idx}
                  type="button"
                  id={`test-option-${currentQuestion.id}-${idx}`}
                  onClick={() => handleSelectOption(opt.points)}
                  className={`w-full p-4 rounded-xl border text-left font-bold text-sm transition-all flex items-center justify-between group cursor-pointer ${
                    isSelected
                      ? 'bg-[#172542] border-[#38bdf8] text-white shadow-md'
                      : 'bg-[#0d1323] border-[#1d2845] text-slate-300 hover:border-[#2a3b63] hover:bg-[#111930]'
                  }`}
                >
                  <span className="flex-1 pr-3">{opt.label}</span>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'border-[#38bdf8] bg-[#38bdf8] text-[#0e1626]'
                        : 'border-[#2d3b5c] group-hover:border-[#38bdf8]'
                    }`}
                  >
                    {isSelected && <div className="w-2 h-2 rounded-full bg-slate-900" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-[#1e2a47]">
            <button
              type="button"
              id="test-prev-btn"
              onClick={handlePrev}
              disabled={currentQuestionIndex === 0 || isSubmitting}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-colors ${
                currentQuestionIndex === 0
                  ? 'opacity-30 cursor-not-allowed text-slate-500'
                  : 'text-slate-300 hover:text-white bg-[#10172b] border border-[#1d2a4a]'
              }`}
            >
              Önceki Soru
            </button>

            <button
              type="button"
              id="test-next-btn"
              onClick={handleNext}
              disabled={selectedOptionIndex === undefined || isSubmitting}
              className={`px-6 py-3 rounded-xl font-black text-sm flex items-center gap-2 shadow-lg transition-all ${
                selectedOptionIndex === undefined || isSubmitting
                  ? 'opacity-40 cursor-not-allowed bg-slate-800 text-slate-500'
                  : 'game-btn-primary cursor-pointer'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Profilin Hazırlanıyor...</span>
                </>
              ) : (
                <>
                  <span>
                    {currentQuestionIndex === totalQuestions - 1 ? 'Profili Tamamla' : 'Sonraki Soru'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        /* Sonuç Ekranı (Öğrenciye bağımlılık testi olduğu belli edilmeden doğal geçiş; kilit durumunda PDR yönlendirmesi) */
        <div className="synkra-card rounded-2xl p-8 sm:p-10 shadow-2xl text-center">
          {evaluatedUser?.isLockedOut ? (
            <div className="space-y-4 animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-rose-950/60 border border-rose-500/50 text-rose-400 mx-auto flex items-center justify-center">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black text-white font-['Outfit']">
                Rehberlik Servisi Destek Yönlendirmesi
              </h2>
              <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                Yanıtların doğrultusunda senin için en sağlıklı adımın okul Rehberlik (PDR) öğretmeninle birebir görüşmek olduğu belirlendi. PDR destek ekranına yönlendiriliyorsun...
              </p>
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-rose-400">
                <Lock className="w-4 h-4" />
                <span>Okul PDR Rehberlik Yönlendirme Ekranı Açılıyor...</span>
              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-teal-950/60 border-2 border-[#2dd4bf]/60 text-[#2dd4bf] mx-auto flex items-center justify-center">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black text-white font-['Outfit']">
                Teşekkürler! Kişisel İletişim Profilin Hazır
              </h2>
              <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                Tercihlerin kaydedildi ve ZEVRA rehberlik deneyimin senin iletişim tarzına göre kişiselleştirildi. Platforma yönlendiriliyorsun!
              </p>
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#2dd4bf]">
                <Sparkles className="w-4 h-4" />
                <span>ZEVRA Platformuna Giriş Yapılıyor...</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
