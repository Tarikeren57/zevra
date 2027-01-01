import React from 'react';
import { NavigationTab } from '../types';
import { ZevraLogo, ZevraLogoMark } from '../components/ZevraLogo';
import {
  HeartHandshake,
  Gamepad2,
  Trophy,
  ArrowRight,
  Play,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (tab: NavigationTab) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  return (
    <div className="synkra-grid-bg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-20 animate-fade-in">
        {/* 1. HERO SPLIT (Synkra Architectural Composition) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Sol: Değer Önermesi & Ana Aksiyon */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="inline-flex items-center gap-3">
              <ZevraLogo size="md" showWordmark={true} />
              <span className="text-xs font-bold tracking-wider uppercase text-[#38bdf8] border-l border-slate-700 pl-3">
                Zero Exclusion, Voice, Respect & Awareness
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/30 w-fit">
              <span className="text-xs font-black tracking-wide text-sky-300">
                Respect Beyond the Screen.
              </span>
              <span className="text-slate-500">•</span>
              <span className="text-xs font-bold text-teal-300">
                Ekranın ötesinde saygı.
              </span>
            </div>

            <h1
              className="font-black text-white font-['Outfit'] tracking-tight leading-[1.08] text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
            >
              Ekranın Ötesinde{' '}
              <span className="text-[#38bdf8]">Saygı</span>,{' '}
              <span className="text-[#2dd4bf]">Ses</span> ve{' '}
              <span className="text-[#f59e0b]">Farkındalık.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              <strong>ZEVRA</strong> (Zero Exclusion, Voice, Respect & Awareness);{' '}
              <strong>12–18 yaş aralığındaki ortaokul ve lise öğrencilerinin</strong> siber zorbalığı tanımasını, doğru davranışları öğrenmesini ve güvenli çözüm yollarına ulaşmasını sağlayan yapay zekâ destekli dijital rehber ve simülasyon platformudur.
            </p>

            {/* Aksiyon Butonları */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                id="landing-register-cta"
                onClick={() => onNavigate('register')}
                className="game-btn-primary px-6 py-3.5 rounded-xl font-black text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Ücretsiz Başla</span>
              </button>

              <button
                id="landing-login-cta"
                onClick={() => onNavigate('login')}
                className="game-btn-dark px-5 py-3.5 rounded-xl font-bold text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Giriş Yap</span>
              </button>

              <button
                id="landing-explore-cta"
                onClick={() => onNavigate('home')}
                className="px-4 py-3 rounded-xl text-sm font-bold text-[#38bdf8] hover:text-white hover:bg-[#162139] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Oyun Alanını İncele</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Ölçülü Güven Özeti (Unboxed Clean Metadata) */}
            <div className="pt-4 border-t border-[#1d2845] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-400">
              <span className="flex items-center gap-1.5 text-slate-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2dd4bf]" />
                E-posta gerekmez
              </span>
              <span>·</span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#38bdf8]" />
                2 Aşamalı Bağımlılık Koruması
              </span>
              <span>·</span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#f59e0b]" />
                Okul PDR Entegrasyonu
              </span>
            </div>
          </div>

          {/* Sağ: Synkra Tarzı Canlı Platform Önizleme Çerçevesi */}
          <div className="lg:col-span-6 flex">
            <div className="synkra-card rounded-2xl p-5 sm:p-6 w-full flex flex-col justify-between gap-5 shadow-2xl">
              {/* Pencere Üst Şeridi */}
              <div className="flex items-center justify-between pb-4 border-b border-[#223052]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-md">
                    <ZevraLogoMark className="w-7 h-7" variant="onLight" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-white tracking-wider">ZEVRA SİMÜLASYON SAHNESİ</div>
                    <div className="text-[11px] text-sky-400 font-semibold">Respect Beyond the Screen · Ekranın Ötesinde Saygı</div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#f59e0b] tabular-nums">+120 XP</span>
              </div>

              {/* Orta Etkileşimli Önizleme: 2D Karakter + Karar Senaryosu */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-[#0d1323] rounded-xl border border-[#1d2845] p-4">
                <div className="sm:col-span-5 flex flex-col items-center text-center">
                  <svg
                    viewBox="0 0 200 210"
                    className="w-28 h-28 animate-character-idle"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <circle cx="55" cy="85" r="13" fill="#2dd4bf" />
                    <circle cx="145" cy="85" r="13" fill="#2dd4bf" />
                    <rect x="94" y="34" width="12" height="20" rx="6" fill="#38bdf8" />
                    <circle cx="100" cy="28" r="8" fill="#f59e0b" />
                    <rect x="48" y="50" width="104" height="86" rx="30" fill="#1e2942" stroke="#38bdf8" strokeWidth="4" />
                    <rect x="60" y="66" width="80" height="52" rx="18" fill="#0b1329" />
                    <ellipse cx="80" cy="90" rx="8" ry="11" fill="#2dd4bf" />
                    <ellipse cx="120" cy="90" rx="8" ry="11" fill="#2dd4bf" />
                    <path d="M93 103 Q100 109 107 103" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
                    <path d="M64 138 C64 138 74 182 100 182 C126 182 136 138 136 138 Z" fill="#243354" stroke="#2dd4bf" strokeWidth="3.5" />
                    <polygon points="100,145 111,152 100,168 89,152" fill="#f59e0b" />
                  </svg>
                  <span className="text-[11px] font-bold text-slate-300 mt-1">ZEVRA Rehberin</span>
                </div>

                <div className="sm:col-span-7 space-y-2.5">
                  <div className="text-xs font-bold text-[#38bdf8]">Aktif Karar Anı</div>
                  <p className="text-xs text-slate-200 leading-relaxed font-medium">
                    "Oyun odasında arkadaşınla alay edilip tehdit mesajı atıldığında ilk hamlen ne olur?"
                  </p>
                  <div className="space-y-1.5">
                    <div className="px-3 py-2 rounded-lg bg-[#142038] border border-[#223257] text-[11px] text-slate-400">
                      A. Küfürle karşılık verip tartışmaya gir
                    </div>
                    <div className="px-3 py-2 rounded-lg bg-[#112d2c] border border-[#2dd4bf]/50 text-[11px] font-bold text-[#2dd4bf]">
                      B. Ekran görüntüsü al, destek ol ve raporla
                    </div>
                  </div>
                </div>
              </div>

              {/* Alt İkili Durum Özeti */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#0d1323] border border-[#1d2845]">
                  <span className="text-[11px] text-slate-400 block">Hedef Kitle & Yapay Zekâ</span>
                  <span className="font-bold text-white mt-0.5 block">
                    12–18 Yaş (Ortaokul & Lise) · Gemini 2.5 Flash
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#0d1323] border border-[#1d2845]">
                  <span className="text-[11px] text-slate-400 block">Rehberlik & Yönetim</span>
                  <span className="font-bold text-[#38bdf8] mt-0.5 block">
                    PDR Paneli · Özel Yönetici Paneli
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. ASİMETRİK BENTO YETENEK IZGARASI (Synkra Bento Hierarchy) */}
        <section className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1d2845] pb-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#38bdf8]">
                02 · Platformun Temel Modülleri
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white font-['Outfit'] mt-1">
                Yapay Zekâ + Eğitim + Dijital Güvenlik Tek Çatı Altında
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 max-w-sm">
              Yalnızca siber zorbalığı tespit etmekle kalmaz; doğru davranışları öğretir ve güvenli çözüm yolları sunar.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Bento 01 (Span 2) */}
            <div
              onClick={() => onNavigate('scenarios')}
              className="md:col-span-2 synkra-card synkra-card-interactive rounded-2xl p-6 sm:p-7 cursor-pointer flex flex-col justify-between gap-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 max-w-lg">
                  <span className="text-xs font-bold text-[#38bdf8] tabular-nums">
                    01 · Siber Zorbalık Simülasyonu (3 Farklı Rol)
                  </span>
                  <h3 className="text-xl font-black text-white font-['Outfit']">
                    Zorba, Mağdur ve Tanık Rolleriyle Dallanan Karar Senaryoları
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Sürekli tekrar etmeyen ve verdiğin kararlara göre farklı sonuçlara ulaşan eğitim simülasyonuyla empati kurmayı, kanıt toplamayı ve Savunucu Tanık olmayı deneyimle.
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-[#192642] border border-[#2a3f6b] flex items-center justify-center text-[#38bdf8] shrink-0">
                  <Gamepad2 className="w-5 h-5" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#1e2a47] text-xs">
                <div className="p-3 rounded-xl bg-[#0d1323] border border-[#1d2845]">
                  <span className="text-slate-400 block text-[11px]">Rol 1</span>
                  <span className="font-bold text-sky-300">Mağdur (Öz-Koruma)</span>
                </div>
                <div className="p-3 rounded-xl bg-[#0d1323] border border-[#1d2845]">
                  <span className="text-slate-400 block text-[11px]">Rol 2</span>
                  <span className="font-bold text-emerald-300">Tanık (Savunucu)</span>
                </div>
                <div className="p-3 rounded-xl bg-[#0d1323] border border-[#1d2845]">
                  <span className="text-slate-400 block text-[11px]">Rol 3</span>
                  <span className="font-bold text-amber-300">Zorba (Empati Bilinci)</span>
                </div>
              </div>
            </div>

            {/* Bento 02 (Span 1) */}
            <div
              onClick={() => onNavigate('vent')}
              className="synkra-card synkra-card-interactive rounded-2xl p-6 cursor-pointer flex flex-col justify-between gap-5"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#2dd4bf] tabular-nums">
                    02 · Dijital Dinleyici
                  </span>
                  <HeartHandshake className="w-5 h-5 text-[#2dd4bf]" />
                </div>
                <h3 className="text-xl font-black text-white font-['Outfit']">
                  Dert Bot – Yapay Zekâ Destekli Dijital Dinleyici
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Yaşadığın olayı yargılamadan dinler, duygularını ifade etmene yardımcı olur ve kendine bağımlı etmeden güvenli destek kanallarına yönlendirir.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#0d1323] border border-[#1d2845] text-xs text-slate-300">
                "Doğrudan çözüm dayatmaz; seni dinler ve bağımlılık riskine karşı sınırlarını korur."
              </div>
            </div>

            {/* Bento 03 (Span 1) */}
            <div
              onClick={() => onNavigate('cozumbot')}
              className="synkra-card synkra-card-interactive rounded-2xl p-6 cursor-pointer flex flex-col justify-between gap-5"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#f59e0b] tabular-nums">
                    03 · 3 Risk Seviyeli Plan
                  </span>
                  <ShieldCheck className="w-5 h-5 text-[#f59e0b]" />
                </div>
                <h3 className="text-xl font-black text-white font-['Outfit']">
                  Çözüm Bot – Güvenli Çözüm Asistanı
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Anlattığın duruma göre <strong>Düşük, Orta ve Yüksek Risk</strong> olmak üzere 3 farklı risk seviyesinde güvenli, uygulanabilir ve 12–18 yaşa uygun çözüm planı oluşturur.
                </p>
              </div>
              <div className="text-xs font-bold text-[#f59e0b] flex items-center gap-1.5">
                <span>3 Risk Seviyeli Planı Aç</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Bento 04 (Span 2) */}
            <div
              onClick={() => onNavigate('academic-sources')}
              className="md:col-span-2 synkra-card synkra-card-interactive rounded-2xl p-6 sm:p-7 cursor-pointer flex flex-col justify-between gap-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 max-w-xl">
                  <span className="text-xs font-bold text-[#38bdf8] tabular-nums">
                    04 · Bilimsel Kaynaklar (5 Hakemli PDF Makale) & PDR / Yönetici Portalları
                  </span>
                  <h3 className="text-xl font-black text-white font-['Outfit']">
                    2 Aşamalı Bağımlılık Testi, PDR Paneli ve Akademik Literatür Temeli
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Bilgin & Bekar (2025), Van Hee et al. (2018), Talpur & O&apos;Sullivan (2020), Nitya Harshitha et al. (2024) ve Arif (2021) makalelerini temel alır. Öğrenci, Rehber Öğretmen (PDR) ve Özel Yönetici için ayrı paneller sunar.
                  </p>
                </div>
                <div className="w-11 h-11 rounded-xl bg-[#192642] border border-[#2a3f6b] flex items-center justify-center text-[#2dd4bf] shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#1e2a47] text-xs">
                <span className="text-slate-400">
                  Sitedeki 5 hakemli PDF makaleyi ve bilimsel mimariyi inceleyin
                </span>
                <span className="font-bold text-[#38bdf8] flex items-center gap-1">
                  <span>Bilimsel Kaynakları & PDF&apos;leri Gör</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. NASIL ÇALIŞIR (Numaralı Adım Rayı) */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2dd4bf]">
              03 · Akış
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-['Outfit'] mt-1">
              Üç Adımda Güvenli Başlangıç
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                num: '01',
                title: 'Rumuzunla Kayıt Ol',
                desc: 'E-posta veya kişisel bilgi paylaşmadan yalnızca kullanıcı adı ve şifre ile saniyeler içinde katıl.',
                accent: 'text-[#2dd4bf]',
              },
              {
                num: '02',
                title: 'Dijital Denge Testini Tamamla',
                desc: 'Yapay zeka kullanım alışkanlıklarını ölçen kısa değerlendirmeyle güvenli sınırlarını belirle.',
                accent: 'text-[#38bdf8]',
              },
              {
                num: '03',
                title: 'Senaryoları Çöz & Yüksel',
                desc: 'Karar görevlerini tamamla, rozetleri topla ve gerektiğinde DertBot ile ÇözümBot desteğinden yararlan.',
                accent: 'text-[#f59e0b]',
              },
            ].map((step) => (
              <div key={step.num} className="synkra-card rounded-2xl p-6 space-y-3">
                <span className={`text-sm font-black tabular-nums ${step.accent}`}>{step.num}</span>
                <h3 className="text-lg font-black text-white font-['Outfit']">{step.title}</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. ALT DÖNÜŞÜM ÇAĞRISI */}
        <section className="synkra-card rounded-2xl p-7 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-[#f59e0b] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ZEVRA · Zero Exclusion, Voice, Respect & Awareness</span>
            </span>
            <h3 className="text-2xl font-black text-white font-['Outfit']">
              Respect Beyond the Screen — Ekranın Ötesinde Saygı
            </h3>
            <p className="text-sm text-slate-300 max-w-lg">
              Hemen rumuzunu oluştur, dijital denge testini geç ve ZEVRA dünyasında farkındalık yolculuğuna başla.
            </p>
          </div>
          <button
            id="landing-bottom-cta"
            onClick={() => onNavigate('register')}
            className="game-btn-primary px-6 py-3.5 rounded-xl font-black text-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            Hemen Kayıt Ol
          </button>
        </section>
      </div>
    </div>
  );
};
