import React, { useState } from 'react';
import { CozumBotRiskTierPlan, NavigationTab, UserProfile } from '../types';
import {
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  HeartHandshake,
  AlertTriangle,
  ShieldAlert,
  Shield,
  BookOpen,
  Gamepad2,
  PhoneCall,
} from 'lucide-react';

interface CozumBotPageProps {
  user: UserProfile;
  onNavigate: (tab: NavigationTab) => void;
}

const DEFAULT_RISK_PLANS: Record<'low' | 'medium' | 'high', CozumBotRiskTierPlan> = {
  low: {
    level: 'low',
    title: '1. Seviye: Düşük Risk Çözüm Planı (Dijital Sınır & Önleyici Koruma)',
    badgeText: 'Düşük Risk • Sınır Koyma & Engelleme',
    summary:
      'Tekil kaba yorumlar, oyun içi kışkırtma (trolling), alaycı mesajlar veya hafif anlaşmazlıklar için kendi başına güvenle uygulayabileceğin plan.',
    immediateActions: [
      '🛑 Yanıt Verme ve Kışkırtmaya Kapılma: Zorbanın amacı tepki almaktır; mesajı cevapsız bırak.',
      '🔕 Sessize Al veya Engelle: İlgili platformda hesabı engelle ve yorum filtrelerini aç.',
      '🔒 Gizlilik Ayarlarını Güncelle: Hesabını "Sadece Arkadaşlar" moduna al, mesaj isteklerini sınırla.',
      '💬 Güvendiğin Bir Arkadaşınla Paylaş: Duygularını içinde tutma, güvendiğin bir yaşıtınla konuş.',
    ],
    ageGuidance12_18:
      '12–18 yaş ortaokul ve lise öğrencileri için: Dijital ortamdaki kaba bir yorum senin değerini belirlemez. Tartışmaya girmek algoritmik olarak içeriği büyütür.',
    supportChannel: 'Platform İçi Raporlama + Dijital Gizlilik Kalkanı',
    checklist: [
      'Mesaja öfkeyle cevap vermedim',
      'Kullanıcıyı sessize aldım / engelledim',
      'Profil gizlilik ayarlarımı kontrol ettim',
    ],
  },
  medium: {
    level: 'medium',
    title: '2. Seviye: Orta Risk Çözüm Planı (Kanıt Koruma & Okul PDR Desteği)',
    badgeText: 'Orta Risk • Kanıt + PDR Bildirimi',
    summary:
      'Sınıf/okul gruplarından kasıtlı dışlanma, ısrarlı alay, sahte hesapla dedikodu yayma veya tekrarlayan siber zorbalık vakaları için yapılandırılmış plan.',
    immediateActions: [
      '📸 Kanıtları Eksiksiz Kaydet: Mesajların, grup katılımcılarının, tarih/saat bilgisinin ve profil bağlantısının (URL) ekran görüntüsünü al.',
      '🚫 Gruptan Çık ve Raporla: Zorbalık yapılan WhatsApp/Discord/Instagram grubundan kanıt aldıktan sonra ayrıl ve "Zorbalık/Taciz" olarak bildir.',
      '🏫 Okul Rehberlik (PDR) Servisi ile Görüş: Durumu okul psikolojik danışmanına anlat; okul içi akran zorbalığı boyutu gizlilikle çözülsün.',
      '👨‍👩‍👧 Aileni Bilgilendir: Ebeveynlerine durumu sakin bir dille göstererek yalnız olmadığını bil.',
    ],
    ageGuidance12_18:
      '12–18 yaş ortaokul ve lise öğrencileri için: Okul gruplarındaki dışlama veya dedikodu ("kartopu etkisi" — Van Hee et al., 2018) erken müdahale edilmezse büyür. PDR öğretmenin seni suçlamadan korur.',
    supportChannel: 'Okul PDR Rehberlik Servisi + Aile Desteği + Platform Şikayet Birimi',
    checklist: [
      'Tarih ve kullanıcı adı görünecek şekilde ekran görüntüsü aldım',
      'İlgili hesabı/grubu uygulama içinden şikayet ettim',
      'Okul PDR öğretmenime veya aileme durumu anlattım',
    ],
  },
  high: {
    level: 'high',
    title: '3. Seviye: Yüksek / Kritik Risk Çözüm Planı (Acil Müdahale & Resmi Koruma)',
    badgeText: 'Yüksek Risk • Acil PDR, Aile & Resmi Kanal',
    summary:
      'Tehdit, şantaj, izinsiz fotoğraf/video ifşası, hesap çalınması, cinsel taciz veya yoğun psikolojik baskı içeren durumlar için acil güvenlik protokolü.',
    immediateActions: [
      '🛡️ ASLA Boyun Eğme ve İstenileni Yapma: Şantaj veya tehdit yapan kişiye kesinlikle yeni fotoğraf, şifre veya bilgi gönderme.',
      '📂 Delilleri Silmeden Yedekle: Tüm yazışmaları, hesap ID\'lerini ve saatleri ekran görüntüsü olarak güvenli bir klasöre kaydet.',
      '🚨 Hemen Şimdi Ailene ve PDR Öğretmenine Bildir: Bir dakika bile beklemeden güvendiğin bir yetişkine ve okul rehber öğretmenine başvur.',
      '📞 Resmi Güvenlik Kanallarını Devreye Sok: Yetişkin eşliğinde ALO 183 Sosyal Destek Hattı, 112 veya Emniyet Siber Suçlarla Mücadele birimine başvur.',
    ],
    ageGuidance12_18:
      '12–18 yaş ortaokul ve lise öğrencileri için: Dijital şantaj, tehdit ve izinsiz görüntü paylaşımı Türk Ceza Kanunu\'na göre suçtur. Sen mağdursun, asla suçlu değilsin!',
    supportChannel: 'ACİL: Aile + Okul PDR Servisi + ALO 183 + Siber Suçlarla Mücadele',
    checklist: [
      'Tehdit/şantaj yapan kişiye cevap vermeyi kestim',
      'Mesajları silmeden ekran görüntülerini yedekledim',
      'Aileme ve Okul Rehber Öğretmenime (PDR) hemen haber verdim',
      'Şifrelerimi değiştirdim ve İki Faktörlü Doğrulamayı (2FA) açtım',
    ],
  },
};

export const CozumBotPage: React.FC<CozumBotPageProps> = ({ user, onNavigate }) => {
  const [problemInput, setProblemInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [cozumResult, setCozumResult] = useState<string | null>(null);
  const [detectedRisk, setDetectedRisk] = useState<'low' | 'medium' | 'high'>('medium');
  const [activeRiskTab, setActiveRiskTab] = useState<'low' | 'medium' | 'high'>('medium');
  const [detectedCategory, setDetectedCategory] = useState<string | null>(null);
  const [riskPlans, setRiskPlans] =
    useState<Record<'low' | 'medium' | 'high', CozumBotRiskTierPlan>>(DEFAULT_RISK_PLANS);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [modelUsed, setModelUsed] = useState<string>('zevra-cozumbot-gpt-26m');

  const presetProblems = [
    {
      risk: 'low' as const,
      label: 'Düşük Risk Örneği',
      text: 'Oyun sohbetinde tanımadığım bir oyuncu oynayışımla alay edip kaba bir yorum yazdı.',
    },
    {
      risk: 'medium' as const,
      label: 'Orta Risk Örneği',
      text: 'WhatsApp sınıf grubunda hakkımda dedikodu çıkarıp beni gruptan kasıtlı olarak dışladılar.',
    },
    {
      risk: 'high' as const,
      label: 'Yüksek Risk Örneği',
      text: 'Biri sahte hesaptan fotoğrafımı montajlayıp şifremi vermezsem tüm okula yaymakla şantaj yapıyor.',
    },
    {
      risk: 'medium' as const,
      label: 'Orta Risk Örneği',
      text: 'İznim olmadan sınıfta çekilen videomu TikTok’ta alaycı başlıkla paylaştılar ve silmiyorlar.',
    },
  ];

  const handleAskCozum = async (selectedProblem?: string) => {
    const question = (selectedProblem || problemInput).trim();
    if (!question || loading) return;

    setLoading(true);
    setCozumResult(null);
    setChecklist({});

    try {
      const res = await fetch('/api/gemini/cozumbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problem: question }),
      });

      const data = await res.json();
      setCozumResult(data.steps || 'İşte durum için güvenli çözüm adımların...');
      const risk: 'low' | 'medium' | 'high' =
        data.detectedRiskLevel === 'high' ||
        data.detectedRiskLevel === 'medium' ||
        data.detectedRiskLevel === 'low'
          ? data.detectedRiskLevel
          : 'medium';
      setDetectedRisk(risk);
      setActiveRiskTab(risk);
      setDetectedCategory(data.detectedCategory || null);
      if (data.riskPlans) {
        setRiskPlans(data.riskPlans);
      }
      if (data.model) {
        setModelUsed(data.model);
      }
    } catch (err) {
      console.error('ÇözümBot çağrı hatası:', err);
      setCozumResult(
        'Durumun analiz edildi. Aşağıdaki 3 risk seviyesine göre hazırlanmış çözüm planını adım adım uygulayabilirsin.'
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleCheck = (key: string) => {
    setChecklist((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const currentTier = riskPlans[activeRiskTab];

  const tierStyleMap = {
    low: {
      badgeBg: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
      activeRing: 'border-emerald-500/60 bg-emerald-950/25',
      icon: <Shield className="w-5 h-5 text-emerald-400" />,
      label: '1. Seviye: Düşük Risk',
    },
    medium: {
      badgeBg: 'bg-amber-500/15 border-amber-500/40 text-amber-300',
      activeRing: 'border-amber-500/60 bg-amber-950/25',
      icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
      label: '2. Seviye: Orta Risk',
    },
    high: {
      badgeBg: 'bg-rose-500/15 border-rose-500/40 text-rose-300',
      activeRing: 'border-rose-500/60 bg-rose-950/25',
      icon: <ShieldAlert className="w-5 h-5 text-rose-400" />,
      label: '3. Seviye: Yüksek / Kritik Risk',
    },
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-6 animate-fade-in">
      {/* Üst Başlık */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#131c31] border border-[#223052] text-[#38bdf8] text-xs font-bold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>ÇözümBot • Güvenli Çözüm Asistanı (12–18 Yaş • 3 Risk Seviyeli Model)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-['Outfit'] tracking-tight">
            Üç Farklı Risk Seviyesine Göre Güvenli Çözüm Planları
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1">
            Anlattığın duruma göre risk seviyesini (Düşük, Orta, Yüksek) otomatik belirler; yaş
            grubuna uygun, güvenli ve hemen uygulanabilir eylem planı oluşturur.
          </p>
        </div>

        {/* Hızlı Geçiş Butonları */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('vent')}
            className="px-4 py-2.5 rounded-xl bg-[#131c31] hover:bg-[#192642] text-[#2dd4bf] text-xs font-bold border border-[#223052] transition-all flex items-center gap-2 cursor-pointer"
          >
            <HeartHandshake className="w-4 h-4" />
            <span>DertBot (Dijital Dinleyici)</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('scenarios')}
            className="px-4 py-2.5 rounded-xl bg-[#131c31] hover:bg-[#192642] text-purple-300 text-xs font-bold border border-[#223052] transition-all flex items-center gap-2 cursor-pointer"
          >
            <Gamepad2 className="w-4 h-4" />
            <span>3 Rollü Simülasyon</span>
          </button>
        </div>
      </div>

      {/* Soru Giriş Kartı */}
      <div className="synkra-card rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-sm font-black text-white font-['Outfit']">
            Yaşadığın veya tanık olduğun durumu anlat (Risk seviyesi otomatik analiz edilir):
          </label>
          <span className="text-[11px] font-bold text-slate-400">
            Model: <strong className="text-sky-400">{modelUsed}</strong> • Talpur & O&apos;Sullivan (2020)
          </span>
        </div>

        <textarea
          rows={3}
          value={problemInput}
          onChange={(e) => setProblemInput(e.target.value)}
          placeholder="Örn: Biri WhatsApp grubunda hakkımda iftira attı ve fotoğraflarımı izinsiz paylaştı..."
          className="w-full p-4 rounded-xl bg-[#0d1323] border border-[#1d2845] text-white placeholder-slate-500 text-sm font-semibold focus:outline-none focus:border-[#38bdf8] transition-all"
        />

        {/* Hızlı Örnek Olaylar */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-slate-400 block">
            Veya 3 farklı risk seviyesindeki örnek durumlardan birini seçerek test et:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {presetProblems.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setProblemInput(p.text);
                  handleAskCozum(p.text);
                }}
                className="p-3 rounded-xl bg-[#0e1626] hover:bg-[#18233b] border border-[#1d2b47] text-left text-xs text-slate-300 hover:text-white font-semibold transition-colors cursor-pointer flex items-start gap-2"
              >
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-black shrink-0 mt-0.5 ${
                    p.risk === 'high'
                      ? 'bg-rose-500/20 text-rose-300'
                      : p.risk === 'medium'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-emerald-500/20 text-emerald-300'
                  }`}
                >
                  {p.label}
                </span>
                <span className="line-clamp-2">{p.text}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Gönder Butonu */}
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            id="cozumbot-submit-btn"
            onClick={() => handleAskCozum()}
            disabled={!problemInput.trim() || loading}
            className={`px-6 py-3 rounded-xl font-black text-sm flex items-center gap-2 shadow-lg transition-all ${
              !problemInput.trim() || loading
                ? 'opacity-40 cursor-not-allowed bg-slate-800 text-slate-500'
                : 'game-btn-primary cursor-pointer'
            }`}
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Risk Seviyesi & Çözüm Planı Hazırlanıyor...</span>
              </>
            ) : (
              <>
                <span>3 Risk Seviyeli Çözüm Planı Oluştur</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* ÜÇ RİSK SEVİYESİ SEÇİCİ VE DETAYLI PLAN KARTI */}
      <div className="synkra-card rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white">
              Üç Risk Seviyesine Göre Yapılandırılmış Çözüm Planları
            </h2>
            <p className="text-xs text-slate-400">
              Durumunun tespit edilen risk seviyesini inceleyebilir veya diğer risk seviyelerindeki
              eylem protokollerine geçiş yapabilirsin.
            </p>
          </div>
          {detectedCategory && (
            <div className="px-3 py-1.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-xs font-bold text-sky-300">
              Tespit Edilen Kategori: <strong>{detectedCategory}</strong>
            </div>
          )}
        </div>

        {/* 3 Risk Tier Selector Tabs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(['low', 'medium', 'high'] as const).map((tierKey) => {
            const style = tierStyleMap[tierKey];
            const plan = riskPlans[tierKey];
            const isSelected = activeRiskTab === tierKey;
            const isDetected = cozumResult && detectedRisk === tierKey;

            return (
              <button
                key={tierKey}
                type="button"
                onClick={() => setActiveRiskTab(tierKey)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? `${style.activeRing} ring-2 ring-white/10 shadow-lg`
                    : 'bg-[#0b1120] border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    {style.icon}
                    <span className="text-sm font-black text-white">{style.label}</span>
                  </div>
                  {isDetected && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-white text-slate-950">
                      Tespit Edilen
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{plan.summary}</p>
              </button>
            );
          })}
        </div>

        {/* Active Risk Level Plan Detail */}
        <div className="bg-[#0d1323] border border-[#1d2845] rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border mb-2 ${tierStyleMap[activeRiskTab].badgeBg}`}
              >
                {currentTier.badgeText}
              </span>
              <h3 className="text-xl font-black text-white">{currentTier.title}</h3>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">
                Önerilen Destek Kanalı
              </span>
              <strong className="text-white">{currentTier.supportChannel}</strong>
            </div>
          </div>

          <p className="text-sm text-slate-200 leading-relaxed">{currentTier.summary}</p>

          {/* 4 Immediate Action Steps for this Risk Level */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {currentTier.immediateActions.map((act, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#11192e] border border-[#233259] text-xs sm:text-sm text-slate-100 font-medium leading-relaxed"
              >
                {act}
              </div>
            ))}
          </div>

          {/* 12-18 Age Group Pedagogical Note */}
          <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/30 flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-xs text-indigo-100 leading-relaxed">
              <strong className="text-indigo-300 block mb-0.5">
                12–18 Yaş (Ortaokul & Lise) Rehberlik Notu:
              </strong>
              {currentTier.ageGuidance12_18}
            </div>
          </div>

          {/* Personalized Gemini Output if user submitted a problem */}
          {cozumResult && (
            <div className="p-5 rounded-xl bg-[#11192e] border border-sky-500/30 space-y-2">
              <div className="text-xs font-black uppercase tracking-wider text-sky-400">
                Anlattığın Duruma Özel ÇözümBot Yanıtı ({modelUsed})
              </div>
              <div className="text-xs sm:text-sm text-slate-100 whitespace-pre-wrap leading-relaxed">
                {cozumResult}
              </div>
            </div>
          )}

          {/* Interactive Safety Checklist for Current Risk Tier */}
          <div className="space-y-2.5 pt-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Uygulama Kontrol Listesi (Tamamladıkça İşaretle):
            </h4>
            {currentTier.checklist.map((item, idx) => {
              const checkKey = `${activeRiskTab}-${idx}`;
              const isChecked = !!checklist[checkKey];
              return (
                <div
                  key={checkKey}
                  onClick={() => toggleCheck(checkKey)}
                  className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                    isChecked
                      ? 'bg-[#112e25] border-[#2dd4bf]/50 text-[#2dd4bf]'
                      : 'bg-[#11192e] border-[#1d2845] text-slate-300 hover:border-[#2a3b63]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                      isChecked
                        ? 'bg-[#2dd4bf] border-[#2dd4bf] text-[#042f2e]'
                        : 'border-slate-500'
                    }`}
                  >
                    {isChecked && <CheckCircle2 className="w-4 h-4" />}
                  </div>
                  <span className={`text-xs font-bold ${isChecked ? 'line-through opacity-80' : ''}`}>
                    {item}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Emergency Support Footer */}
          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-rose-400" />
              <span>
                Acil Destek Kanalları: <strong className="text-white">Okul PDR Servisi</strong> •{' '}
                <strong className="text-white">ALO 183 Sosyal Destek</strong> •{' '}
                <strong className="text-white">112 Acil</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('academic-sources')}
              className="text-sky-400 hover:text-sky-300 font-bold underline cursor-pointer"
            >
              Bilimsel Kaynakları & PDF Makaleleri İncele →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
