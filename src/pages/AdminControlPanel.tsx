import React, { useEffect, useState } from 'react';
import {
  AdminSystemSettings,
  CounselorAccount,
  PdrNotification,
  StudentPdrRecord,
} from '../types';
import {
  Settings,
  Users,
  ShieldCheck,
  Cpu,
  MessageSquare,
  Bell,
  Lock,
  Unlock,
  RefreshCw,
  LogOut,
  CheckCircle,
  AlertTriangle,
  Eye,
  Database,
} from 'lucide-react';

interface AdminControlPanelProps {
  adminInfo: {
    id: string;
    username: string;
    fullName: string;
    title: string;
  };
  onLogout: () => void;
  onOpenPdrView: () => void;
}

type AdminTab = 'overview' | 'students' | 'pdr-audit' | 'ai-settings';

export const AdminControlPanel: React.FC<AdminControlPanelProps> = ({
  adminInfo,
  onLogout,
  onOpenPdrView,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [students, setStudents] = useState<StudentPdrRecord[]>([]);
  const [counselors, setCounselors] = useState<CounselorAccount[]>([]);
  const [notifications, setNotifications] = useState<PdrNotification[]>([]);
  const [settings, setSettings] = useState<AdminSystemSettings | null>(null);
  const [analytics, setAnalytics] = useState<{
    totalStudents: number;
    lockedCount: number;
    watchCount: number;
    unreadAlerts: number;
    categoryCounts: Record<string, number>;
  } | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<StudentPdrRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadAdminOverview = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { 'x-cypers-role': 'admin' },
      });
      if (!res.ok) return;
      const data = await res.json();
      setStudents(data.students || []);
      setCounselors(data.counselors || []);
      setNotifications(data.notifications || []);
      setSettings(data.settings || null);
      setAnalytics(data.analytics || null);
      setSelectedStudent((prev) => {
        if (!data.students?.length) return null;
        if (prev) {
          const match = data.students.find((s: StudentPdrRecord) => s.username === prev.username);
          if (match) return match;
        }
        return data.students[0];
      });
    } catch (err) {
      console.error('Yönetici paneli yükleme hatası:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminOverview();
  }, []);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3200);
  };

  const handleStudentAction = async (
    username: string,
    action: 'unlock' | 'lock' | 'trigger_stage2' | 'set_watch'
  ) => {
    try {
      const res = await fetch(`/api/admin/students/${encodeURIComponent(username)}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-cypers-role': 'admin' },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        notify(`${username} üzerinde "${action}" işlemi uygulandı.`);
        await loadAdminOverview();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-cypers-role': 'admin' },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        notify('Yapay zeka ve bağımlılık eşik ayarları kaydedildi.');
        await loadAdminOverview();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-fade-in">
      {/* Üst Başlık */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black text-[#f59e0b] uppercase tracking-wider block mb-1">
            ZEVRA · PDR Dışı Tam Sistem Yönetimi
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-['Outfit'] tracking-tight flex items-center gap-2.5">
            <Settings className="w-7 h-7 text-[#f59e0b]" />
            <span>ZEVRA Özel Kontrol Paneli</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Yetkili: <strong className="text-slate-200">{adminInfo.fullName}</strong> • {adminInfo.title}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenPdrView}
            className="px-3.5 py-2 rounded-xl bg-[#16213b] hover:bg-[#1e2d50] text-[#38bdf8] text-xs font-bold border border-[#24365e] cursor-pointer"
          >
            PDR Görünümünü Denetle
          </button>
          <button
            type="button"
            onClick={loadAdminOverview}
            className="px-3.5 py-2 rounded-xl bg-[#16213b] hover:bg-[#1e2d50] text-slate-200 text-xs font-bold border border-[#24365e] flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Yenile</span>
          </button>
          <button
            type="button"
            id="admin-logout-btn"
            onClick={onLogout}
            className="px-3.5 py-2 rounded-xl bg-[#1c2338] hover:bg-rose-950/50 text-slate-300 hover:text-rose-300 text-xs font-bold border border-[#283352] flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Çıkış</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-2xl bg-teal-950/60 border border-teal-500/50 text-[#2dd4bf] text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Sekme Navigasyonu */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#0e1526] border border-[#1d2a4a]">
        {(
          [
            { id: 'overview', label: 'Genel Bakış & Bilimsel Analiz', icon: <Database className="w-4 h-4" /> },
            { id: 'students', label: 'Öğrenciler & Tam Sohbetler', icon: <MessageSquare className="w-4 h-4" /> },
            { id: 'pdr-audit', label: 'PDR Kadrosu & Bildirimler', icon: <Bell className="w-4 h-4" /> },
            { id: 'ai-settings', label: 'Yapay Zeka & Eşik Ayarları', icon: <Cpu className="w-4 h-4" /> },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            id={`admin-tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 min-w-[160px] py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#1e2d4f] text-white border border-[#2f4578]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 1. GENEL BAKIŞ & AKADEMİK LİTERATÜR DAĞILIMI */}
      {activeTab === 'overview' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="synkra-card rounded-2xl p-5">
              <span className="text-xs font-bold text-slate-400 block">Toplam Öğrenci</span>
              <span className="text-3xl font-black text-white font-['Outfit'] mt-1 block tabular-nums">
                {analytics.totalStudents}
              </span>
            </div>
            <div className="synkra-card rounded-2xl p-5">
              <span className="text-xs font-bold text-amber-300 block">DertBot Gözlem Modu</span>
              <span className="text-3xl font-black text-amber-300 font-['Outfit'] mt-1 block tabular-nums">
                {analytics.watchCount}
              </span>
            </div>
            <div className="synkra-card rounded-2xl p-5">
              <span className="text-xs font-bold text-rose-400 block">Kilitli Hesap (PDR)</span>
              <span className="text-3xl font-black text-rose-400 font-['Outfit'] mt-1 block tabular-nums">
                {analytics.lockedCount}
              </span>
            </div>
            <div className="synkra-card rounded-2xl p-5">
              <span className="text-xs font-bold text-[#2dd4bf] block">Okunmamış PDR Uyarısı</span>
              <span className="text-3xl font-black text-[#2dd4bf] font-['Outfit'] mt-1 block tabular-nums">
                {analytics.unreadAlerts}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bilimsel Sınıflandırma Dağılımı */}
            <div className="synkra-card rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-black text-white font-['Outfit'] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#2dd4bf]" />
                <span>Siber Zorbalık NLP Sınıf Dağılımı</span>
              </h2>
              <p className="text-xs text-slate-400">
                Bilgin & Bekar (2025) Türkçe 4 sınıf + Van Hee ve ark. (2018) ince taneli kategorilerine göre DertBot sohbet analizi:
              </p>
              <div className="space-y-2.5">
                {Object.entries(analytics.categoryCounts).map(([cat, count]) => (
                  <div
                    key={cat}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#0e1526] border border-[#1d2a4a]"
                  >
                    <span className="text-xs font-black text-slate-200">{cat}</span>
                    <span className="text-xs font-black text-[#38bdf8]">{count} Öğrenci</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Aktif Model Mimarisi Bilgisi */}
            <div className="synkra-card rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-black text-white font-['Outfit'] flex items-center gap-2">
                <Cpu className="w-5 h-5 text-[#f59e0b]" />
                <span>Aktif Yapay Zeka & Eğitim Yol Haritası</span>
              </h2>
              <div className="p-4 rounded-2xl bg-[#0e1526] border border-[#1d2a4a] space-y-2 text-xs text-slate-300 leading-relaxed">
                <div>
                  <strong className="text-white">Şu Anki Canlı Motor:</strong>{' '}
                  <span className="text-[#2dd4bf] font-black">
                    {settings?.aiProvider === 'gemini-2.5-flash'
                      ? 'Gemini 2.5 Flash (Otomatik Yedekli)'
                      : 'Özel Eğitilmiş Model Slot'}
                  </span>
                </div>
                <div>
                  <strong className="text-white">Planlanan Kendi Modelimiz:</strong>{' '}
                  Türkçe içerikler için <strong className="text-[#38bdf8]">BERTurk / ConvBERTurk</strong> tabanlı sınıflandırıcı, dengesiz veri için <strong className="text-[#38bdf8]">SMOTE + PMI-SO</strong> ve hibrit <strong className="text-[#38bdf8]">CNN-RF</strong> şiddet derecelendirme katmanı.
                </div>
                <div>
                  <strong className="text-white">2 Aşamalı Bağımlılık Motoru:</strong>{' '}
                  Kayıtta sınır puanı ({settings?.stage1WatchThreshold}) aşılırsa DertBot anti-bağımlılık modunda çalışır; sohbet bağlanma puanı ({settings?.chatTriggerStage2Threshold}) aşılırsa otomatik 2. test tetiklenir.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. ÖĞRENCİLER & TAM SOHBET KAYITLARI */}
      {activeTab === 'students' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 synkra-card rounded-2xl p-4 space-y-2.5 max-h-[620px] overflow-y-auto">
            <h3 className="text-sm font-black text-white px-2 pt-1">Tüm Kayıtlı Öğrenciler</h3>
            {students.map((stu) => (
              <div
                key={stu.username}
                onClick={() => setSelectedStudent(stu)}
                className={`p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                  selectedStudent?.username === stu.username
                    ? 'bg-[#1b2745] border-[#f59e0b]'
                    : 'bg-[#0f172b] border-[#1d2a4a] hover:border-[#2c3f6e]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black text-white">{stu.studentName}</span>
                  <span className="text-[10px] font-black text-[#38bdf8]">{stu.status.toUpperCase()}</span>
                </div>
                <span className="text-[11px] text-slate-400 block">
                  @{stu.username} • Skor: {stu.score} | Sohbet Riski: {stu.chatDependencyScore}
                </span>
              </div>
            ))}
          </div>

          <div className="lg:col-span-8 synkra-card rounded-2xl p-6 space-y-5">
            {selectedStudent ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1f2c4a]">
                  <div>
                    <h3 className="text-xl font-black text-white font-['Outfit']">
                      {selectedStudent.studentName} (@{selectedStudent.username})
                    </h3>
                    <span className="text-xs text-slate-400">
                      Profil: <strong className="text-[#2dd4bf]">{selectedStudent.dependencyProfile}</strong> •
                      2. Test Bekliyor mu?{' '}
                      <strong>{selectedStudent.requiresStage2Test ? 'Evet' : 'Hayır'}</strong>
                    </span>
                  </div>

                  {/* Doğrudan Yönetici Müdahale Butonları */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleStudentAction(selectedStudent.username, 'unlock')}
                      className="px-3 py-1.5 rounded-xl bg-teal-950/60 hover:bg-teal-900/60 text-[#2dd4bf] border border-teal-500/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Unlock className="w-3.5 h-3.5" /> Sıfırla & Aç
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStudentAction(selectedStudent.username, 'set_watch')}
                      className="px-3 py-1.5 rounded-xl bg-sky-950/60 hover:bg-sky-900/60 text-[#38bdf8] border border-sky-500/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Gözlem Modu
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStudentAction(selectedStudent.username, 'trigger_stage2')}
                      className="px-3 py-1.5 rounded-xl bg-amber-950/60 hover:bg-amber-900/60 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" /> 2. Testi Tetikle
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStudentAction(selectedStudent.username, 'lock')}
                      className="px-3 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-500/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" /> Kilitle
                    </button>
                  </div>
                </div>

                {/* AI Özet */}
                <div className="p-4 rounded-2xl bg-[#0e1526] border border-[#1d2a4a]">
                  <span className="text-[11px] font-black text-[#2dd4bf] uppercase block mb-1">
                    PDR'ye İletilen Konuşma Özeti
                  </span>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {selectedStudent.dertbotSummary}
                  </p>
                </div>

                {/* Tam Sohbet Dökümü (Sadece Yönetici) */}
                <div className="space-y-2">
                  <span className="text-xs font-black text-slate-300 block">
                    Ham DertBot Sohbet Kayıtları ({selectedStudent.dertbotMessages?.length || 0} mesaj)
                  </span>
                  <div className="bg-[#0b101d] rounded-2xl border border-[#1b2745] p-4 max-h-72 overflow-y-auto space-y-2.5">
                    {selectedStudent.dertbotMessages && selectedStudent.dertbotMessages.length > 0 ? (
                      selectedStudent.dertbotMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`p-3 rounded-xl text-xs ${
                            msg.sender === 'user'
                              ? 'bg-[#172544] text-white border border-[#243968]'
                              : 'bg-[#121a2d] text-slate-300 border border-[#1d2945]'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                            <span className="font-black">
                              {msg.sender === 'user' ? selectedStudent.studentName : 'DertBot'}
                            </span>
                            <span>
                              {msg.timestamp}
                              {msg.sender === 'user' && msg.cyberCategory
                                ? ` • ${msg.cyberCategory} (${msg.severity}) • Bağlanma +${msg.attachmentSignal || 0}`
                                : ''}
                            </span>
                          </div>
                          <p>{msg.text}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">Kayıtlı sohbet mesajı yok.</p>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <p className="text-slate-400 text-sm">Sol listeden bir öğrenci seçin.</p>
            )}
          </div>
        </div>
      )}

      {/* 3. PDR KADROSU & BİLDİRİM DENETİMİ */}
      {activeTab === 'pdr-audit' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="synkra-card rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-black text-white font-['Outfit'] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#38bdf8]" />
              <span>Yetkili Rehber Öğretmen (PDR) Hesapları</span>
            </h2>
            <div className="space-y-3">
              {counselors.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-2xl bg-[#0e1526] border border-[#1d2a4a] flex items-center justify-between"
                >
                  <div>
                    <div className="text-sm font-black text-white">{c.fullName}</div>
                    <div className="text-xs text-slate-400">
                      @{c.username} • {c.schoolName} • {c.title}
                    </div>
                  </div>
                  <span className="text-xs font-black text-[#2dd4bf]">
                    {c.activeAlertsHandled} İşlem
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="synkra-card rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-black text-white font-['Outfit'] flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#f59e0b]" />
              <span>Sistem Geneli Uyarı Geçmişi</span>
            </h2>
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {notifications.map((n) => (
                <div key={n.id} className="p-3.5 rounded-2xl bg-[#0e1526] border border-[#1d2a4a]">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-black text-white">{n.title}</span>
                    <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-300">{n.message}</p>
                  <span className="text-[10px] font-bold text-[#38bdf8] mt-1 block">
                    Durum: {n.isRead ? 'PDR Tarafından Okundu' : 'Beklemede'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. YAPAY ZEKA & EŞİK AYARLARI */}
      {activeTab === 'ai-settings' && settings && (
        <form
          onSubmit={handleSaveSettings}
          className="synkra-card rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div>
            <h2 className="text-xl font-black text-white font-['Outfit']">
              Yapay Zeka Motoru & Bağımlılık Eşikleri
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Buradaki ayarlar DertBot'un sınır koruma davranışını ve 2. aşama test tetikleme eşiklerini anlık olarak belirler.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block text-xs font-black text-slate-300">
                Aktif Yapay Zeka Sağlayıcısı
              </label>
              <select
                value={settings.aiProvider}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    aiProvider: e.target.value as AdminSystemSettings['aiProvider'],
                  })
                }
                className="w-full px-4 py-3 rounded-xl bg-[#0f172b] border border-[#1f2d4e] text-white text-sm font-bold focus:outline-none focus:border-[#38bdf8]"
              >
                <option value="custom-trained-model">
                  Özel Eğitilmiş ZEVRA Yerel AI (3x GPT-26M: DertBot + ÇözümBot + Simülasyon — Aktif)
                </option>
                <option value="gemini-2.5-flash">Gemini 2.5 Flash (Bulut Yedek Motor)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-black text-slate-300">
                Gelecek Özel Model Endpoint Adresi
              </label>
              <input
                type="text"
                value={settings.customModelEndpoint}
                onChange={(e) => setSettings({ ...settings, customModelEndpoint: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-[#0f172b] border border-[#1f2d4e] text-white text-sm font-bold focus:outline-none focus:border-[#38bdf8]"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-black text-slate-300">
                1. Test Gözlem (Watch) Eşiği (0-15 Puan)
              </label>
              <input
                type="number"
                min={1}
                max={14}
                value={settings.stage1WatchThreshold}
                onChange={(e) =>
                  setSettings({ ...settings, stage1WatchThreshold: Number(e.target.value) })
                }
                className="w-full px-4 py-3 rounded-xl bg-[#0f172b] border border-[#1f2d4e] text-white text-sm font-bold"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-black text-slate-300">
                1. Test Kilit (Fail) Eşiği (0-15 Puan)
              </label>
              <input
                type="number"
                min={2}
                max={15}
                value={settings.stage1FailThreshold}
                onChange={(e) =>
                  setSettings({ ...settings, stage1FailThreshold: Number(e.target.value) })
                }
                className="w-full px-4 py-3 rounded-xl bg-[#0f172b] border border-[#1f2d4e] text-white text-sm font-bold"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-black text-slate-300">
                Sohbet İçinde 2. Test Tetikleme Eşiği (Bağlanma Skoru)
              </label>
              <input
                type="number"
                min={1}
                max={15}
                value={settings.chatTriggerStage2Threshold}
                onChange={(e) =>
                  setSettings({ ...settings, chatTriggerStage2Threshold: Number(e.target.value) })
                }
                className="w-full px-4 py-3 rounded-xl bg-[#0f172b] border border-[#1f2d4e] text-white text-sm font-bold"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-black text-slate-300">
                2. Test Kilit (Fail) Eşiği (0-12 Puan)
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={settings.stage2FailThreshold}
                onChange={(e) =>
                  setSettings({ ...settings, stage2FailThreshold: Number(e.target.value) })
                }
                className="w-full px-4 py-3 rounded-xl bg-[#0f172b] border border-[#1f2d4e] text-white text-sm font-bold"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              id="admin-save-settings-btn"
              className="game-btn-primary px-6 py-3 rounded-xl text-sm font-black cursor-pointer"
            >
              Ayarları Kaydet
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
