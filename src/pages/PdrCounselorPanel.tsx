import React, { useEffect, useRef, useState } from 'react';
import { PdrChatLogAnalysis, PdrNotification, StudentPdrRecord } from '../types';
import {
  Users,
  CheckCircle,
  Lock,
  Unlock,
  Search,
  BookOpen,
  Bell,
  MessageSquareText,
  ShieldAlert,
  RefreshCw,
  LogOut,
  Plus,
  Check,
  Sparkles,
  HeartPulse,
  AlertTriangle,
  Loader2,
  ClipboardCheck,
} from 'lucide-react';

interface PdrCounselorPanelProps {
  staffInfo: {
    id: string;
    username: string;
    fullName: string;
    schoolName?: string;
    title: string;
  };
  roleHeader: 'counselor' | 'admin';
  onLogout: () => void;
}

export const PdrCounselorPanel: React.FC<PdrCounselorPanelProps> = ({
  staffInfo,
  roleHeader,
  onLogout,
}) => {
  const [records, setRecords] = useState<StudentPdrRecord[]>([]);
  const [notifications, setNotifications] = useState<PdrNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedRecord, setSelectedRecord] = useState<StudentPdrRecord | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'locked' | 'review' | 'watch'>('all');
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [analyzingUsername, setAnalyzingUsername] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const activeUsernameRef = useRef<string | null>(null);

  useEffect(() => {
    activeUsernameRef.current = selectedRecord?.username || null;
  }, [selectedRecord?.username]);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/pdr/dashboard', {
        headers: { 'x-cypers-role': roleHeader },
      });
      if (!res.ok) return;
      const data = await res.json();
      setRecords(data.records || []);
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
      setSelectedRecord((prev) => {
        if (!data.records?.length) return null;
        if (prev) {
          const match = data.records.find((r: StudentPdrRecord) => r.username === prev.username);
          if (match) return match;
        }
        return data.records[0];
      });
    } catch (err) {
      console.error('PDR panel yükleme hatası:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleAnalyzeLogs = async (username: string) => {
    setAnalyzingUsername(username);
    setAnalysisError(null);
    try {
      const res = await fetch(`/api/pdr/students/${encodeURIComponent(username)}/analyze-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-cypers-role': roleHeader },
      });
      const data = await res.json();
      if (!res.ok) {
        if (activeUsernameRef.current === username) {
          setAnalysisError(data.error || 'Sohbet kayıtları analiz edilemedi.');
        }
        return;
      }
      const updatedRecord: StudentPdrRecord | undefined = data.record;
      const updatedAnalysis: PdrChatLogAnalysis | undefined = data.analysis;

      setRecords((prev) =>
        prev.map((rec) =>
          rec.username === username
            ? updatedRecord || { ...rec, lastLogAnalysis: updatedAnalysis }
            : rec
        )
      );
      setSelectedRecord((prev) =>
        prev && prev.username === username
          ? updatedRecord || { ...prev, lastLogAnalysis: updatedAnalysis }
          : prev
      );
    } catch (err) {
      console.error('Gemini sohbet analizi hatası:', err);
      if (activeUsernameRef.current === username) {
        setAnalysisError('Analiz sunucusuna ulaşılamadı. Lütfen tekrar deneyin.');
      }
    } finally {
      setAnalyzingUsername((prev) => (prev === username ? null : prev));
    }
  };

  // Automatically run Gemini summary analysis when a student is selected and lacks an up-to-date analysis
  useEffect(() => {
    if (!selectedRecord) return;
    setAnalysisError(null);
    const needsAnalysis =
      selectedRecord.dertbotMessagesCount > 0 &&
      (!selectedRecord.lastLogAnalysis ||
        selectedRecord.lastLogAnalysis.analyzedMessageCount !== selectedRecord.dertbotMessagesCount);
    if (needsAnalysis && analyzingUsername !== selectedRecord.username) {
      handleAnalyzeLogs(selectedRecord.username);
    }
  }, [selectedRecord?.username, selectedRecord?.dertbotMessagesCount]);

  const showToast = (msg: string) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(null), 3200);
  };

  const handleMarkNotificationRead = async (id: string) => {
    try {
      const res = await fetch(`/api/pdr/notifications/${id}/read`, {
        method: 'POST',
        headers: { 'x-cypers-role': roleHeader },
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications);
        setUnreadCount(data.notifications.filter((n: PdrNotification) => !n.isRead).length);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleJumpToStudent = (username: string, notifId?: string) => {
    const match = records.find((r) => r.username.toLowerCase() === username.toLowerCase());
    if (match) setSelectedRecord(match);
    if (notifId) handleMarkNotificationRead(notifId);
  };

  const handleUnlockRecord = async (username: string) => {
    try {
      const res = await fetch(`/api/pdr/students/${encodeURIComponent(username)}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-cypers-role': roleHeader },
      });
      if (res.ok) {
        showToast(`${username} kullanıcısının kilidi kaldırıldı ve gözlem moduna alındı.`);
        await fetchDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLockRecord = async (username: string) => {
    try {
      const res = await fetch(`/api/pdr/students/${encodeURIComponent(username)}/lock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-cypers-role': roleHeader },
      });
      if (res.ok) {
        showToast(`${username} güvenlik ve PDR değerlendirmesi için geçici korumaya alındı.`);
        await fetchDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord || !newNote.trim()) return;
    try {
      const res = await fetch(
        `/api/pdr/students/${encodeURIComponent(selectedRecord.username)}/notes`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-cypers-role': roleHeader },
          body: JSON.stringify({ note: newNote.trim() }),
        }
      );
      if (res.ok) {
        setNewNote('');
        showToast('Rehberlik görüşme notu kaydedildi.');
        await fetchDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredRecords = records.filter((r) => {
    const matchesSearch =
      r.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.schoolNumber.includes(searchTerm) ||
      r.classRoom.toLowerCase().includes(searchTerm.toLowerCase());
    if (filterStatus === 'locked') return matchesSearch && r.status === 'locked';
    if (filterStatus === 'review') return matchesSearch && r.status === 'under_review';
    if (filterStatus === 'watch') return matchesSearch && r.dependencyProfile === 'watch';
    return matchesSearch;
  });

  const severityLabel = (sev: string) => {
    if (sev === 'high') return 'Yüksek';
    if (sev === 'medium') return 'Orta';
    if (sev === 'low') return 'Düşük';
    return 'Yok';
  };

  const roleLabel = (role: string) => {
    if (role === 'victim') return 'Mağdur';
    if (role === 'bystander_defender') return 'Savunucu Tanık';
    if (role === 'bystander_assistant') return 'Destekçi Tanık';
    if (role === 'harasser') return 'Zorba';
    return 'Belirlenmedi';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-fade-in">
      {/* Üst Başlık & Rehber Öğretmen Bilgisi */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black text-[#38bdf8] uppercase tracking-wider block mb-1">
            ZEVRA · {staffInfo.schoolName || 'Okul Rehberlik ve Psikolojik Danışmanlık Servisi'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-['Outfit'] tracking-tight flex items-center gap-2.5">
            <Users className="w-7 h-7 text-[#38bdf8]" />
            <span>ZEVRA PDR Rehberlik Takip Paneli</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Yetkili: <strong className="text-slate-200">{staffInfo.fullName}</strong> • Sadece rehber öğretmen erişimine açık alan
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            id="pdr-refresh-btn"
            onClick={fetchDashboard}
            className="px-3.5 py-2 rounded-xl bg-[#16213b] hover:bg-[#1e2d50] text-slate-200 text-xs font-bold border border-[#24365e] transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Yenile</span>
          </button>

          <button
            type="button"
            id="pdr-logout-btn"
            onClick={onLogout}
            className="px-3.5 py-2 rounded-xl bg-[#1c2338] hover:bg-rose-950/50 text-slate-300 hover:text-rose-300 text-xs font-bold border border-[#283352] hover:border-rose-500/40 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Güvenli Çıkış</span>
          </button>
        </div>
      </div>

      {actionMsg && (
        <div className="p-3.5 rounded-2xl bg-teal-950/60 border border-teal-500/50 text-[#2dd4bf] text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* CANLI PDR BİLDİRİMLERİ (Otomatik Uyarı Merkezi) */}
      <section className="synkra-card rounded-2xl p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-white font-['Outfit'] flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#f59e0b]" />
            <span>Otomatik Rehberlik Bildirimleri</span>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-xs font-black tabular-nums">
                {unreadCount} Yeni Uyarı
              </span>
            )}
          </h2>
          <span className="text-xs text-slate-400">
            DertBot ve Bağımlılık Testlerinden düşen kritik uyarılar
          </span>
        </div>

        {notifications.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">Henüz aktif bir uyarı bildirimi bulunmuyor.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-56 overflow-y-auto pr-1">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2 ${
                  !notif.isRead
                    ? notif.severity === 'critical'
                      ? 'bg-rose-950/35 border-rose-500/50'
                      : 'bg-amber-950/30 border-amber-500/45'
                    : 'bg-[#0d1323] border-[#1d2845] opacity-75'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-xs font-black ${
                        notif.severity === 'critical'
                          ? 'text-rose-300'
                          : notif.severity === 'high'
                          ? 'text-amber-300'
                          : 'text-[#38bdf8]'
                      }`}
                    >
                      {notif.title}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0">{notif.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{notif.message}</p>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => handleJumpToStudent(notif.studentUsername, notif.id)}
                    className="text-[11px] font-black text-[#2dd4bf] hover:underline cursor-pointer"
                  >
                    Öğrenci Dosyasını Aç →
                  </button>
                  {!notif.isRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkNotificationRead(notif.id)}
                      className="text-[11px] font-bold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3 h-3" /> Okundu
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ANA ÇALIŞMA ALANI: SOL ÖĞRENCİ LİSTESİ / SAĞ DERTBOT ÖZETİ & SİBER KARNE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SOL: Öğrenci Takip Listesi (Span 5) */}
        <div className="lg:col-span-5 synkra-card rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-white font-['Outfit']">
              Öğrenci Durumları
            </h2>
            <span className="px-2 py-0.5 rounded-lg bg-[#0e1626] border border-[#233357] text-xs font-bold text-[#38bdf8]">
              {filteredRecords.length} Öğrenci
            </span>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Öğrenci adı, rumuz veya sınıf ara..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0f172a] border border-[#1e2c4c] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#38bdf8]"
              />
            </div>

            <div className="grid grid-cols-4 gap-1">
              {(
                [
                  { id: 'all', label: 'Tümü' },
                  { id: 'locked', label: 'Kilitli' },
                  { id: 'review', label: 'Uyarılı' },
                  { id: 'watch', label: 'Gözlem' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setFilterStatus(st.id)}
                  className={`py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    filterStatus === st.id
                      ? 'bg-[#1f2d4e] text-white shadow-inner'
                      : 'text-slate-400 hover:text-slate-200 bg-[#0f172a]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {filteredRecords.map((rec) => {
              const isSelected = selectedRecord?.username === rec.username;
              const isLocked = rec.status === 'locked';
              const isReview = rec.status === 'under_review';
              const isWatch = rec.dependencyProfile === 'watch' && !isLocked;

              return (
                <div
                  key={rec.id}
                  id={`pdr-record-${rec.username}`}
                  onClick={() => setSelectedRecord(rec)}
                  className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1b2745] border-[#38bdf8]'
                      : 'bg-[#10172b] border-[#1d2a4a] hover:border-[#2b3c66]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-black text-sm text-white">{rec.studentName}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black ${
                        isLocked
                          ? 'bg-rose-950/80 text-rose-300 border border-rose-500/50'
                          : isReview
                          ? 'bg-amber-950/80 text-amber-300 border border-amber-500/50'
                          : isWatch
                          ? 'bg-sky-950/80 text-sky-300 border border-sky-500/50'
                          : 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/50'
                      }`}
                    >
                      {isLocked
                        ? 'KİLİTLİ'
                        : isReview
                        ? 'İNCELEME'
                        : isWatch
                        ? 'GÖZLEM'
                        : 'SAĞLIKLI'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                    <span>
                      @{rec.username} • {rec.classRoom}
                    </span>
                    <span className="text-amber-400 font-bold">
                      Test: {rec.score} | Sohbet Riski: {rec.chatDependencyScore}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 line-clamp-1">{rec.aiAttachmentRisk}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* SAĞ: Seçili Öğrenci Detayı & DertBot Görüşme Özeti (Span 7) */}
        <div className="lg:col-span-7 space-y-6">
          {selectedRecord ? (
            <div className="synkra-card rounded-2xl p-6 shadow-xl space-y-5">
              {/* Başlık & Kilit Aç/Kapat */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1f2c4a]">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-black text-white font-['Outfit']">
                      {selectedRecord.studentName}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#0e1626] border border-[#202f54] text-xs font-bold text-slate-300">
                      {selectedRecord.classRoom} • No: {selectedRecord.schoolNumber}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 mt-1 block">
                    Son Değerlendirme: {selectedRecord.testDate} • 2. Test Sayısı:{' '}
                    {selectedRecord.stage2CompletedCount}
                  </span>
                </div>

                {selectedRecord.status === 'locked' ? (
                  <button
                    type="button"
                    id="pdr-unlock-btn"
                    onClick={() => handleUnlockRecord(selectedRecord.username)}
                    className="game-btn-mint px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <Unlock className="w-4 h-4" />
                    <span>Görüşme Tamamlandı: Kilidi Aç</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    id="pdr-lock-btn"
                    onClick={() => handleLockRecord(selectedRecord.username)}
                    className="px-4 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-black flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Koruma Amaçlı Kilitle</span>
                  </button>
                )}
              </div>

              {/* Gemini Sohbet Kaydı Analizi & Özlü Özet Görünümü */}
              <div
                id="pdr-gemini-log-summary"
                className="bg-[#0d1323] p-4 sm:p-5 rounded-xl border border-[#223052] space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1d2845]">
                  <div>
                    <span className="text-xs font-black text-[#2dd4bf] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>Gemini Sohbet Analizi & Özlü Özet</span>
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-0.5 tabular-nums">
                      İncelenen kayıt: {selectedRecord.dertbotMessagesCount} mesaj
                      {selectedRecord.lastLogAnalysis?.analyzedAt
                        ? ` • Son analiz: ${selectedRecord.lastLogAnalysis.analyzedAt}`
                        : ''}
                    </span>
                  </div>

                  <button
                    type="button"
                    id="pdr-analyze-logs-btn"
                    onClick={() => handleAnalyzeLogs(selectedRecord.username)}
                    disabled={analyzingUsername === selectedRecord.username}
                    className="px-3 py-1.5 rounded-lg bg-[#131c31] hover:bg-[#1a2642] text-[#38bdf8] text-xs font-bold border border-[#223052] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {analyzingUsername === selectedRecord.username ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Analiz Ediliyor...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Yeniden Analiz Et</span>
                      </>
                    )}
                  </button>
                </div>

                {analysisError && (
                  <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{analysisError}</span>
                  </div>
                )}

                {analyzingUsername === selectedRecord.username && !selectedRecord.lastLogAnalysis ? (
                  <div className="py-6 flex flex-col items-center justify-center gap-2 text-center">
                    <Loader2 className="w-6 h-6 text-[#2dd4bf] animate-spin" />
                    <p className="text-xs font-semibold text-slate-300">
                      Gemini son sohbet kayıtlarını siber zorbalık ve duygusal sıkıntı belirtileri açısından analiz ediyor...
                    </p>
                  </div>
                ) : selectedRecord.lastLogAnalysis ? (
                  <div className="space-y-4">
                    {/* Madde İşaretli Özet */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-slate-400 block">
                        Öne Çıkan Bulgular (Özlü Özet)
                      </span>
                      <ul
                        id="pdr-gemini-bullet-list"
                        className="space-y-2 text-xs sm:text-sm text-slate-100 leading-relaxed"
                      >
                        {selectedRecord.lastLogAnalysis.bulletPoints.map((bullet, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 bg-[#131c31] px-3.5 py-2.5 rounded-lg border border-[#1d2845]"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2dd4bf] mt-2 shrink-0" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* 2 Sütunlu Belirti Kartları: Siber Zorbalık & Duygusal Sıkıntı */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Siber Zorbalık Belirtileri */}
                      <div
                        className={`p-3.5 rounded-xl border space-y-1.5 ${
                          selectedRecord.lastLogAnalysis.cyberbullyingSignals.detected
                            ? 'bg-amber-950/20 border-amber-500/35'
                            : 'bg-[#131c31] border-[#1d2845]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                            <ShieldAlert className="w-3.5 h-3.5 text-[#f59e0b]" />
                            <span>Siber Zorbalık Belirtisi</span>
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              selectedRecord.lastLogAnalysis.cyberbullyingSignals.detected
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-teal-500/15 text-[#2dd4bf]'
                            }`}
                          >
                            {selectedRecord.lastLogAnalysis.cyberbullyingSignals.detected
                              ? selectedRecord.lastLogAnalysis.cyberbullyingSignals.category
                              : 'Tespit Edilmedi'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {selectedRecord.lastLogAnalysis.cyberbullyingSignals.evidenceSummary}
                        </p>
                      </div>

                      {/* Duygusal Sıkıntı (Distress) Belirtileri */}
                      <div
                        className={`p-3.5 rounded-xl border space-y-1.5 ${
                          selectedRecord.lastLogAnalysis.emotionalDistressSignals.level === 'critical' ||
                          selectedRecord.lastLogAnalysis.emotionalDistressSignals.level === 'high'
                            ? 'bg-rose-950/25 border-rose-500/35'
                            : selectedRecord.lastLogAnalysis.emotionalDistressSignals.level === 'moderate'
                            ? 'bg-amber-950/20 border-amber-500/35'
                            : 'bg-[#131c31] border-[#1d2845]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                            <HeartPulse className="w-3.5 h-3.5 text-[#38bdf8]" />
                            <span>Duygusal Sıkıntı Durumu</span>
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              selectedRecord.lastLogAnalysis.emotionalDistressSignals.level === 'critical'
                                ? 'bg-rose-500/25 text-rose-300'
                                : selectedRecord.lastLogAnalysis.emotionalDistressSignals.level === 'high'
                                ? 'bg-rose-500/20 text-rose-300'
                                : selectedRecord.lastLogAnalysis.emotionalDistressSignals.level === 'moderate'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-teal-500/15 text-[#2dd4bf]'
                            }`}
                          >
                            {selectedRecord.lastLogAnalysis.emotionalDistressSignals.level === 'critical'
                              ? 'Kritik'
                              : selectedRecord.lastLogAnalysis.emotionalDistressSignals.level === 'high'
                              ? 'Yüksek'
                              : selectedRecord.lastLogAnalysis.emotionalDistressSignals.level === 'moderate'
                              ? 'Orta'
                              : 'Normal'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {selectedRecord.lastLogAnalysis.emotionalDistressSignals.summary}
                        </p>
                        {selectedRecord.lastLogAnalysis.emotionalDistressSignals.indicators.length > 0 && (
                          <p className="text-[11px] text-slate-400">
                            Göstergeler:{' '}
                            {selectedRecord.lastLogAnalysis.emotionalDistressSignals.indicators.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Önerilen PDR Adımı */}
                    <div className="bg-[#131c31] px-3.5 py-2.5 rounded-lg border border-[#1d2845] flex items-start gap-2.5">
                      <ClipboardCheck className="w-4 h-4 text-[#2dd4bf] shrink-0 mt-0.5" />
                      <div className="text-xs text-slate-200 leading-relaxed">
                        <span className="font-bold text-white">Önerilen PDR Adımı: </span>
                        <span>{selectedRecord.lastLogAnalysis.recommendedAction}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm font-medium text-slate-300 leading-relaxed">
                    {selectedRecord.dertbotSummary}
                  </p>
                )}
              </div>

              {/* Akademik Siber Zorbalık Risk & Bağımlılık Analizi */}
              <div className="bg-[#10172b] p-4 rounded-2xl border border-[#1e2c4c] space-y-3">
                <span className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Bağımlılık & Siber Zorbalık Sınıflandırması</span>
                </span>
                <p className="text-sm font-bold text-white">{selectedRecord.aiAttachmentRisk}</p>
                <p className="text-xs text-slate-300">{selectedRecord.alertReason}</p>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="bg-[#0b1120] p-2.5 rounded-xl border border-[#1a2644]">
                    <span className="text-[10px] text-slate-400 block">Zorbalık Türü</span>
                    <span className="text-xs font-black text-[#38bdf8]">
                      {selectedRecord.cyberAnalysis.dominantCategory}
                    </span>
                  </div>
                  <div className="bg-[#0b1120] p-2.5 rounded-xl border border-[#1a2644]">
                    <span className="text-[10px] text-slate-400 block">Şiddet Düzeyi</span>
                    <span className="text-xs font-black text-[#f59e0b]">
                      {severityLabel(selectedRecord.cyberAnalysis.highestSeverity)}
                    </span>
                  </div>
                  <div className="bg-[#0b1120] p-2.5 rounded-xl border border-[#1a2644]">
                    <span className="text-[10px] text-slate-400 block">Katılımcı Rolü</span>
                    <span className="text-xs font-black text-[#2dd4bf]">
                      {roleLabel(selectedRecord.cyberAnalysis.detectedRole)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Dijital Siber Farkındalık Karnesi */}
              <div className="space-y-2.5">
                <h4 className="text-sm font-black text-white font-['Outfit'] flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#38bdf8]" />
                  <span>Dijital Farkındalık Karnesi</span>
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      label: 'Siber Güvenlik Bilinci',
                      val: selectedRecord.digitalReportCard.cyberAwareness,
                      color: 'bg-[#38bdf8]',
                      text: 'text-[#38bdf8]',
                    },
                    {
                      label: 'Dijital Empati',
                      val: selectedRecord.digitalReportCard.empathyScore,
                      color: 'bg-[#2dd4bf]',
                      text: 'text-[#2dd4bf]',
                    },
                    {
                      label: 'Zorbalığa Direnç',
                      val: selectedRecord.digitalReportCard.resilienceScore,
                      color: 'bg-[#fbbf24]',
                      text: 'text-[#fbbf24]',
                    },
                    {
                      label: 'Ekran & AI Dengesi',
                      val: selectedRecord.digitalReportCard.screenBalanceScore,
                      color: 'bg-rose-500',
                      text: 'text-rose-400',
                    },
                  ].map((m) => (
                    <div key={m.label} className="bg-[#0f172a] p-3 rounded-2xl border border-[#1d2a4a]">
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span className="text-slate-300">{m.label}</span>
                        <span className={`${m.text} font-black`}>%{m.val}</span>
                      </div>
                      <div className="w-full bg-[#18233c] h-2 rounded-full overflow-hidden">
                        <div className={`${m.color} h-full rounded-full`} style={{ width: `${m.val}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* PDR Görüşme Notları */}
              <div className="bg-[#121c33] p-4 rounded-2xl border border-[#203157] space-y-3">
                <span className="text-xs font-black text-[#38bdf8] uppercase tracking-wider block">
                  PDR Görüşme Notları
                </span>
                {selectedRecord.counselorNotes.length > 0 ? (
                  <ul className="space-y-1.5 text-xs text-slate-200 max-h-32 overflow-y-auto">
                    {selectedRecord.counselorNotes.map((n, i) => (
                      <li key={i} className="bg-[#0c1324] px-3 py-2 rounded-xl border border-[#1b2948]">
                        {n}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400">Henüz rehberlik notu eklenmemiş.</p>
                )}

                <form onSubmit={handleAddNote} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Görüşme notu ekle (Örn: Veli ile görüşüldü, sınıf içi etkinlik planlandı)..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#0b101e] border border-[#1e2c4c] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#38bdf8]"
                  />
                  <button
                    type="submit"
                    disabled={!newNote.trim()}
                    className="px-3.5 py-2 rounded-xl game-btn-mint text-xs font-black flex items-center gap-1 cursor-pointer disabled:opacity-40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ekle</span>
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl bg-[#151f38] border-2 border-[#202f54] p-8 text-center text-slate-400">
              Detayları incelemek için sol listeden bir öğrenci seçin.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
