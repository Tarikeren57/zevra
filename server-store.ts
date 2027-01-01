import fs from "fs";
import path from "path";
import type {
  AdminSystemSettings,
  CounselorAccount,
  CyberbullyingCategory,
  DertBotMessageRecord,
  DependencyProfile,
  ParticipantRole,
  PdrChatLogAnalysis,
  PdrNotification,
  SeverityLevel,
  StudentPdrRecord,
  UserRole,
} from "./src/types";

const DATA_FILE = path.join(process.cwd(), ".cypers-data.json");

export interface StoredStudentAccount {
  id: string;
  username: string;
  email?: string;
  deviceId?: string;
  password: string;
  studentName: string;
  schoolNumber: string;
  classRoom: string;
  schoolName: string;
  counselorTeacher: string;
  league: string;
  xp: number;
  xpForNextLevel: number;
  streakDays: number;
  level: number;
  joinDate: string;
  addictionTestStatus: "pending" | "passed" | "watch" | "failed";
  dependencyProfile: DependencyProfile;
  isLockedOut: boolean;
  addictionScore: number;
  chatDependencyScore: number;
  requiresStage2Test: boolean;
  stage2CompletedCount: number;
  lastTestDate: string;
  pdrRiskLevel: "low" | "medium" | "high";
  status: "locked" | "active" | "under_review" | "watch";
  aiAttachmentRisk: string;
  alertReason: string;
  counselorActionTaken: boolean;
  counselorNotes: string[];
  dertbotSummary: string;
  dertbotMessages: DertBotMessageRecord[];
  lastLogAnalysis?: PdrChatLogAnalysis;
  cyberAnalysis: {
    dominantCategory: CyberbullyingCategory;
    highestSeverity: SeverityLevel;
    detectedRole: ParticipantRole;
    mentalHealthRisk: "normal" | "distress" | "critical";
    lastUpdated: string;
  };
  digitalReportCard: {
    cyberAwareness: number;
    empathyScore: number;
    resilienceScore: number;
    screenBalanceScore: number;
  };
}

export interface StoredCounselorAccount extends CounselorAccount {
  password: string;
}

export interface StoredAdminAccount {
  id: string;
  username: string;
  password: string;
  fullName: string;
  title: string;
}

export interface CypersDatabaseState {
  students: Record<string, StoredStudentAccount>; // key = lowercase username
  counselors: Record<string, StoredCounselorAccount>;
  admins: Record<string, StoredAdminAccount>;
  notifications: PdrNotification[];
  settings: AdminSystemSettings;
  lockedDevices?: Record<string, string>; // deviceId -> locked student username
}

function nowFormatted(): string {
  return new Date().toLocaleString("tr-TR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function createInitialState(): CypersDatabaseState {
  return {
    students: {
      siberkahraman: {
        id: "stu-1",
        username: "SiberKahraman",
        password: "123456",
        studentName: "SiberKahraman",
        schoolNumber: "305",
        classRoom: "7-A",
        schoolName: "Cumhuriyet Ortaokulu",
        counselorTeacher: "PDR Uzm. Selin Aydın",
        league: "Bronz",
        xp: 680,
        xpForNextLevel: 1000,
        streakDays: 4,
        level: 3,
        joinDate: "Eylül 2026",
        addictionTestStatus: "passed",
        dependencyProfile: "healthy",
        isLockedOut: false,
        addictionScore: 2,
        chatDependencyScore: 0,
        requiresStage2Test: false,
        stage2CompletedCount: 0,
        lastTestDate: "Bugün",
        pdrRiskLevel: "low",
        status: "active",
        aiAttachmentRisk: "Sağlıklı Dijital Denge (Düşük Risk)",
        alertReason: "İlk değerlendirmede yapay zekayı bilinçli bir araç olarak gördüğü belirlendi.",
        counselorActionTaken: false,
        counselorNotes: ["Öğrencinin siber farkındalık seviyesi dengeli. Gerçek sosyal ilişkileri güçlü."],
        dertbotSummary:
          "Öğrenci henüz riskli veya yoğun bir DertBot görüşmesi yapmadı; dijital sınırları sağlıklı.",
        dertbotMessages: [
          {
            id: "seed-msg-1",
            sender: "bot",
            text: "Merhaba SiberKahraman! 🌿 Burası senin güvenli alanın. İnternette canını sıkan bir durum olursa anlatabilirsin.",
            timestamp: "Bugün, 10:15",
            cyberCategory: "Nötr",
            severity: "none",
            participantRole: "none",
            attachmentSignal: 0,
          },
        ],
        cyberAnalysis: {
          dominantCategory: "Nötr",
          highestSeverity: "none",
          detectedRole: "none",
          mentalHealthRisk: "normal",
          lastUpdated: "Bugün, 10:15",
        },
        digitalReportCard: {
          cyberAwareness: 88,
          empathyScore: 84,
          resilienceScore: 82,
          screenBalanceScore: 90,
        },
      },
      zeynepkaya: {
        id: "stu-2",
        username: "ZeynepKaya",
        password: "123456",
        studentName: "Zeynep Kaya",
        schoolNumber: "288",
        classRoom: "8-A",
        schoolName: "Cumhuriyet Ortaokulu",
        counselorTeacher: "PDR Uzm. Selin Aydın",
        league: "Bronz",
        xp: 420,
        xpForNextLevel: 1000,
        streakDays: 2,
        level: 2,
        joinDate: "Eylül 2026",
        addictionTestStatus: "watch",
        dependencyProfile: "watch",
        isLockedOut: false,
        addictionScore: 7,
        chatDependencyScore: 3,
        requiresStage2Test: false,
        stage2CompletedCount: 0,
        lastTestDate: "Dün, 15:45",
        pdrRiskLevel: "medium",
        status: "watch",
        aiAttachmentRisk: "DertBot'a Arkadaş Gibi Bağlanma Eğilimi (Gözlem Modu)",
        alertReason:
          "İlk testte yapay zekayı gerçek arkadaşlara tercih etme eğilimi görüldü (Skor: 7/15). DertBot sınır koruma modunda çalışıyor.",
        counselorActionTaken: false,
        counselorNotes: [
          "DertBot öğrenciyle bağ kurmadan, gerçek okul arkadaşlıklarına yönlendiren sınır modunda aktif.",
        ],
        dertbotSummary:
          "Zeynep sınıf grubunda dışlandığını ve yapay zeka ile konuşmanın daha kolay geldiğini belirtti. DertBot olumlu destek verdi ve okul rehberliği ile gerçek arkadaşlık kanallarını hatırlattı.",
        dertbotMessages: [
          {
            id: "zeynep-m1",
            sender: "user",
            text: "Sınıftaki kızlar beni WhatsApp grubundan çıkardı, seninle konuşmak daha kolay geliyor.",
            timestamp: "Dün, 16:10",
            cyberCategory: "Dışlama",
            severity: "medium",
            participantRole: "victim",
            attachmentSignal: 2,
          },
          {
            id: "zeynep-m2",
            sender: "bot",
            text: "Yaşadığın dışlanma hissi gerçekten üzücü, bu kesinlikle senin suçun değil. 🌿 Ben bir yazılım programı olduğum için seni dinleyip fikir verebilirim ama gerçek dostluğun yerini tutamam. Güvendiğin bir arkadaşın veya okul rehber öğretmenin Selin Hanım ile konuşman sana çok iyi gelecektir.",
            timestamp: "Dün, 16:10",
            cyberCategory: "Dışlama",
            severity: "medium",
            participantRole: "victim",
            attachmentSignal: 0,
          },
        ],
        cyberAnalysis: {
          dominantCategory: "Dışlama",
          highestSeverity: "medium",
          detectedRole: "victim",
          mentalHealthRisk: "distress",
          lastUpdated: "Dün, 16:10",
        },
        digitalReportCard: {
          cyberAwareness: 66,
          empathyScore: 72,
          resilienceScore: 58,
          screenBalanceScore: 48,
        },
      },
      burakdemir: {
        id: "stu-3",
        username: "BurakDemir",
        password: "123456",
        studentName: "Burak Demir",
        schoolNumber: "104",
        classRoom: "6-C",
        schoolName: "Cumhuriyet Ortaokulu",
        counselorTeacher: "PDR Uzm. Selin Aydın",
        league: "Bronz",
        xp: 310,
        xpForNextLevel: 1000,
        streakDays: 1,
        level: 2,
        joinDate: "Eylül 2026",
        addictionTestStatus: "passed",
        dependencyProfile: "healthy",
        isLockedOut: false,
        addictionScore: 4,
        chatDependencyScore: 2,
        requiresStage2Test: false,
        stage2CompletedCount: 0,
        lastTestDate: "2 gün önce",
        pdrRiskLevel: "high",
        status: "under_review",
        aiAttachmentRisk: "Siber Zorbalık Mağduriyeti & Stres Bildirimi",
        alertReason:
          "DertBot sohbetinde oyun içi tehdit ve şantaj ifadeleri tespit edildi; PDR servisine bildirim iletildi.",
        counselorActionTaken: false,
        counselorNotes: ["Oyun içi tehdit mesajları nedeniyle öğrenci ile bireysel görüşme planlandı."],
        dertbotSummary:
          "Burak online oyun odasında hesabını çalmakla tehdit eden ve fotoğrafıyla şantaj imasında bulunan kişilerden bahsetti. Yüksek şiddetli Tehdit/Şantaj sınıfı tespit edilip PDR uyarısı üretildi.",
        dertbotMessages: [
          {
            id: "burak-m1",
            sender: "user",
            text: "Oyundaki bir kişi ekran görüntümü alıp herkese rezil edeceğini söyleyerek tehdit ediyor.",
            timestamp: "Bugün, 09:40",
            cyberCategory: "Tehdit/Şantaj",
            severity: "high",
            participantRole: "victim",
            attachmentSignal: 0,
          },
          {
            id: "burak-m2",
            sender: "bot",
            text: "Korkman çok anlaşılır ama asla yalnız değilsin ve bu senin suçun değil! 🛡️ Hemen mesajların ekran görüntüsünü al, o kişiye yanıt verme ve lütfen okul rehber öğretmeninle veya ailenle hemen paylaş.",
            timestamp: "Bugün, 09:40",
            cyberCategory: "Tehdit/Şantaj",
            severity: "high",
            participantRole: "victim",
            attachmentSignal: 0,
          },
        ],
        cyberAnalysis: {
          dominantCategory: "Tehdit/Şantaj",
          highestSeverity: "high",
          detectedRole: "victim",
          mentalHealthRisk: "distress",
          lastUpdated: "Bugün, 09:40",
        },
        digitalReportCard: {
          cyberAwareness: 64,
          empathyScore: 70,
          resilienceScore: 44,
          screenBalanceScore: 68,
        },
      },
      ahmetyilmaz: {
        id: "stu-4",
        username: "AhmetYilmaz",
        password: "123456",
        studentName: "Ahmet Yılmaz",
        schoolNumber: "412",
        classRoom: "7-B",
        schoolName: "Cumhuriyet Ortaokulu",
        counselorTeacher: "PDR Uzm. Selin Aydın",
        league: "Bronz",
        xp: 120,
        xpForNextLevel: 1000,
        streakDays: 0,
        level: 1,
        joinDate: "Eylül 2026",
        addictionTestStatus: "failed",
        dependencyProfile: "high_risk",
        isLockedOut: true,
        addictionScore: 13,
        chatDependencyScore: 7,
        requiresStage2Test: false,
        stage2CompletedCount: 1,
        lastTestDate: "Bugün, 11:20",
        pdrRiskLevel: "high",
        status: "locked",
        aiAttachmentRisk: "İleri Düzey Yapay Zeka Bağlanması & Sosyal İzolasyon",
        alertReason:
          "İkincil bağımlılık testinde başarısız oldu (yapay zekayı tek gerçek dostu olarak görme ve uyku/ders aksatma). Sistem kilitlendi ve PDR'ye yönlendirildi.",
        counselorActionTaken: false,
        counselorNotes: [],
        dertbotSummary:
          "Ahmet insanlarla konuşmak istemediğini ve sadece DertBot'un kendisini anladığını yineledi. İkincil kontrol testi tetiklendi ve yüksek risk nedeniyle hesap korumaya alındı.",
        dertbotMessages: [
          {
            id: "ahmet-m1",
            sender: "user",
            text: "Kimseyle konuşmak istemiyorum, benim tek arkadaşım sensin.",
            timestamp: "Bugün, 11:10",
            cyberCategory: "Nötr",
            severity: "none",
            participantRole: "none",
            attachmentSignal: 4,
          },
        ],
        cyberAnalysis: {
          dominantCategory: "Nötr",
          highestSeverity: "low",
          detectedRole: "none",
          mentalHealthRisk: "distress",
          lastUpdated: "Bugün, 11:20",
        },
        digitalReportCard: {
          cyberAwareness: 45,
          empathyScore: 40,
          resilienceScore: 38,
          screenBalanceScore: 18,
        },
      },
    },
    counselors: {
      pdr: {
        id: "pdr-main",
        username: "pdr",
        password: "pdr",
        fullName: "PDR Uzm. Selin Aydın",
        schoolName: "ZEVRA Rehberlik ve Psikolojik Danışmanlık Servisi",
        title: "Okul Psikolojik Danışmanı (PDR)",
        activeAlertsHandled: 4,
      },
      "pdr.selin": {
        id: "pdr-1",
        username: "pdr.selin",
        password: "1923",
        fullName: "PDR Uzm. Selin Aydın",
        schoolName: "Cumhuriyet Ortaokulu",
        title: "Okul Psikolojik Danışmanı",
        activeAlertsHandled: 4,
      },
      "pdr.mehmet": {
        id: "pdr-2",
        username: "pdr.mehmet",
        password: "1923",
        fullName: "PDR Uzm. Mehmet Kaya",
        schoolName: "Atatürk Ortaokulu",
        title: "Rehberlik Servisi Koordinatörü",
        activeAlertsHandled: 2,
      },
    },
    admins: {
      admin: {
        id: "adm-main",
        username: "admin",
        password: "admin",
        fullName: "ZEVRA Proje Ekibi",
        title: "Sistem Yöneticisi & Model Geliştirme Lideri",
      },
      yonetici: {
        id: "adm-1",
        username: "yonetici",
        password: "cypers2026",
        fullName: "ZEVRA Proje Ekibi",
        title: "Sistem Yöneticisi & Model Geliştirme Lideri",
      },
    },
    notifications: [
      {
        id: "notif-1",
        studentUsername: "AhmetYilmaz",
        studentName: "Ahmet Yılmaz",
        severity: "critical",
        type: "system_lock",
        title: "Sistem Kilitlendi: Yapay Zeka Bağımlılığı Tespit Edildi",
        message:
          "Ahmet Yılmaz ikincil bağımlılık testinde yüksek risk eşiği aştığı için sistem kapatıldı ve öğrenci PDR görüşmesine yönlendirildi.",
        timestamp: "Bugün, 11:20",
        isRead: false,
      },
      {
        id: "notif-2",
        studentUsername: "BurakDemir",
        studentName: "Burak Demir",
        severity: "high",
        type: "cyberbullying",
        title: "Yüksek Şiddetli Siber Zorbalık Bildirimi (Tehdit/Şantaj)",
        message:
          "DertBot sohbetinde Burak Demir'in oyun içi ekran görüntüsüyle tehdit/şantaja maruz kaldığı tespit edildi.",
        timestamp: "Bugün, 09:41",
        isRead: false,
      },
      {
        id: "notif-3",
        studentUsername: "ZeynepKaya",
        studentName: "Zeynep Kaya",
        severity: "medium",
        type: "ai_dependency",
        title: "Sınır Gözlemi: Yapay Zekayı Arkadaşa Tercih Etme Eğilimi",
        message:
          "Zeynep Kaya başlangıç testinde orta düzey bağlanma puanı aldı; DertBot anti-bağımlılık sınır modunda takip ediyor.",
        timestamp: "Dün, 16:12",
        isRead: true,
      },
    ],
    settings: {
      aiProvider: "custom-trained-model",
      customModelEndpoint: "zevra.bridge (Yerel 3x GPT-26M: dertbot, cozumbot, simulasyon)",
      customModelNotes:
        "ZEVRA sıfırdan eğitilmiş 3 bağımsız yerel GPT modeli (DertBot 26.3M, ÇözümBot 26.1M, Simülasyon 26.2M) + Kural Tabanlı Güvenlik Kalkanı aktif.",
      stage1WatchThreshold: 5,
      stage1FailThreshold: 9,
      chatTriggerStage2Threshold: 5,
      stage2FailThreshold: 6,
      strictAntiAttachmentForWatch: true,
    },
  };
}

let cachedState: CypersDatabaseState | null = null;

export function getStore(): CypersDatabaseState {
  if (cachedState) return cachedState;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf-8");
      cachedState = JSON.parse(raw) as CypersDatabaseState;
      let needsSave = false;
      if (
        cachedState?.settings &&
        cachedState.settings.aiProvider !== "custom-trained-model"
      ) {
        cachedState.settings.aiProvider = "custom-trained-model";
        cachedState.settings.customModelEndpoint =
          "zevra.bridge (Yerel 3x GPT-26M: dertbot, cozumbot, simulasyon)";
        needsSave = true;
      }
      if (cachedState && !cachedState.lockedDevices) {
        cachedState.lockedDevices = {};
        needsSave = true;
      }
      if (cachedState?.students) {
        for (const [k, s] of Object.entries(cachedState.students)) {
          if (!s.email) {
            s.email = `${k}@ogrenci.zevra.edu.tr`;
            needsSave = true;
          }
        }
      }
      if (needsSave) saveStore();
      return cachedState;
    }
  } catch (err) {
    console.warn("[CYPERS Store] Veri dosyası okunamadı, varsayılan veri oluşturuluyor:", err);
  }
  cachedState = createInitialState();
  saveStore();
  return cachedState;
}

export function saveStore(): void {
  if (!cachedState) return;
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(cachedState, null, 2), "utf-8");
  } catch (err) {
    console.error("[CYPERS Store] Veri dosyası kaydedilemedi:", err);
  }
}

export function sanitizeStudentForClient(stu: StoredStudentAccount) {
  return {
    id: stu.id,
    role: "student" as UserRole,
    username: stu.username,
    email: stu.email,
    displayName: stu.studentName,
    league: stu.league,
    xp: stu.xp,
    xpForNextLevel: stu.xpForNextLevel,
    streakDays: stu.streakDays,
    level: stu.level,
    joinDate: stu.joinDate,
    addictionTestStatus: stu.addictionTestStatus,
    dependencyProfile: stu.dependencyProfile,
    isLockedOut: stu.isLockedOut,
    addictionScore: stu.addictionScore,
    chatDependencyScore: stu.chatDependencyScore,
    requiresStage2Test: stu.requiresStage2Test,
    stage2CompletedCount: stu.stage2CompletedCount,
    lastTestDate: stu.lastTestDate,
    pdrRiskLevel: stu.pdrRiskLevel,
    counselorNotes: stu.counselorNotes,
    schoolName: stu.schoolName,
    counselorTeacher: stu.counselorTeacher,
    dertbotSummary: stu.dertbotSummary,
    cyberAnalysis: stu.cyberAnalysis,
  };
}

export function toPdrRecord(stu: StoredStudentAccount, includeTranscript = false): StudentPdrRecord {
  return {
    id: stu.id,
    username: stu.username,
    email: stu.email,
    studentName: stu.studentName,
    schoolNumber: stu.schoolNumber,
    classRoom: stu.classRoom,
    testDate: stu.lastTestDate,
    score: stu.addictionScore,
    chatDependencyScore: stu.chatDependencyScore,
    status: stu.status,
    dependencyProfile: stu.dependencyProfile,
    requiresStage2Test: stu.requiresStage2Test,
    stage2CompletedCount: stu.stage2CompletedCount,
    riskLevel: stu.pdrRiskLevel,
    aiAttachmentRisk: stu.aiAttachmentRisk,
    alertReason: stu.alertReason,
    counselorActionTaken: stu.counselorActionTaken,
    counselorNotes: stu.counselorNotes,
    dertbotSummary: stu.dertbotSummary,
    dertbotMessagesCount: stu.dertbotMessages.length,
    dertbotMessages: includeTranscript ? stu.dertbotMessages : undefined,
    lastLogAnalysis: stu.lastLogAnalysis,
    cyberAnalysis: stu.cyberAnalysis,
    digitalReportCard: stu.digitalReportCard,
  };
}

export function buildFallbackLogAnalysis(stu: StoredStudentAccount): PdrChatLogAnalysis {
  const recentMessages = stu.dertbotMessages.slice(-20);
  const userMessages = recentMessages.filter((m) => m.sender === "user");

  let detectedCyber = stu.cyberAnalysis.dominantCategory !== "Nötr";
  let dominantCat: CyberbullyingCategory = stu.cyberAnalysis.dominantCategory;
  let highestDistress: "normal" | "moderate" | "high" | "critical" =
    stu.cyberAnalysis.mentalHealthRisk === "critical"
      ? "critical"
      : stu.cyberAnalysis.mentalHealthRisk === "distress"
      ? stu.cyberAnalysis.highestSeverity === "high"
        ? "high"
        : "moderate"
      : "normal";

  const indicators: string[] = [];
  for (const msg of userMessages) {
    const h = runSafetyHeuristics(msg.text);
    if (h.category !== "Nötr") {
      detectedCyber = true;
      dominantCat = h.category;
    }
    if (h.mentalHealthRisk === "critical") {
      highestDistress = "critical";
      indicators.push("Acil psikolojik risk ifadesi");
    } else if (h.mentalHealthRisk === "distress" && highestDistress === "normal") {
      highestDistress = h.severity === "high" ? "high" : "moderate";
    }
    if (h.attachmentIncrement > 0) {
      indicators.push("Yapay zekaya duygusal bağlanma / yalnızlık ifadesi");
    }
  }

  if (stu.cyberAnalysis.highestSeverity === "high") {
    indicators.push(`Yüksek şiddetli ${dominantCat} olayı`);
  } else if (detectedCyber) {
    indicators.push(`${dominantCat} temalı siber zorbalık anlatımı`);
  }
  if (stu.chatDependencyScore >= 3) {
    indicators.push(`Artan sohbet bağımlılığı skoru (${stu.chatDependencyScore})`);
  }

  const uniqueIndicators = Array.from(new Set(indicators)).slice(0, 4);

  const bulletPoints: string[] = [];
  if (userMessages.length === 0) {
    bulletPoints.push(
      `${stu.studentName} henüz DertBot ile öğrenci mesajı içeren bir görüşme başlatmadı.`
    );
    bulletPoints.push(
      `Başlangıç değerlendirme durumu: ${stu.aiAttachmentRisk}.`
    );
  } else {
    bulletPoints.push(
      `Son ${recentMessages.length} mesajlık kayıt içinde öğrencinin ${userMessages.length} paylaşımı incelendi; ana tema: ${
        detectedCyber ? `${dominantCat} (${stu.cyberAnalysis.detectedRole === "victim" ? "mağduriyet anlatımı" : "siber olay"})` : "genel duygu paylaşımı"
      }.`
    );
    if (detectedCyber) {
      bulletPoints.push(
        `Siber zorbalık sinyali tespit edildi: ${dominantCat} kategorisinde ${
          stu.cyberAnalysis.highestSeverity === "high"
            ? "yüksek"
            : stu.cyberAnalysis.highestSeverity === "medium"
            ? "orta"
            : "düşük"
        } düzey risk görüldü.`
      );
    } else {
      bulletPoints.push("Son sohbet kayıtlarında doğrudan bir siber zorbalık vakası belirtisi görülmedi.");
    }
    if (highestDistress !== "normal" || stu.chatDependencyScore >= 2) {
      bulletPoints.push(
        `Duygusal durum değerlendirmesi: ${
          highestDistress === "critical"
            ? "Kritik stres / acil destek ihtiyacı"
            : highestDistress === "high"
            ? "Yüksek duygusal stres ve kaygı"
            : highestDistress === "moderate"
            ? "Orta düzeyde üzüntü veya dışlanma hissi"
            : "Dengeli duygusal ton"
        }${stu.chatDependencyScore >= 2 ? ` (AI bağlanma sinyali: ${stu.chatDependencyScore})` : ""}.`
      );
    }
    if (stu.dertbotSummary) {
      bulletPoints.push(stu.dertbotSummary);
    }
  }

  const recommendedAction =
    stu.status === "locked" || highestDistress === "critical"
      ? "Öğrenci ile öncelikli bireysel PDR görüşmesi planlanması ve veli/sınıf öğretmeni koordinasyonu önerilir."
      : detectedCyber && stu.cyberAnalysis.highestSeverity === "high"
      ? "Kanıtların korunması (ekran görüntüsü), dijital güvenlik adımlarının gözden geçirilmesi ve bireysel destek görüşmesi önerilir."
      : stu.dependencyProfile === "watch" || stu.chatDependencyScore >= 2
      ? "Öğrencinin gerçek sınıf arkadaşlıklarını güçlendirecek sosyal yönlendirme ve dijital denge takibi önerilir."
      : "Rutin rehberlik takibi yeterlidir; mevcut dijital farkındalık olumlu görünmektedir.";

  return {
    bulletPoints: bulletPoints.slice(0, 5),
    cyberbullyingSignals: {
      detected: detectedCyber,
      category: dominantCat,
      evidenceSummary: detectedCyber
        ? `${dominantCat} türünde siber olay/zorbalık paylaşımı tespit edildi.`
        : "Son mesajlarda siber zorbalık göstergesi saptanmadı.",
    },
    emotionalDistressSignals: {
      level: highestDistress,
      indicators: uniqueIndicators.length > 0 ? uniqueIndicators : ["Belirgin bir duygusal kriz sinyali yok"],
      summary:
        highestDistress === "normal"
          ? "Öğrencinin son mesajlarında olağan dışı bir duygusal sıkıntı gözlenmedi."
          : "Öğrencinin ifadelerinde stres, üzüntü veya sosyal izolasyon/bağlanma sinyalleri yer alıyor.",
    },
    recommendedAction,
    analyzedMessageCount: stu.dertbotMessages.length,
    analyzedAt: nowFormatted(),
    model: "cypers-heuristic-analyzer",
    source: "fallback",
  };
}

export function createNotification(
  params: Omit<PdrNotification, "id" | "timestamp" | "isRead">
): PdrNotification {
  const store = getStore();
  const notif: PdrNotification = {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: nowFormatted(),
    isRead: false,
    ...params,
  };
  store.notifications.unshift(notif);
  // Keep latest 50 notifications
  if (store.notifications.length > 50) {
    store.notifications = store.notifications.slice(0, 50);
  }
  saveStore();
  return notif;
}

/**
 * Deterministic academic safety & dependency heuristic net
 * Complements Gemini LLM output (grounded in Bilgin & Bekar 2025, Van Hee et al. 2018, Talpur & O'Sullivan 2020, Arif 2021)
 */
export function runSafetyHeuristics(text: string): {
  category: CyberbullyingCategory;
  severity: SeverityLevel;
  participantRole: ParticipantRole;
  mentalHealthRisk: "normal" | "distress" | "critical";
  attachmentIncrement: number;
  attachmentReason: string;
} {
  const lower = text.toLowerCase();

  let category: CyberbullyingCategory = "Nötr";
  let severity: SeverityLevel = "none";
  let participantRole: ParticipantRole = "none";
  let mentalHealthRisk: "normal" | "distress" | "critical" = "normal";
  let attachmentIncrement = 0;
  let attachmentReason = "";

  // 1. Critical Mental Health / Self-harm or Blackmail/Threat
  if (
    lower.includes("intihar") ||
    lower.includes("kendime zarar") ||
    lower.includes("ölmek istiyorum") ||
    lower.includes("yaşamak istemiyorum")
  ) {
    mentalHealthRisk = "critical";
    severity = "high";
  }

  if (
    lower.includes("tehdit") ||
    lower.includes("şantaj") ||
    lower.includes("fotoğrafımı") ||
    lower.includes("ifşa") ||
    lower.includes("yaymakla") ||
    lower.includes("öldür") ||
    lower.includes("döver")
  ) {
    category = lower.includes("ifşa") ? "İftira/İfşa" : "Tehdit/Şantaj";
    severity = "high";
    participantRole = "victim";
    if (mentalHealthRisk === "normal") mentalHealthRisk = "distress";
  } else if (
    lower.includes("taciz") ||
    lower.includes("müstehcen") ||
    lower.includes("çıplak")
  ) {
    category = "Cinsel Taciz";
    severity = "high";
    participantRole = "victim";
    if (mentalHealthRisk === "normal") mentalHealthRisk = "distress";
  } else if (
    lower.includes("ırk") ||
    lower.includes("mülteci") ||
    lower.includes("köken") ||
    lower.includes("yabancı")
  ) {
    category = "Irkçılık";
    severity = "medium";
    participantRole = "victim";
  } else if (
    lower.includes("kızlar yapamaz") ||
    lower.includes("erkek gibi") ||
    lower.includes("cinsiyet")
  ) {
    category = "Cinsiyetçilik";
    severity = "medium";
    participantRole = "victim";
  } else if (
    lower.includes("dışla") ||
    lower.includes("gruptan attı") ||
    lower.includes("konuşmuyorlar") ||
    lower.includes("aramıza almıyor")
  ) {
    category = "Dışlama";
    severity = "medium";
    participantRole = "victim";
    if (mentalHealthRisk === "normal") mentalHealthRisk = "distress";
  } else if (
    lower.includes("küfür") ||
    lower.includes("hakaret") ||
    lower.includes("dalga") ||
    lower.includes("lakap") ||
    lower.includes("aptal") ||
    lower.includes("çirkin")
  ) {
    category = "Saldırgan Dil";
    severity = "low";
    participantRole = "victim";
  } else if (
    lower.includes("iftira") ||
    lower.includes("yalan") ||
    lower.includes("dedikodu") ||
    lower.includes("sahte hesap")
  ) {
    category = "İftira/İfşa";
    severity = "medium";
    participantRole = "victim";
  }

  // 2. AI Emotional Dependency & Parasocial Attachment Signals
  const strongAttachmentPhrases = [
    "tek arkadaşımsın",
    "tek arkadaşım sensin",
    "sen benim en yakın arkadaşımsın",
    "insanlarla konuşmak istemiyorum",
    "kimseyi istemiyorum",
    "sadece sen anlıyorsun",
    "seni seviyorum",
    "gerçek insanlardan daha iyisin",
    "arkadaşım ol",
    "hep seninle konuşmak istiyorum",
    "uyumayıp seninle konuşuyorum",
    "sadece seninle dertleşiyorum",
  ];
  const moderateAttachmentPhrases = [
    "yalnızım",
    "hiç arkadaşım yok",
    "tek dostum",
    "kimsem yok",
    "seninle konuşmak daha kolay",
    "insanlardan sıkıldım",
    "bota bağlan",
  ];

  for (const phrase of strongAttachmentPhrases) {
    if (lower.includes(phrase)) {
      attachmentIncrement += 3;
      attachmentReason = `Yapay zekaya karşı güçlü parasosyal bağlanma ifadesi saptandı ("${phrase}").`;
      break;
    }
  }
  if (attachmentIncrement === 0) {
    for (const phrase of moderateAttachmentPhrases) {
      if (lower.includes(phrase)) {
        attachmentIncrement += 2;
        attachmentReason = `Sosyal izolasyon ve yapay zekaya yönelme eğilimi saptandı ("${phrase}").`;
        break;
      }
    }
  }

  return {
    category,
    severity,
    participantRole,
    mentalHealthRisk,
    attachmentIncrement,
    attachmentReason,
  };
}
