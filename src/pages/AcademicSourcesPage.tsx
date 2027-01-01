import React from 'react';
import { NavigationTab } from '../types';
import {
  BookOpen,
  FileText,
  ExternalLink,
  Download,
  Cpu,
  ShieldCheck,
  Users,
  Layers,
  Activity,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

interface AcademicSourcesPageProps {
  onNavigate: (tab: NavigationTab) => void;
}

export interface AcademicPaperItem {
  id: string;
  title: string;
  turkishTitle: string;
  authors: string;
  year: string;
  journal: string;
  pdfUrl: string;
  badge: string;
  keyMetric: string;
  summary: string;
  cypersIntegration: string[];
  accentColor: string;
}

export const ACADEMIC_PAPERS: AcademicPaperItem[] = [
  {
    id: 'bilgin-bekar-2025',
    title: 'Turkish Cyberbullying Detection with Fine-Tuned Pre-Trained Language Models',
    turkishTitle: 'İnce Ayar Yapılmış Ön Eğitimli Dil Modelleri ile Türkçe Siber Zorbalık Tespiti',
    authors: 'Metin Bilgin & Şeyma Bekar (Bursa Uludağ Üniversitesi)',
    year: '2025',
    journal: 'Bilişim Teknolojileri Dergisi, Cilt 18, Sayı 2, s. 115–127 (DOI: 10.17671/gazibtd.1528238)',
    pdfUrl: '/assets/aistudio/10.17671-gazibtd.1528238-4122622_7f1ff314.pdf',
    badge: 'BERTurk • Türkçe Çok Sınıflı NLP',
    keyMetric: 'BERTurk F1-Skoru: 0.884 (%88.2 Doğruluk)',
    summary:
      'Türkçe sosyal medya metinlerinden oluşan 3.388 etiketli veri kümesi üzerinde BERTurk, ConvBERTurk ve DistilBERTurk modelleri karşılaştırılmıştır. Siber zorbalık yalnızca "var/yok" olarak değil; Irkçılık (Racism), Cinsiyetçilik (Sexism), Saldırgan Dil (Offensive Language) ve Nötr (Neutral) olmak üzere çok sınıflı (multi-class) olarak modellenmiştir.',
    cypersIntegration: [
      'DertBot ve PDR analiz motorunda Türkçe mesajların Irkçılık, Cinsiyetçilik, Saldırgan Dil ve Nötr sınıflarına ayrıştırılması.',
      'Özel Yönetici Panelinde gelecekte entegre edilecek kendi eğittiğimiz BERTurk tabanlı özel modelin referans mimarisi.',
    ],
    accentColor: 'border-purple-500/40 bg-purple-500/10 text-purple-300',
  },
  {
    id: 'van-hee-2018',
    title: 'Automatic detection of cyberbullying in social media text',
    turkishTitle: 'Sosyal Medya Metinlerinde Siber Zorbalığın Otomatik Tespiti ve Katılımcı Rolleri',
    authors: 'Cynthia Van Hee, Gilles Jacobs, Chris Emmery, Bart Desmet, Els Lefever et al.',
    year: '2018',
    journal: 'PLOS ONE 13(10): e0203794 (DOI: 10.1371/journal.pone.0203794)',
    pdfUrl: '/assets/aistudio/file_8323675e.pdf',
    badge: 'Katılımcı Rolleri (Zorba / Mağdur / Tanık)',
    keyMetric: '4 Katılımcı Rolü & İnce Taneli Zorbalık Taksonomisi',
    summary:
      'Siber zorbalık olaylarını yalnızca saldırgan mesajlarla değil, olaydaki katılımcı rolleriyle (Harasser/Zorba, Victim/Mağdur, Bystander-Defender/Savunucu Tanık, Bystander-Assistant/Zorba-Yardımcısı Tanık) ve alt kategorilerle (Tehdit/Şantaj, Hakaret, Dışlama, İftira/İfşa, Cinsel İma) modelleyen temel literatür çalışmasıdır.',
    cypersIntegration: [
      'CYPERS Siber Zorbalık Simülasyonu modülündeki 3 ana rolün (Zorba, Mağdur, Tanık) ve "Savunucu Tanık" (Bystander-Defender) karar ağaçlarının bilimsel temeli.',
      'Şaka amaçlı tek bir paylaşımın "kartopu etkisi" (snowball effect) ile nasıl ağır siber zorbalığa dönüştüğünün simülasyonu.',
    ],
    accentColor: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
  },
  {
    id: 'talpur-osullivan-2020',
    title: 'Cyberbullying severity detection: A machine learning approach',
    turkishTitle: 'Siber Zorbalık Şiddet (Risk) Seviyesi Tespiti: Makine Öğrenmesi Yaklaşımı',
    authors: 'Bandeh Ali Talpur & Declan O’Sullivan (Trinity College Dublin)',
    year: '2020',
    journal: 'PLOS ONE 15(10): e0240924 (DOI: 10.1371/journal.pone.0240924)',
    pdfUrl: '/assets/aistudio/file__1__d626481a.pdf',
    badge: '3 Risk Seviyesi (Low / Medium / High)',
    keyMetric: '%91.15 Doğruluk • 0.971 Binary AUC (PMI-SO + SMOTE + RF)',
    summary:
      'Siber zorbalık vakalarının aynı ciddiyette olmadığını ortaya koyarak olayları Düşük (Low), Orta (Medium) ve Yüksek (High) risk/şiddet seviyelerine göre sınıflandırmıştır. PMI-Semantic Orientation, SMOTE sınıf dengeleme ve Random Forest / Embedding öznitelikleri kullanılmıştır.',
    cypersIntegration: [
      'ÇözümBot modülünün anlattığın duruma göre 3 Farklı Risk Seviyesinde (Düşük Risk, Orta Risk, Yüksek/Kritik Risk) yaş grubuna uygun çözüm planı üretmesi.',
      'PDR Rehberlik Paneline düşen bildirimlerin aciliyet ve şiddet derecelendirmesi.',
    ],
    accentColor: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  },
  {
    id: 'nitya-harshitha-2024',
    title: 'ProTect: a hybrid deep learning model for proactive detection of cyberbullying on social media',
    turkishTitle: 'ProTect: Sosyal Medyada Siber Zorbalığın Proaktif Tespiti İçin Hibrit Derin Öğrenme Modeli',
    authors: 'T. Nitya Harshitha, Manjula Devarakonda Venkata, D. N. Vasundhara et al.',
    year: '2024',
    journal: 'Frontiers in Artificial Intelligence, 7:1269366 (DOI: 10.3389/frai.2024.1269366)',
    pdfUrl: '/assets/aistudio/frai-07-1269366_89bd1ce4.pdf',
    badge: 'ProTect Hibrit CNN-RF • Proaktif Koruma',
    keyMetric: '%96–%98.4 Doğruluk & 3.4sn Daha Hızlı Gerçek Zamanlı Analiz',
    summary:
      'Evrişimli Sinir Ağları (CNN) ile Random Forest (RF) sınıflandırıcısını ve SMOTE dengelemesini birleştiren ProTect mimarisi, siber zorbalığı olay büyüyüp mağdura kalıcı zarar vermeden önce proaktif ve gerçek zamanlı olarak tespit etmeyi sağlar.',
    cypersIntegration: [
      'DertBot konuşmaları sırasında kriz veya siber şantaj sinyallerinin proaktif olarak yakalanıp anında PDR paneline bildirim düşürülmesi.',
      'Gelecekte eklenecek özel yapay zekâ modelimizin hibrit (BERTurk + CNN-RF) mimari tasarımı.',
    ],
    accentColor: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  },
  {
    id: 'muhammad-arif-2021',
    title: 'A Systematic Review of Machine Learning Algorithms in Cyberbullying Detection: Future Directions and Challenges',
    turkishTitle: 'Siber Zorbalık Tespitinde Makine Öğrenmesi Algoritmalarının Sistematik İncelemesi ve Müdahale Politikaları',
    authors: 'Muhammad Arif (University of Management and Technology)',
    year: '2021',
    journal: 'Journal of Information Security & Cybercrimes Research (JISCR), Vol. 4, Issue 1, pp. 1–26',
    pdfUrl: '/assets/aistudio/falmekhlafi__1._A_Systematic_Review_of_Machine_Learning_Algorithms_in_Cyberbullying_2e3b07e4.pdf',
    badge: 'Üçlü Etkileşim & Ruh Sağlığı Takibi',
    keyMetric: '50+ Akademik Çalışma Sentezi & Otomatik Müdahale Çerçevesi',
    summary:
      '10–19 yaş ergenlik dönemindeki öğrencilerde Zorba–Mağdur–Tanık üçlü karşılıklı etkileşimini (triadic reciprocal relationships), siber zorbalığın ruh sağlığı (depresyon, yalnızlık, izolasyon) üzerindeki etkilerini ve otomatik uyarı/müdahale politikalarını incelemektedir.',
    cypersIntegration: [
      '12–18 yaş ortaokul ve lise hedef kitlesi için ruh sağlığı ve duygusal sıkıntı (emotional distress) izleme katmanı.',
      '2 Aşamalı Yapay Zekâ Bağımlılık Testi: DertBot\'a arkadaş gibi bağlanma riski olan öğrencilerin sınır modunda korunması ve bağımlılık geliştiğinde doğrudan PDR öğretmenine yönlendirilmesi.',
    ],
    accentColor: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
  },
];

export const AcademicSourcesPage: React.FC<AcademicSourcesPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Platforma Dön
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onNavigate('scenarios')}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-purple-300 cursor-pointer"
          >
            3 Rollü Simülasyonu Dene →
          </button>
          <button
            onClick={() => onNavigate('cozumbot')}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-sky-300 cursor-pointer"
          >
            3 Risk Seviyeli ÇözümBot →
          </button>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="bg-[#11192e] border border-[#233259] rounded-3xl p-6 sm:p-10 shadow-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-black uppercase tracking-wider mb-3">
          <BookOpen className="w-3.5 h-3.5" />
          ZEVRA Bilimsel Temel & Akademik Literatür Kaynakları
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
          Platformun Dayandığı Hakemli Makaleler ve PDF Kaynakları
        </h1>
        <p className="text-slate-300 text-sm sm:text-base mt-3 max-w-3xl leading-relaxed">
          ZEVRA (Zero Exclusion, Voice, Respect & Awareness) yalnızca bir mesaj analiz aracı değil; uluslararası ve ulusal hakemli bilimsel
          makalelerdeki siber zorbalık sınıflandırmalarını, katılımcı rollerini (Zorba, Mağdur,
          Tanık), 3 kademeli risk seviyelerini ve proaktif PDR koruma politikalarını temel alan
          bütüncül bir dijital rehberlik ve simülasyon platformudur.
        </p>

        {/* Architecture Mapping Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-7">
          <div className="p-4 rounded-2xl bg-[#0b1120] border border-slate-800">
            <div className="flex items-center gap-2 text-purple-300 font-black text-xs mb-1">
              <Cpu className="w-4 h-4" /> Türkçe NLP & Kategoriler
            </div>
            <p className="text-xs text-slate-400">
              Bilgin & Bekar (2025) BERTurk sınıflandırması + Gemini 2.5 Flash hibrit motoru.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#0b1120] border border-slate-800">
            <div className="flex items-center gap-2 text-amber-300 font-black text-xs mb-1">
              <Layers className="w-4 h-4" /> 3 Risk Seviyeli ÇözümBot
            </div>
            <p className="text-xs text-slate-400">
              Talpur & O&apos;Sullivan (2020) Düşük / Orta / Yüksek şiddet derecelendirmesi.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#0b1120] border border-slate-800">
            <div className="flex items-center gap-2 text-sky-300 font-black text-xs mb-1">
              <Users className="w-4 h-4" /> 3 Rollü Simülasyon
            </div>
            <p className="text-xs text-slate-400">
              Van Hee et al. (2018) Zorba, Mağdur ve Savunucu Tanık rol modellemesi.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#0b1120] border border-slate-800">
            <div className="flex items-center gap-2 text-emerald-300 font-black text-xs mb-1">
              <Activity className="w-4 h-4" /> Proaktif PDR & Bağımlılık Kalkanı
            </div>
            <p className="text-xs text-slate-400">
              Arif (2021) & ProTect (2024) ruh sağlığı izleme ve 2 aşamalı bağımlılık testi.
            </p>
          </div>
        </div>
      </div>

      {/* 5 Academic Papers List */}
      <div className="space-y-5">
        {ACADEMIC_PAPERS.map((paper, idx) => (
          <div
            key={paper.id}
            className="bg-[#11192e] border border-[#233259] rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col lg:flex-row gap-6 justify-between"
          >
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-black text-white">
                  Kaynak #{idx + 1} ({paper.year})
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-black border ${paper.accentColor}`}
                >
                  {paper.badge}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-900/90 border border-slate-800 text-slate-300">
                  {paper.keyMetric}
                </span>
              </div>

              <div>
                <h2 className="text-lg sm:text-xl font-black text-white">{paper.turkishTitle}</h2>
                <p className="text-xs sm:text-sm font-semibold text-slate-400 italic mt-0.5">
                  {paper.title}
                </p>
              </div>

              <div className="text-xs text-slate-300 font-medium">
                <strong className="text-slate-200">Yazarlar:</strong> {paper.authors} •{' '}
                <strong className="text-slate-200">Yayın:</strong> {paper.journal}
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-[#0b1120] p-4 rounded-2xl border border-slate-800/90">
                {paper.summary}
              </p>

              <div className="space-y-1.5 pt-1">
                <div className="text-xs font-black uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  ZEVRA Platformunda Nasıl Kullanıldı?
                </div>
                <ul className="space-y-1">
                  {paper.cypersIntegration.map((point, pIdx) => (
                    <li
                      key={pIdx}
                      className="text-xs text-slate-200 flex items-start gap-2 leading-relaxed"
                    >
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* PDF Action Box */}
            <div className="lg:w-64 shrink-0 flex flex-col justify-between bg-[#0b1120] border border-slate-800 rounded-2xl p-5">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 mb-3">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="text-sm font-black text-white mb-1">Tam Metin PDF Makale</div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Makalenin orijinal PDF dosyasını tarayıcıda görüntüleyebilir veya bilgisayarınıza
                  indirebilirsiniz.
                </p>
              </div>

              <div className="space-y-2.5 mt-5">
                <a
                  href={paper.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                  PDF Makaleyi Aç
                </a>
                <a
                  href={paper.pdfUrl}
                  download
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all"
                >
                  <Download className="w-4 h-4" />
                  PDF İndir
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
