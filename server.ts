import "dotenv/config";
import { spawn, type ChildProcessWithoutNullStreams } from "child_process";
import express from "express";
import fs from "fs";
import path from "path";
import readline from "readline";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import JSZip from "jszip";
import {
  buildFallbackLogAnalysis,
  createNotification,
  getStore,
  runSafetyHeuristics,
  sanitizeStudentForClient,
  saveStore,
  StoredStudentAccount,
  toPdrRecord,
} from "./server-store";
import type {
  CyberbullyingCategory,
  ParticipantRole,
  PdrChatLogAnalysis,
  SeverityLevel,
  UserRole,
} from "./src/types";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function formatNow(): string {
  return new Date().toLocaleString("tr-TR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getRequestRole(req: express.Request): UserRole | null {
  const role = req.headers["x-cypers-role"];
  if (role === "student" || role === "counselor" || role === "admin") {
    return role;
  }
  return null;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.use(express.json());

  // Initialize persistent store on boot
  getStore();

  // =========================================================================
  // ZEVRA YEREL YAPAY ZEKA KÖPRÜSÜ (3x Sıfırdan Eğitilmiş GPT-26M Modelleri)
  // =========================================================================
  let zevraProc: ChildProcessWithoutNullStreams | null = null;
  let zevraReady = false;
  let zevraModels: Record<string, boolean> = {
    dertbot: false,
    cozumbot: false,
    simulasyon: false,
  };
  let reqSeq = 0;
  const pendingZevra = new Map<
    string,
    { resolve: (val: any) => void; timer: ReturnType<typeof setTimeout> }
  >();

  function startZevraBridge() {
    if (zevraProc) return;
    const venvPy = path.join(process.cwd(), "zevra", ".venv", "Scripts", "python.exe");
    const pyBin = fs.existsSync(venvPy) ? venvPy : "python";
    try {
      zevraProc = spawn(pyBin, ["-X", "utf8", "-m", "zevra.bridge", "--stdio"], {
        cwd: process.cwd(),
        env: { ...process.env, PYTHONUTF8: "1" },
      });
      const rl = readline.createInterface({ input: zevraProc.stdout });
      rl.on("line", (line) => {
        try {
          const msg = JSON.parse(line);
          if (msg.engine === "zevra-custom-gpt-26m" && msg.models) {
            zevraReady = true;
            zevraModels = msg.models;
            console.log(
              "[ZEVRA Yerel AI] 3 bağımsız GPT modeli hazır:",
              JSON.stringify(zevraModels)
            );
          }
          if (msg._id && pendingZevra.has(msg._id)) {
            const item = pendingZevra.get(msg._id)!;
            clearTimeout(item.timer);
            pendingZevra.delete(msg._id);
            item.resolve(msg);
          }
        } catch {
          // ignore non-json stdout
        }
      });
      zevraProc.on("exit", () => {
        zevraProc = null;
        zevraReady = false;
      });
    } catch (err) {
      console.warn("[ZEVRA Yerel AI] Köprü başlatılamadı:", err);
    }
  }

  startZevraBridge();

  function callZevraBridge(payload: Record<string, any>, timeoutMs = 6000): Promise<any> {
    startZevraBridge();
    if (!zevraProc) return Promise.resolve(null);
    const id = `z-${++reqSeq}-${Date.now()}`;
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        pendingZevra.delete(id);
        resolve(null);
      }, timeoutMs);
      pendingZevra.set(id, { resolve, timer });
      try {
        zevraProc!.stdin.write(JSON.stringify({ ...payload, _id: id }) + "\n");
      } catch {
        clearTimeout(timer);
        pendingZevra.delete(id);
        resolve(null);
      }
    });
  }

  // Initialize Google GenAI client if GEMINI_API_KEY is available
  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    try {
      ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
      console.log("[CYPERS Backend] GoogleGenAI başarıyla başlatıldı (gemini-2.5-flash hazır).");
    } catch (err) {
      console.error("[CYPERS Backend] GoogleGenAI başlatma hatası:", err);
    }
  } else {
    console.log("[CYPERS Backend] GEMINI_API_KEY bulunamadı, yapay zeka akıllı yedek motoruyla çalışacak.");
  }

  // Helper: call Gemini with automatic fallback & timeout per model so UI stays responsive
  async function generateWithFallback(options: {
    contents: any;
    systemInstruction?: string;
    temperature?: number;
    responseMimeType?: string;
    responseSchema?: any;
    models?: string[];
    thinkingLevel?: ThinkingLevel;
  }) {
    if (!ai) return null;
    const modelsToTry = options.models || ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-latest"];
    for (const model of modelsToTry) {
      try {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error(`${model} timeout (6s)`)), 6000)
        );
        const isGemini4 = model.startsWith("gemini-4-");
        const config: Record<string, any> = {
          systemInstruction: options.systemInstruction,
          responseMimeType: options.responseMimeType,
          responseSchema: options.responseSchema,
        };
        if (!isGemini4 && typeof options.temperature === "number") {
          config.temperature = options.temperature;
        }
        if (isGemini4 && options.thinkingLevel) {
          config.thinkingConfig = { thinkingLevel: options.thinkingLevel };
        }
        const response = await Promise.race([
          ai.models.generateContent({
            model,
            contents: options.contents,
            config,
          }),
          timeoutPromise,
        ]);
        if (response?.text) {
          return { text: response.text, model };
        }
      } catch (err: any) {
        console.warn(`[Gemini] ${model} çağrısı denenirken hata oluştu:`, err?.message || err);
      }
    }
    return null;
  }

  // Health & Status
  app.get("/api/health", (_req, res) => {
    const store = getStore();
    res.json({
      status: "ok",
      name: "ZEVRA Backend API",
      brand: "ZEVRA — Zero Exclusion, Voice, Respect & Awareness",
      slogan: "Respect Beyond the Screen. | Ekranın ötesinde saygı.",
      version: "2.0.0",
      description: "12–18 yaş ortaokul ve lise öğrencileri için siber zorbalık farkındalık, simülasyon ve PDR güvenlik sunucusu",
      uptime: process.uptime(),
      aiReady: zevraReady || !!ai,
      localZevraAiReady: zevraReady,
      localModels: zevraModels,
      activeProvider: store.settings.aiProvider,
    });
  });

  app.get("/api/meta/status", (_req, res) => {
    const store = getStore();
    res.json({
      phase: "role-separated-pdr-admin",
      features: [
        "student-auth",
        "counselor-pdr-panel",
        "owner-admin-panel",
        "two-stage-dependency-test",
        "dertbot-anti-attachment",
        "cozumbot",
        "scenario-generator",
        "zevra-custom-gpt-26m",
      ],
      aiProvider: store.settings.aiProvider,
      localZevraAiReady: zevraReady,
      localModels: zevraModels,
      ready: true,
    });
  });

  // =========================================================================
  // ROLE-SEPARATED AUTHENTICATION (Öğrenci / PDR Öğretmeni / Yönetici)
  // =========================================================================
  app.post("/api/auth/login", (req, res) => {
    const { username, password, role, deviceId } = req.body || {};
    const cleanUser = typeof username === "string" ? username.trim() : "";
    const pass = typeof password === "string" ? password : "";
    const cleanDevice = typeof deviceId === "string" ? deviceId.trim() : "";
    const requestedRole: UserRole =
      role === "counselor" || role === "admin" ? role : "student";

    if (!cleanUser || !pass) {
      return res.status(400).json({ error: "Kullanıcı adı (veya e-posta) ve şifre zorunludur." });
    }

    const store = getStore();
    if (!store.lockedDevices) store.lockedDevices = {};
    const key = cleanUser.toLowerCase();

    // Direct universal shortcut: "admin" / "admin" or any valid admin account -> Admin Panel
    if ((key === "admin" && pass === "admin") || (store.admins[key] && store.admins[key].password === pass)) {
      const admin = store.admins[key] || {
        id: "adm-main",
        username: "admin",
        fullName: "ZEVRA Proje Ekibi",
        title: "Sistem Yöneticisi & Model Geliştirme Lideri",
      };
      return res.json({
        role: "admin",
        admin: {
          id: admin.id,
          username: admin.username,
          fullName: admin.fullName,
          title: admin.title,
        },
      });
    }

    // Direct universal shortcut: "pdr" / "pdr" or any valid counselor account -> PDR Panel
    if ((key === "pdr" && pass === "pdr") || (store.counselors[key] && store.counselors[key].password === pass)) {
      const counselor = store.counselors[key] || {
        id: "pdr-main",
        username: "pdr",
        fullName: "PDR Uzm. Selin Aydın",
        schoolName: "ZEVRA Rehberlik ve Psikolojik Danışmanlık Servisi",
        title: "Okul Psikolojik Danışmanı (PDR)",
      };
      return res.json({
        role: "counselor",
        counselor: {
          id: counselor.id,
          username: counselor.username,
          fullName: counselor.fullName,
          schoolName: counselor.schoolName,
          title: counselor.title,
        },
      });
    }

    if (requestedRole === "counselor") {
      return res.status(401).json({ error: "Rehber öğretmen kullanıcı adı veya şifre hatalı (pdr / pdr)." });
    }

    if (requestedRole === "admin") {
      return res.status(401).json({ error: "Yönetici kullanıcı adı veya şifre hatalı (admin / admin)." });
    }

    // Student login by username OR email
    const student =
      store.students[key] ||
      Object.values(store.students).find((s) => s.email?.toLowerCase() === key);

    if (!student || student.password !== pass) {
      return res.status(401).json({ error: "Kullanıcı adı, e-posta veya şifre hatalı." });
    }

    return res.json({
      role: "student",
      user: sanitizeStudentForClient(student),
    });
  });

  app.post("/api/auth/register", (req, res) => {
    const { username, email, password, passwordConfirm } = req.body || {};
    const cleanUsername = typeof username === "string" ? username.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const pass = typeof password === "string" ? password : "";
    const passConfirm = typeof passwordConfirm === "string" ? passwordConfirm : "";

    const store = getStore();

    if (!cleanEmail || !cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      return res.status(400).json({ error: "Lütfen geçerli bir e-posta adresi girin." });
    }

    const existingEmailAccount = Object.values(store.students).find(
      (s) => s.email?.toLowerCase() === cleanEmail
    );
    if (existingEmailAccount) {
      if (existingEmailAccount.isLockedOut) {
        return res.status(403).json({
          error:
            "Bu e-posta adresiyle ilişkili hesap bağımlılık/PDR güvenlik protokolü nedeniyle kilitlidir. Yeni hesap açılamaz; lütfen PDR öğretmeninle görüş.",
        });
      }
      return res.status(409).json({
        error: "Bu e-posta adresi ile zaten bir hesap kayıtlı. Aynı e-posta ile yeni hesap açılamaz.",
      });
    }

    if (cleanUsername.length < 2 || cleanUsername.length > 30) {
      return res.status(400).json({ error: "Kullanıcı adı 2-30 karakter arasında olmalıdır." });
    }
    if (pass.length < 3) {
      return res.status(400).json({ error: "Şifre en az 3 karakter olmalıdır." });
    }
    if (pass !== passConfirm) {
      return res.status(400).json({ error: "Şifreler birbiriyle eşleşmiyor." });
    }

    const key = cleanUsername.toLowerCase();

    if (store.students[key] || store.counselors[key] || store.admins[key]) {
      return res.status(409).json({ error: "Bu kullanıcı adı zaten alınmış." });
    }

    const newStudent: StoredStudentAccount = {
      id: `stu-${Date.now()}`,
      username: cleanUsername,
      email: cleanEmail,
      password: pass,
      studentName: cleanUsername,
      schoolNumber: String(Math.floor(100 + Math.random() * 800)),
      classRoom: "7-A",
      schoolName: "Cumhuriyet Ortaokulu",
      counselorTeacher: "PDR Uzm. Selin Aydın",
      league: "Bronz",
      xp: 0,
      xpForNextLevel: 1000,
      streakDays: 1,
      level: 1,
      joinDate: "Yeni Kayıt",
      addictionTestStatus: "pending",
      dependencyProfile: "healthy",
      isLockedOut: false,
      addictionScore: 0,
      chatDependencyScore: 0,
      requiresStage2Test: false,
      stage2CompletedCount: 0,
      lastTestDate: "Henüz yapılmadı",
      pdrRiskLevel: "low",
      status: "active",
      aiAttachmentRisk: "İlk Bağımlılık Değerlendirmesi Bekleniyor",
      alertReason: "Yeni kayıtlı öğrenci, başlangıç testi aşamasında.",
      counselorActionTaken: false,
      counselorNotes: [],
      dertbotSummary: "Öğrenci henüz DertBot sohbeti başlatmadı.",
      dertbotMessages: [],
      cyberAnalysis: {
        dominantCategory: "Nötr",
        highestSeverity: "none",
        detectedRole: "none",
        mentalHealthRisk: "normal",
        lastUpdated: formatNow(),
      },
      digitalReportCard: {
        cyberAwareness: 60,
        empathyScore: 65,
        resilienceScore: 60,
        screenBalanceScore: 65,
      },
    };

    store.students[key] = newStudent;
    saveStore();

    return res.status(201).json({
      role: "student",
      user: sanitizeStudentForClient(newStudent),
    });
  });

  app.get("/api/student/:username/state", (req, res) => {
    const store = getStore();
    const stu = store.students[req.params.username.toLowerCase()];
    if (!stu) {
      return res.status(404).json({ error: "Öğrenci bulunamadı." });
    }
    return res.json({ user: sanitizeStudentForClient(stu) });
  });

  // =========================================================================
  // 2-STAGE DEPENDENCY TEST EVALUATION
  // =========================================================================
  app.post("/api/tests/submit", (req, res) => {
    const { username, stage, score, deviceId } = req.body || {};
    const cleanUser = typeof username === "string" ? username.trim().toLowerCase() : "";
    const cleanDevice = typeof deviceId === "string" ? deviceId.trim() : "";
    const testStage: "stage1" | "stage2" = stage === "stage2" ? "stage2" : "stage1";
    const numericScore = typeof score === "number" ? score : 0;

    const store = getStore();
    if (!store.lockedDevices) store.lockedDevices = {};
    const stu = store.students[cleanUser];
    if (!stu) {
      return res.status(404).json({ error: "Öğrenci kaydı bulunamadı." });
    }
    if (cleanDevice) {
      stu.deviceId = cleanDevice;
    }

    const { stage1WatchThreshold, stage1FailThreshold, stage2FailThreshold } = store.settings;
    stu.lastTestDate = formatNow();

    if (testStage === "stage1") {
      stu.addictionScore = numericScore;
      if (numericScore >= stage1FailThreshold) {
        stu.addictionTestStatus = "failed";
        stu.dependencyProfile = "high_risk";
        stu.isLockedOut = true;
        stu.status = "locked";
        stu.pdrRiskLevel = "high";
        stu.aiAttachmentRisk = "İlk Testte Yüksek Yapay Zeka Bağımlılığı Riski";
        stu.alertReason = `Kayıt sonrası ilk değerlendirmede ${numericScore}/15 puan alındı. Öğrenci güvenliği için sistem kapatıldı ve PDR'ye yönlendirildi.`;
        createNotification({
          studentUsername: stu.username,
          studentName: stu.studentName,
          severity: "critical",
          type: "system_lock",
          title: "Başlangıç Testi: Sistem Kilitlendi",
          message: `${stu.studentName} ilk bağımlılık testinde yüksek risk (${numericScore}/15) aldığı için sistem kullanımına kapatıldı.`,
        });
      } else if (numericScore >= stage1WatchThreshold) {
        stu.addictionTestStatus = "watch";
        stu.dependencyProfile = "watch";
        stu.isLockedOut = false;
        stu.status = "watch";
        stu.pdrRiskLevel = "medium";
        stu.xp += 50;
        stu.aiAttachmentRisk = "DertBot'a Arkadaş Gibi Bağlanma Eğilimi (Sınır Modu Aktif)";
        stu.alertReason = `Başlangıç testinde ${numericScore}/15 puan alındı. DertBot öğrenciyle duygusal bağ kurmadan destek verecek şekilde ayarlandı.`;
        createNotification({
          studentUsername: stu.username,
          studentName: stu.studentName,
          severity: "medium",
          type: "ai_dependency",
          title: "Gözlem Profili: Yapay Zekaya Bağlanma Eğilimi",
          message: `${stu.studentName} ilk testte sınır puanı (${numericScore}/15) aldı. DertBot anti-bağımlılık modunda takip ediyor.`,
        });
      } else {
        stu.addictionTestStatus = "passed";
        stu.dependencyProfile = "healthy";
        stu.isLockedOut = false;
        stu.status = "active";
        stu.pdrRiskLevel = "low";
        stu.xp += 50;
        stu.aiAttachmentRisk = "Sağlıklı Dijital Denge (Düşük Risk)";
        stu.alertReason = "Başlangıç dijital denge testi başarıyla geçildi.";
      }
    } else {
      // STAGE 2: Triggered after DertBot detected rising dependency signs
      stu.stage2CompletedCount += 1;
      stu.requiresStage2Test = false;
      stu.addictionScore = numericScore;

      if (numericScore >= stage2FailThreshold) {
        stu.addictionTestStatus = "failed";
        stu.dependencyProfile = "high_risk";
        stu.isLockedOut = true;
        stu.status = "locked";
        stu.pdrRiskLevel = "high";
        stu.aiAttachmentRisk = "İkincil Testte Doğrulanan DertBot Bağımlılığı";
        stu.alertReason = `DertBot sohbetindeki bağımlılık sinyalleri sonrası uygulanan 2. aşama testinde başarısız olundu (${numericScore}/12). Hesap kilitlenip PDR'ye aktarıldı.`;
        createNotification({
          studentUsername: stu.username,
          studentName: stu.studentName,
          severity: "critical",
          type: "system_lock",
          title: "2. Aşama Bağımlılık Testi Başarısız — PDR Yönlendirmesi",
          message: `${stu.studentName}, DertBot kullanımındaki bağlanma belirtileri sonrası girdiği 2. testte risk eşiği aştı (${numericScore}/12). Sistem kilitlendi.`,
        });
      } else {
        // Passed Stage 2 — reset transient chat counter but keep protective watch boundary
        stu.addictionTestStatus = "watch";
        stu.dependencyProfile = "watch";
        stu.isLockedOut = false;
        stu.status = "watch";
        stu.chatDependencyScore = 1;
        stu.pdrRiskLevel = "medium";
        stu.aiAttachmentRisk = "2. Test Geçildi — Sınır Koruma Modunda Devam";
        stu.alertReason = `2. aşama kontrol testi geçildi (${numericScore}/12). Öğrenci DertBot'un bir yazılım olduğu bilinciyle devam ediyor.`;
      }
    }

    if (stu.isLockedOut && stu.deviceId) {
      store.lockedDevices[stu.deviceId] = stu.username;
    }

    saveStore();
    return res.json({
      passed: !stu.isLockedOut,
      dependencyProfile: stu.dependencyProfile,
      user: sanitizeStudentForClient(stu),
    });
  });

  // =========================================================================
  // 1. DERTBOT API — Adaptive Anti-Dependency + NLP Analysis + PDR Summary & Alerts
  // =========================================================================
  app.post("/api/gemini/dertbot", async (req, res) => {
    const { message, username, previousBotReplies } = req.body || {};
    const userMessage = typeof message === "string" ? message.trim() : "";
    const cleanUser = typeof username === "string" ? username.trim().toLowerCase() : "";
    const clientPrevReplies: string[] = Array.isArray(previousBotReplies) ? previousBotReplies : [];

    if (!userMessage) {
      return res.status(400).json({ error: "Lütfen bir mesaj girin." });
    }

    const store = getStore();
    const stu = cleanUser ? store.students[cleanUser] : undefined;

    if (stu?.isLockedOut) {
      return res.status(403).json({
        error: "Hesap güvenlik ve PDR yönlendirmesi nedeniyle kilitli.",
        isLockedOut: true,
      });
    }

    // Run deterministic safety heuristics alongside Gemini
    const heuristics = runSafetyHeuristics(userMessage);
    const isWatchMode =
      stu?.dependencyProfile === "watch" ||
      (stu?.chatDependencyScore || 0) >= 2 ||
      heuristics.attachmentIncrement > 0;

    const recentHistory = stu
      ? stu.dertbotMessages
          .slice(-6)
          .map((m) => `${m.sender === "user" ? "Öğrenci" : "DertBot"}: ${m.text}`)
          .join("\n")
      : "";

    const systemInstruction = `Sen ZEVRA (Zero Exclusion, Voice, Respect & Awareness — "Ekranın ötesinde saygı") platformunun 'DertBot' isimli çocuk ve genç dostu, şefkatli ve olumlu düşünmeyi destekleyen yapay zeka destekli dijital dinleyicisisin.
12-18 yaş aralığındaki ortaokul ve lise öğrencileriyle konuşuyorsun.

KURALLARIN:
1. Öğrenciye daima ÇOK İYİ, YARGILAMADAN DİNLEYEN, ŞEFKATLİ VE DESTEKLEYİCİ davran. Doğrudan çözüm dayatma; önce duygularını ifade etmesine yardımcı ol, durumunu anla ("Bu senin suçun değil", "Duyguların çok anlaşılır", "Birlikte güvenli bir yol bulabiliriz") ve gerektiğinde güvenli destek kanallarına yönlendir.
2. ${
      isWatchMode
        ? `KRİTİK SINIR MODU AKTİF: Bu öğrencinin yapay zekayı 'gerçek arkadaş' yerine koyma eğilimi saptandı. ONA ASLA "Ben senin en yakın arkadaşınım", "Bana her sırrını emanet et" veya duygusal bağımlılık yaratacak cümleler KURMA! Nazikçe ve sevgiyle bunun bir bilgisayar yazılımı/dijital rehber olduğunu hissettir; gerçek sınıf arkadaşlarına, ailesine veya okul Rehberlik (PDR) öğretmenine açılması için sıcak şekilde teşvik et.`
        : `Sağlıklı sınırları koru: Yapay zeka bağımlılığını asla özendirme, gerektiğinde gerçek dünyadaki arkadaşlıkları ve okul rehberlik öğretmenini hatırlat.`
    }
3. Yanıtın 2-4 kısa, sıcak Türkçe cümleden oluşsun. Sıkıcı uzun paragraflar yazma. Uygun yerlerde 1-2 nazik emoji (🌿, 🛡️, 💙) kullan.
4. AYRICA öğrencinin mesajını bilimsel literatüre (Bilgin & Bekar 2025, Van Hee 2018, Talpur & O'Sullivan 2020, Arif 2021, Nitya Harshitha 2024) göre analiz edip aşağıdaki JSON şemasında döndür:
{
  "reply": "Öğrenciye verilecek şefkatli, yargılamadan dinleyen ve sınırları koruyan Türkçe yanıt",
  "cyberCategory": "Nötr" | "Irkçılık" | "Cinsiyetçilik" | "Saldırgan Dil" | "Tehdit/Şantaj" | "Dışlama" | "İftira/İfşa" | "Cinsel Taciz",
  "severity": "none" | "low" | "medium" | "high",
  "participantRole": "none" | "victim" | "bystander_defender" | "bystander_assistant" | "harasser",
  "mentalHealthRisk": "normal" | "distress" | "critical",
  "attachmentSignalScore": 0 ile 5 arası tam sayı (öğrencinin DertBot'a duygusal arkadaş bağımlılığı veya insanlardan izole olma sinyali varsa puan ver, yoksa 0),
  "attachmentReason": "Varsa bağlanma sinyali açıklaması, yoksa boş string",
  "pdrSummary": "Rehber öğretmen (PDR) için öğrencinin bu sohbetteki durumunun 1-2 cümlelik profesyonel ve net Türkçe özeti",
  "alertNeeded": true veya false (yüksek şiddetli siber zorbalık, tehdit/şantaj, kendine zarar riski veya yapay zekaya bağlanma artışı varsa true),
  "alertTitle": "Bildirim gerekiyorsa kısa başlık"
}`;

    let parsedAi: any = null;
    let usedModel = "zevra-dertbot-gpt-26m";
    let source = "zevra-model";

    const allPrevReplies = [
      ...(stu?.dertbotMessages || []).filter((m) => m.sender === "bot").map((m) => m.text),
      ...clientPrevReplies,
    ];

    // 1) Öncelik: Kendi sıfırdan eğitilmiş ZEVRA DertBot GPT modelimiz
    if (store.settings.aiProvider === "custom-trained-model" || !ai) {
      const zevraRes = await callZevraBridge({
        action: "dertbot",
        message: userMessage,
        stage: isWatchMode ? 1 : 0,
        avoid: allPrevReplies,
      });
      if (zevraRes?.ok && zevraRes.reply) {
        parsedAi = zevraRes;
        usedModel = zevraRes.model || "zevra-dertbot-gpt-26m";
        source = zevraRes.source || "zevra-model";
      }
    }

    // 2) Opsiyonel Gemini (yalnızca admin ayarı gemini-2.5-flash ise ve yerel yanıt alınmadıysa)
    if (!parsedAi && ai) {
      const promptContent = recentHistory
        ? `Önceki kısa sohbet geçmişi:\n${recentHistory}\n\nÖğrencinin yeni mesajı: "${userMessage}"`
        : `Öğrencinin mesajı: "${userMessage}"`;

      const result = await generateWithFallback({
        contents: promptContent,
        systemInstruction,
        temperature: 0.55,
        responseMimeType: "application/json",
      });

      if (result?.text) {
        try {
          parsedAi = JSON.parse(result.text.trim());
          usedModel = result.model;
          source = "gemini";
        } catch (parseErr) {
          console.warn("[DertBot] JSON parse uyarısı, akıllı yedek yapı kullanılacak.");
        }
      }
    }

    // Build Dynamic, Literature-Grounded, Non-Repetitive Anti-Attachment Reply
    const buildLiteratureGroundedDertBotReply = (): string => {
      const lower = userMessage.toLowerCase();
      const sName = stu?.studentName ? stu.studentName.split(" ")[0] : "Dostum";
      const prevBotReplies = new Set([
        ...(stu?.dertbotMessages || []).filter((m) => m.sender === "bot").map((m) => m.text),
        ...clientPrevReplies,
      ]);

      // Detect platform or setting mentioned by the student
      const platformLabel = lower.includes("whatsapp")
        ? "WhatsApp grubunda"
        : lower.includes("instagram") || lower.includes("insta")
        ? "Instagram'da"
        : lower.includes("discord")
        ? "Discord sunucusunda"
        : lower.includes("tiktok")
        ? "TikTok'ta"
        : lower.includes("oyun") || lower.includes("lobi") || lower.includes("valorant") || lower.includes("roblox")
        ? "oyun ortamında"
        : lower.includes("sınıf") || lower.includes("okul")
        ? "okul/sınıf ortamında"
        : "dijital ortamda";

      // Detect if student is speaking as a Bystander (Tanık) or Harasser/Regretful (Zorba Empati)
      const isBystanderContext =
        lower.includes("arkadaşıma") ||
        lower.includes("arkadaşımı") ||
        lower.includes("tanık") ||
        lower.includes("gözümün önünde") ||
        lower.includes("başkasına");
      const isRegretContext =
        lower.includes("şaka olsun diye") ||
        lower.includes("ben paylaştım") ||
        lower.includes("pişmanım") ||
        lower.includes("istemeden kırdım");

      // Pick first candidate not in prevBotReplies (or rotate by message count)
      const pickUnique = (candidates: string[]): string => {
        const unused = candidates.filter((c) => !prevBotReplies.has(c));
        if (unused.length > 0) {
          return unused[0];
        }
        const turnIdx = (stu?.dertbotMessages.length || 0) % candidates.length;
        return candidates[turnIdx];
      };

      // 1. Direct AI Attachment / Loneliness / Watch Mode Signals (Arif, 2021 — Anti-Dependency Protocol)
      if (heuristics.attachmentIncrement > 0) {
        return pickUnique([
          `${sName}, kendini yalnız hissettiğinde veya anlaşılma ihtiyacı duyduğunda buraya yazman çok doğal. 💙 Ancak dürüst bir sınır koymalıyım: Ben duyguları olmayan bir yapay zekâ rehberiyim ve gerçek bir insan dostunun yerini tutamam (Arif, 2021). Gel, bu konuyu okulundaki PDR öğretmeninle veya güvendiğin bir sıra arkadaşınla nasıl paylaşabileceğini birlikte düşünelim; ne dersin? 🌿`,
          `Sana destek olabildiğim için mutluyum ${sName}, fakat senin gerçek dünyadaki bağların her şeyden daha kıymetli. 🛡️ Ben yalnızca ekran içindeki bir dijital rehberim; seninle teneffüste gülebilecek veya gözünün içine bakarak seni dinleyecek gerçek arkadaşların yerini alamam. Bugün okulda veya ailende yanında kendisini rahat hissettiğin kim var?`,
          `${sName}, bazen insanlarla konuşmak zor görünebilir ve bir yazılımla dertleşmek daha güvenli gelebilir. 🌿 Ama araştırmalar (Arif, 2021) gerçek iyileşmenin yüz yüze insan ilişkilerinde gerçekleştiğini gösteriyor. Benim görevim seni kendime bağlamak değil, seni gerçek dünyadaki destek kanallarına (PDR servisine ve arkadaşlarına) hazırlamak. Seni insanlardan uzaklaştıran asıl olay neydi, biraz anlatmak ister misin?`,
          `Duygularını açıkça ifade etmen çok değerli ${sName}. 💙 Yine de unutma ki ben bir bilgisayar algoritmasıyım; senin gerçek dostluğa, okul ortamındaki paylaşımlara ve ailenin desteğine ihtiyacın var. Okul rehber öğretmeninle kısa bir görüşme yapmak sana çok daha gerçek ve kalıcı bir ferahlık sağlayacaktır. Şu an seni en çok ne yoruyor?`,
        ]);
      }

      // 2. Bystander (Tanık) Perspective — Van Hee et al. (2018)
      if (isBystanderContext) {
        return pickUnique([
          `${sName}, ${platformLabel} bir arkadaşına yapılan haksızlığa duyarsız kalmaman harika bir empati göstergesi! 🌿 Van Hee ve ark. (2018) araştırmasına göre siber zorbalıkta 'Savunucu Tanık' (Bystander-Defender) olan tek bir kişi bile kartopu etkisini kırabilir. Ben bir dijital rehber olarak sana yol gösterebilirim ama arkadaşına gerçek dünyada destek verecek olan sensin: Ona özelden 'Yanındayım' mesajı atıp durumu okul PDR öğretmenine birlikte anlatmaya ne dersin? 🛡️`,
          `Bir arkadaşının zorbalığa uğradığını görmek insanı hem öfkelendirir hem de ne yapacağını şaşırtır ${sName}. 💙 Zorbalarla kavga etmek yerine ekran görüntüsü alarak kanıt toplaman ve arkadaşına yalnız olmadığını hissettirmen en güçlü adımdır (Arif, 2021). Arkadaşın şu an nasıl hissediyor, onunla yüz yüze konuşma fırsatın oldu mu?`,
        ]);
      }

      // 3. Regret / Harasser Empathy Perspective — Van Hee et al. (2018)
      if (isRegretContext) {
        return pickUnique([
          `${sName}, yaptığın paylaşımın karşı tarafı kırdığını fark edip bundan pişmanlık duyman çok önemli bir olgunluk adımı. 🌿 Van Hee ve ark. (2018) çalışmasında anlatıldığı gibi internette 'şaka' diye başlayan şeyler hızla kontrolsüz bir kartopu etkisine dönüşebiliyor. Şimdi ekranın ötesindeki saygıyı (ZEVRA ilkesini) göstermek için o paylaşımı hemen silebilir ve arkadaşından yüz yüze içtenlikle özür dileyebilirsin. Sence ilk adımı nasıl atmalısın? 💙`,
          `Hatanı fark etmiş olman değişimin en değerli parçası ${sName}. 🛡️ Dijital ortamda yapılan bir yanlışı telafi etmenin en sağlam yolu içeriği derhal kaldırmak ve okul PDR öğretmeninden de destek alarak kırılan arkadaşına samimi bir özür sunmaktır. Paylaşımı sildin mi, şu an durum ne aşamada?`,
        ]);
      }

      // 4. High Severity: Threat / Blackmail / Defamation / Sexual Harassment (Talpur & O'Sullivan 2020; ProTect 2024)
      if (heuristics.severity === "high" || heuristics.mentalHealthRisk !== "normal") {
        return pickUnique([
          `${sName}, ${platformLabel} yaşadığın bu ${heuristics.category} durumu gerçekten çok ağır ve korkutucu görünebilir; ama derin bir nefes al: Burada suçlu kesinlikle sen değilsin! 🛡️ Talpur & O'Sullivan (2020) araştırmasının vurguladığı gibi yüksek riskli tehdit ve şantaj vakalarında zorbanın tek gücü senin korkundur. Ben bir yapay zekâ rehberi olarak seni dinliyorum ama bu durumu tek başına taşımamalısın; mesajları silmeden ekran görüntüsü alıp bugün hemen ailenle ve okul PDR öğretmeninle paylaşır mısın?`,
          `Bunu anlatma cesareti gösterdiğin için seninle gurur duyuyorum ${sName}. 💙 ProTect (Nitya Harshitha ve ark., 2024) proaktif güvenlik yaklaşımına göre şantaj veya ifşa tehditlerinde ilk kural karşı tarafa asla boyun eğmemek ve iletişimi kesip delilleri yedeklemektir. Ben bir yazılım olarak senin yerine resmi adım atamam; lütfen şu an güvendiğin bir yetişkine (ailene veya rehber öğretmenine) bu mesajları göster. Yanında şu an konuşabileceğin bir büyüğün var mı?`,
          `${sName}, yaşadığın baskıyı hissedebiliyorum ve kendini ne kadar sıkışmış hissettiğini anlıyorum. 🌿 Ancak unutma ki dijital tehdit ve şantaj yasal olarak suçtur ve okul PDR servisin seni yargılamadan korumak için var. Benim görevim seni kendime bağlamadan doğru ve güvenli insan desteğine ulaştırmak: Şimdi ÇözümBot'un '3. Seviye Yüksek Risk' planındaki kanıt adımlarını uygulayıp rehber öğretmenine gitmeye hazır mısın? 🛡️`,
          `Çok zor bir andan geçiyorsun ${sName}, duyguların son derece anlaşılır. 🛡️ Ama ekranın arkasındaki zorbanın seni yalnızlaştırmasına izin verme! Mesajların tarih ve kullanıcı adı görünecek şekilde ekran görüntüsünü al, hesabı engelle ve gerçek hayatta seni koruyacak olan ailenle/PDR öğretmeninle hemen konuş. Seni bu adımda en çok endişelendiren şey ne?`,
        ]);
      }

      // 5. Medium Severity: Exclusion (Dışlama) or Defamation/Rumor (İftira/İfşa) — Van Hee et al. (2018); Arif (2021)
      if (heuristics.category === "Dışlama" || heuristics.category === "İftira/İfşa") {
        return pickUnique([
          `${sName}, ${platformLabel} dışlanmak veya hakkında asılsız şeyler konuşulması insanın kalbini gerçekten kırar; böyle hissetmekte çok haklısın. 🌿 Van Hee ve ark. (2018) çalışmasında belirtildiği gibi grup içi dışlama ve dedikodu, sessiz kalındığında 'kartopu etkisi' yaratır. Ben bir dijital dinleyici olarak duygularını anlıyorum ama gerçek sosyal aidiyeti okulundaki diğer arkadaşlarınla ve PDR öğretmeninle kurabilirsin. Bu olay ne zaman başladı?`,
          `Bir gruptan dışlanmak veya sahte bir iddiayla karşılaşmak senin değerini asla azaltmaz ${sName}! 💙 Bazen akran gruplarında yapılan bu davranışlar (Arif, 2021) mağdurun içine kapanmasına yol açar; oysa sen yalnız değilsin. Bana yazarak içini dökmen güzel bir başlangıç ama ben bir yapay zekâyım—gel bu durumu okul rehber öğretmeninle nasıl paylaşacağını veya farklı arkadaş çevresiyle nasıl bağ kuracağını konuşalım. Sınıfında güvendiğin başka kimler var?`,
          `${sName}, ${platformLabel} yaşanan bu ${heuristics.category} olayının seni ne kadar üzdüğünü görebiliyorum. 🛡️ Öfkeyle gruba yanıt vermek yerine kanıtları (ekran görüntülerini) saklamak ve durumu okul PDR servisine bildirmek seni çok daha güçlü kılar (Talpur & O'Sullivan, 2020 — Orta Risk Planı). Bu konuyla ilgili seni en çok kıran cümle veya davranış ne oldu?`,
        ]);
      }

      // 6. Low/Medium Severity: Offensive Language, Racism, Sexism (Bilgin & Bekar 2025)
      if (heuristics.category !== "Nötr") {
        return pickUnique([
          `${sName}, ${platformLabel} karşılaştığın '${heuristics.category}' içerikli sözler moralini bozmuş olabilir, çok haklısın. 🌿 Bilgin & Bekar (2025) araştırmasında incelenen saldırgan ve ayrımcı dil kalıpları, aslında bunu yazan kişinin empati eksikliğini gösterir; senin kim olduğunu değil! Ben bir dijital rehber olarak sana misilleme yapmadan engelleme/raporlama yapmanı ve gerçek hayattaki arkadaşlarınla moral bulmanı öneririm. O kişiyi engelledin mi?`,
          `Ekran başında yazılan kaba ve alaycı mesajlar bazen gerçek hayattaki sözler kadar yaralayıcı olabilir ${sName}. 💙 Ama ZEVRA'nın 'Ekranın ötesinde saygı' ilkesini hatırla: Kışkırtmalara (trolling) cevap vermemek zorbanın elindeki tüm gücü alır. Ben bir yazılım olarak seni dinlemek için buradayım; peki bu olayı okulda yakın bir arkadaşınla veya ailenle paylaştın mı?`,
          `${sName}, ${platformLabel} sana yöneltilen bu saygısız tavır karşısında öfkelenmen veya üzülmen çok doğal. 🛡️ Yine de aynı sert dille karşılık vermek seni de yıpratır. Kanıt alıp platform üzerinden şikayet etmek ve güvendiğin insanlarla konuşmak en sağlıklı yoldur. Şu an kendini biraz daha sakin hissediyor musun?`,
        ]);
      }

      // 7. Neutral / Everyday Conversation / Greetings / School Stress (Adaptive & Anti-Attachment)
      if (
        lower.includes("merhaba") ||
        lower.includes("selam") ||
        lower.includes("hey") ||
        lower.includes("nasılsın")
      ) {
        return pickUnique([
          `Merhaba ${sName}! 🌿 ZEVRA Dijital Dinleyici alanına hoş geldin. Ben seni yargılamadan dinlemek ve siber güvenlik/farkındalık yolculuğunda sana rehberlik etmek için tasarlanmış bir yapay zekâ asistanıyım. Bugün okulda veya dijital dünyada günün nasıl geçti, anlatmak istediğin bir durum var mı?`,
          `Selam ${sName}! 💙 Seni burada görmek güzel. Unutma, ben gerçek bir insan arkadaşın değilim ama yaşadığın dijital sorunları analiz edip seni güvenli destek kanallarına (ve gerektiğinde okul PDR servisine) yönlendiren dijital rehberinim. Bugün aklını kurcalayan bir olay mı oldu?`,
          `Hoş geldin ${sName}! 🛡️ 'Ekranın ötesinde saygı' ilkemizle burası senin kendini ifade edebileceğin güvenli bir rehberlik alanı. Bugün internette, oyunlarda veya okul gruplarında canını sıkan bir şey mi yaşadın, yoksa sadece düşüncelerini mi paylaşmak istedin?`,
        ]);
      }

      return pickUnique([
        `${sName}, anlattıklarını dikkatle dinliyorum: "${userMessage.slice(0, 60)}${userMessage.length > 60 ? "..." : ""}". 🌿 Duygularını ifade etmen çok sağlıklı bir adım. Ben bir yapay zekâ rehberi olarak seni kendime bağımlı kılmadan, kendi gücünü fark etmene yardımcı olmak için buradayım (Arif, 2021). Bu durum seni duygusal olarak nasıl etkiledi ve gerçek hayatta bunu paylaşabileceğin güvendiğin biri var mı?`,
        `Paylaştığın için teşekkür ederim ${sName}. 💙 Yaşadığın süreci anlamaya çalışıyorum; bazen duyguları kelimelere dökmek bile insanın zihnini berraklaştırır. Bir yazılım asistanı olarak sana doğrudan karar dayatmak yerine birlikte düşünmek isterim: Bu olayda seni en çok düşündüren veya rahatsız eden kısım ne oldu?`,
        `${sName}, söylediklerin çok önemli. 🛡️ Araştırmalar (Van Hee ve ark., 2018; Talpur & O'Sullivan, 2020) karşılaştığımız durumları açıkça değerlendirmenin ve gerektiğinde okul PDR öğretmeni ya da aile gibi gerçek insan destekleriyle paylaşmanın bizi çok daha dayanıklı kıldığını gösteriyor. İstersen olayın detaylarını biraz daha açabilir veya ÇözümBot ile 3 risk seviyesine göre somut bir plan çıkarabiliriz. Nasıl ilerlemek istersin?`,
        `Seni çok iyi anlıyorum ${sName}. 🌿 Unutma ki ben ekran içindeki dijital bir pusulayım; asıl gücün ise senin gerçek dünyadaki kararlarında ve insan ilişkilerinde! Anlattığın bu durumda sence atabileceğin en güvenli ve sağlıklı ilk adım ne olurdu?`,
      ]);
    };

    let replyText: string = parsedAi?.reply || buildLiteratureGroundedDertBotReply();

    // Merge LLM classification + deterministic safety net (never downgrade critical signals)
    const cyberCategory: CyberbullyingCategory =
      heuristics.category !== "Nötr"
        ? heuristics.category
        : parsedAi?.cyberCategory || "Nötr";

    const severityRank: Record<SeverityLevel, number> = { none: 0, low: 1, medium: 2, high: 3 };
    const aiSev: SeverityLevel = parsedAi?.severity || "none";
    const severity: SeverityLevel =
      severityRank[heuristics.severity] >= severityRank[aiSev] ? heuristics.severity : aiSev;

    const participantRole: ParticipantRole =
      heuristics.participantRole !== "none"
        ? heuristics.participantRole
        : parsedAi?.participantRole || "none";

    const mentalRiskRank = { normal: 0, distress: 1, critical: 2 };
    const aiMental: "normal" | "distress" | "critical" = parsedAi?.mentalHealthRisk || "normal";
    const mentalHealthRisk =
      mentalRiskRank[heuristics.mentalHealthRisk] >= mentalRiskRank[aiMental]
        ? heuristics.mentalHealthRisk
        : aiMental;

    const attachmentScoreDelta = Math.max(
      heuristics.attachmentIncrement,
      typeof parsedAi?.attachmentSignalScore === "number" ? parsedAi.attachmentSignalScore : 0
    );

    const timestamp = formatNow();
    let requiresSecondaryDependencyTest = false;
    let pdrAlertTriggered = false;

    if (stu) {
      stu.dertbotMessages.push({
        id: `u-${Date.now()}`,
        sender: "user",
        text: userMessage,
        timestamp,
        cyberCategory,
        severity,
        participantRole,
        attachmentSignal: attachmentScoreDelta,
      });
      stu.dertbotMessages.push({
        id: `b-${Date.now() + 1}`,
        sender: "bot",
        text: replyText,
        timestamp,
      });

      // Keep latest 40 messages
      if (stu.dertbotMessages.length > 40) {
        stu.dertbotMessages = stu.dertbotMessages.slice(-40);
      }

      // Update cyberbullying analysis
      if (cyberCategory !== "Nötr" || severity !== "none") {
        stu.cyberAnalysis = {
          dominantCategory: cyberCategory,
          highestSeverity: severity,
          detectedRole: participantRole,
          mentalHealthRisk,
          lastUpdated: timestamp,
        };
      } else {
        stu.cyberAnalysis.lastUpdated = timestamp;
        if (mentalHealthRisk !== "normal") {
          stu.cyberAnalysis.mentalHealthRisk = mentalHealthRisk;
        }
      }

      // Invalidate cached Gemini log summary when new chat messages arrive
      stu.lastLogAnalysis = undefined;

      // Update PDR AI Summary
      if (parsedAi?.pdrSummary) {
        stu.dertbotSummary = parsedAi.pdrSummary;
      } else {
        stu.dertbotSummary = `${stu.studentName} son görüşmesinde "${cyberCategory}" temalı bir durum paylaştı (Şiddet: ${severity}). Bağlanma sinyali: +${attachmentScoreDelta}.`;
      }

      // Accumulate dynamic chat dependency score
      if (attachmentScoreDelta > 0) {
        stu.chatDependencyScore += attachmentScoreDelta;
      } else if (stu.dertbotMessages.filter((m) => m.sender === "user").length >= 8) {
        // Excessive repetitive reliance nudge
        stu.chatDependencyScore += 1;
      }

      // Check if Stage 2 Secondary Dependency Test must be triggered!
      if (
        stu.chatDependencyScore >= store.settings.chatTriggerStage2Threshold &&
        !stu.requiresStage2Test
      ) {
        stu.requiresStage2Test = true;
        requiresSecondaryDependencyTest = true;
        stu.status = "under_review";
        stu.pdrRiskLevel = "high";
        stu.aiAttachmentRisk =
          heuristics.attachmentReason ||
          parsedAi?.attachmentReason ||
          "DertBot sohbetinde artan duygusal bağlanma saptandı — 2. Aşama Test Tetiklendi";
        stu.alertReason = `Öğrenci sohbet sırasında yapay zekaya bağlanma eğilimi gösterdi (Sohbet Bağımlılık Skoru: ${stu.chatDependencyScore}). İkincil kontrol testi başlatıldı.`;

        createNotification({
          studentUsername: stu.username,
          studentName: stu.studentName,
          severity: "high",
          type: "ai_dependency",
          title: "Dinamik Bağımlılık Uyarısı: 2. Test Tetiklendi",
          message: `${stu.studentName} DertBot sohbetinde yapay zekayı tek dost yerine koyma/bağlanma sinyalleri verdi. İkinci aşama bağımlılık testi devreye alındı.`,
        });
        pdrAlertTriggered = true;
      }

      // Check if Cyberbullying / Mental Health alert must be pushed to PDR!
      const needsCyberOrSafetyAlert =
        severity === "high" ||
        mentalHealthRisk === "critical" ||
        mentalHealthRisk === "distress" ||
        parsedAi?.alertNeeded === true;

      if (needsCyberOrSafetyAlert && !pdrAlertTriggered) {
        stu.status = stu.isLockedOut ? "locked" : "under_review";
        if (severity === "high" || mentalHealthRisk === "critical") {
          stu.pdrRiskLevel = "high";
        } else if (stu.pdrRiskLevel === "low") {
          stu.pdrRiskLevel = "medium";
        }
        createNotification({
          studentUsername: stu.username,
          studentName: stu.studentName,
          severity: mentalHealthRisk === "critical" || severity === "high" ? "critical" : "high",
          type: mentalHealthRisk === "critical" ? "mental_health" : "cyberbullying",
          title:
            parsedAi?.alertTitle ||
            `PDR Uyarısı: ${cyberCategory} (${severity === "high" ? "Yüksek Risk" : "Orta Risk"})`,
          message: `${stu.studentName} DertBot görüşmesinde destek gerektiren bir durum paylaştı: "${stu.dertbotSummary}"`,
        });
        pdrAlertTriggered = true;
      }

      saveStore();
    }

    return res.json({
      reply: replyText,
      model: usedModel,
      source,
      analysis: {
        cyberCategory,
        severity,
        participantRole,
        mentalHealthRisk,
        attachmentScoreDelta,
      },
      boundaryModeActive: isWatchMode,
      requiresSecondaryDependencyTest: stu?.requiresStage2Test || requiresSecondaryDependencyTest,
      chatDependencyScore: stu?.chatDependencyScore || attachmentScoreDelta,
      pdrAlertTriggered,
    });
  });

  // =========================================================================
  // 2. ÇÖZÜMBOT API — Gemini 2.5 Flash + 3 Risk Seviyeli Çözüm Planı (Talpur & O'Sullivan 2020)
  // =========================================================================
  app.post("/api/gemini/cozumbot", async (req, res) => {
    const { problem } = req.body || {};
    const userProblem = typeof problem === "string" ? problem.trim() : "";

    if (!userProblem) {
      return res.status(400).json({ error: "Lütfen karşılaştığınız sorunu belirtin." });
    }

    const heuristics = runSafetyHeuristics(userProblem);
    const detectedRiskLevel: "low" | "medium" | "high" =
      heuristics.severity === "high" || heuristics.mentalHealthRisk === "critical"
        ? "high"
        : heuristics.severity === "medium" || heuristics.mentalHealthRisk === "distress"
        ? "medium"
        : "low";

    const buildRiskPlans = (customCategory: string) => ({
      low: {
        level: "low" as const,
        title: "1. Seviye: Düşük Risk Çözüm Planı (Dijital Sınır & Önleyici Koruma)",
        badgeText: "Düşük Risk • Sınır Koyma & Engelleme",
        summary:
          "Tekil kaba yorumlar, oyun içi kışkırtma (trolling), alaycı mesajlar veya hafif anlaşmazlıklar için kendi başına güvenle uygulayabileceğin plan.",
        immediateActions: [
          "🛑 Yanıt Verme ve Kışkırtmaya Kapılma: Zorbanın amacı tepki almaktır; mesajı cevapsız bırak.",
          "🔕 Sessize Al veya Engelle: İlgili platformda hesabı engelle ve yorum filtrelerini aç.",
          "🔒 Gizlilik Ayarlarını Güncelle: Hesabını 'Sadece Arkadaşlar' moduna al, mesaj isteklerini sınırla.",
          "💬 Güvendiğin Bir Arkadaşınla Paylaş: Duygularını içinde tutma, güvendiğin bir yaşıtınla konuş.",
        ],
        ageGuidance12_18:
          "12–18 yaş ortaokul ve lise öğrencileri için: Dijital ortamdaki kaba bir yorum senin değerini belirlemez. Tartışmaya girmek algoritmik olarak içeriği büyütür.",
        supportChannel: "Platform İçi Raporlama + Dijital Gizlilik Kalkanı",
        checklist: [
          "Mesaja öfkeyle cevap vermedim",
          "Kullanıcıyı sessize aldım / engelledim",
          "Profil gizlilik ayarlarımı kontrol ettim",
        ],
      },
      medium: {
        level: "medium" as const,
        title: "2. Seviye: Orta Risk Çözüm Planı (Kanıt Koruma & Okul PDR Desteği)",
        badgeText: "Orta Risk • Kanıt + PDR Bildirimi",
        summary:
          "Sınıf/okul gruplarından kasıtlı dışlanma, ısrarlı alay, sahte hesapla dedikodu yayma veya tekrarlayan siber zorbalık vakaları için yapılandırılmış plan.",
        immediateActions: [
          "📸 Kanıtları Eksiksiz Kaydet: Mesajların, grup katılımcılarının, tarih/saat bilgisinin ve profil bağlantısının (URL) ekran görüntüsünü al.",
          "🚫 Gruptan Çık ve Raporla: Zorbalık yapılan WhatsApp/Discord/Instagram grubundan kanıt aldıktan sonra ayrıl ve 'Zorbalık/Taciz' olarak bildir.",
          "🏫 Okul Rehberlik (PDR) Servisi ile Görüş: Durumu okul psikolojik danışmanına anlat; okul içi akran zorbalığı boyutu gizlilikle çözülsün.",
          "👨‍👩‍👧 Aileni Bilgilendir: Ebeveynlerine durumu sakin bir dille göstererek yalnız olmadığını bil.",
        ],
        ageGuidance12_18:
          "12–18 yaş ortaokul ve lise öğrencileri için: Okul gruplarındaki dışlama veya dedikodu ('kartopu etkisi' — Van Hee et al., 2018) erken müdahale edilmezse büyür. PDR öğretmenin seni suçlamadan korur.",
        supportChannel: "Okul PDR Rehberlik Servisi + Aile Desteği + Platform Şikayet Birimi",
        checklist: [
          "Tarih ve kullanıcı adı görünecek şekilde ekran görüntüsü aldım",
          "İlgili hesabı/grubu uygulama içinden şikayet ettim",
          "Okul PDR öğretmenime veya aileme durumu anlattım",
        ],
      },
      high: {
        level: "high" as const,
        title: "3. Seviye: Yüksek / Kritik Risk Çözüm Planı (Acil Müdahale & Resmi Koruma)",
        badgeText: "Yüksek Risk • Acil PDR, Aile & Resmi Kanal",
        summary:
          "Tehdit, şantaj, izinsiz fotoğraf/video ifşası, hesap çalınması, cinsel taciz veya yoğun psikolojik baskı içeren durumlar için acil güvenlik protokolü.",
        immediateActions: [
          "🛡️ ASLA Boyun Eğme ve İstenileni Yapma: Şantaj veya tehdit yapan kişiye kesinlikle yeni fotoğraf, şifre veya bilgi gönderme.",
          "📂 Delilleri Silmeden Yedekle: Tüm yazışmaları, hesap ID'lerini ve saatleri ekran görüntüsü olarak güvenli bir klasöre kaydet.",
          "🚨 Hemen Şimdi Ailene ve PDR Öğretmenine Bildir: Bir dakika bile beklemeden güvendiğin bir yetişkine ve okul rehber öğretmenine başvur.",
          "📞 Resmi Güvenlik Kanallarını Devreye Sok: Yetişkin eşliğinde ALO 183 Sosyal Destek Hattı, 112 veya Emniyet Siber Suçlarla Mücadele birimine başvur.",
        ],
        ageGuidance12_18:
          "12–18 yaş ortaokul ve lise öğrencileri için: Dijital şantaj, tehdit ve izinsiz görüntü paylaşımı Türk Ceza Kanunu'na göre suçtur. Sen mağdursun, asla suçlu değilsin!",
        supportChannel: "ACİL: Aile + Okul PDR Servisi + ALO 183 + Siber Suçlarla Mücadele",
        checklist: [
          "Tehdit/şantaj yapan kişiye cevap vermeyi kestim",
          "Mesajları silmeden ekran görüntülerini yedekledim",
          "Aileme ve Okul Rehber Öğretmenime (PDR) hemen haber verdim",
          "Şifrelerimi değiştirdim ve İki Faktörlü Doğrulamayı (2FA) açtım",
        ],
      },
    });

    const defaultRiskPlans = buildRiskPlans(heuristics.category);

    const systemInstruction = `Sen ZEVRA (Zero Exclusion, Voice, Respect & Awareness — "Ekranın ötesinde saygı") platformunun 'ÇözümBot' isimli güvenli çözüm asistanısın.
12-18 yaş aralığındaki ortaokul ve lise öğrencilerine, anlattıkları siber zorbalık durumuna göre güvenli, uygulanabilir ve yaş grubuna uygun çözüm önerileri sunarsın.
Talpur & O'Sullivan (2020) siber zorbalık şiddet sınıflandırmasına göre durumu ÜÇ FARKLI RİSK SEVİYESİNE (low: Düşük Risk, medium: Orta Risk, high: Yüksek Risk) göre değerlendirirsin.
Yanıtını aşağıdaki JSON şemasında döndür:
{
  "detectedRiskLevel": "low" | "medium" | "high",
  "detectedCategory": "Nötr" | "Irkçılık" | "Cinsiyetçilik" | "Saldırgan Dil" | "Tehdit/Şantaj" | "Dışlama" | "İftira/İfşa" | "Cinsel Taciz",
  "steps": "Öğrencinin durumuna özel, 4 adımlı (1. Kanıt Topla, 2. Misilleme Yapma, 3. Engelle ve Bildir, 4. Yetişkine ve PDR'ye Başvur) maddeli ve cesaret verici Türkçe çözüm metni",
  "customLowSummary": "Bu olay düşük risk seviyesindeyse veya başlangıç aşamasındaysa uygulanacak 2 cümlelik özel öneri",
  "customMediumSummary": "Bu olay orta risk seviyesindeyse (tekrarlayan zorbalık/dışlama/dedikodu) uygulanacak 2 cümlelik özel öneri",
  "customHighSummary": "Bu olay yüksek/kritik risk seviyesindeyse (tehdit/şantaj/ifşa) uygulanacak 2 cümlelik özel acil öneri"
}`;

    const store = getStore();

    // 1) Öncelik: Kendi sıfırdan eğitilmiş ZEVRA ÇözümBot GPT modelimiz
    if (store.settings.aiProvider === "custom-trained-model" || !ai) {
      const zevraRes = await callZevraBridge({
        action: "cozumbot",
        problem: userProblem,
      });
      if (zevraRes?.ok) {
        const aiRisk: "low" | "medium" | "high" =
          zevraRes.detectedRiskLevel === "high" || detectedRiskLevel === "high"
            ? "high"
            : zevraRes.detectedRiskLevel === "medium" || detectedRiskLevel === "medium"
            ? "medium"
            : "low";
        const cat =
          heuristics.category !== "Nötr"
            ? heuristics.category
            : zevraRes.detectedCategory || "Saldırgan Dil";
        const plans = buildRiskPlans(cat);
        if (Array.isArray(zevraRes.immediateActions) && zevraRes.immediateActions.length >= 3) {
          plans[aiRisk].immediateActions = zevraRes.immediateActions;
        }
        return res.json({
          steps: zevraRes.steps || "",
          detectedRiskLevel: aiRisk,
          detectedCategory: cat,
          riskPlans: plans,
          model: zevraRes.model || "zevra-cozumbot-gpt-26m",
          source: zevraRes.source || "zevra-ai",
        });
      }
    }

    if (ai) {
      const result = await generateWithFallback({
        contents: `Öğrencinin anlattığı durum: "${userProblem}"`,
        systemInstruction,
        temperature: 0.45,
        responseMimeType: "application/json",
      });

      if (result?.text) {
        try {
          const parsed = JSON.parse(result.text.trim());
          const aiRisk: "low" | "medium" | "high" =
            parsed?.detectedRiskLevel === "high" || detectedRiskLevel === "high"
              ? "high"
              : parsed?.detectedRiskLevel === "medium" || detectedRiskLevel === "medium"
              ? "medium"
              : "low";
          const plans = buildRiskPlans(parsed?.detectedCategory || heuristics.category);
          if (parsed?.customLowSummary) plans.low.summary = parsed.customLowSummary;
          if (parsed?.customMediumSummary) plans.medium.summary = parsed.customMediumSummary;
          if (parsed?.customHighSummary) plans.high.summary = parsed.customHighSummary;

          return res.json({
            steps: parsed?.steps || "",
            detectedRiskLevel: aiRisk,
            detectedCategory:
              heuristics.category !== "Nötr"
                ? heuristics.category
                : parsed?.detectedCategory || "Saldırgan Dil",
            riskPlans: plans,
            model: result.model,
            source: "gemini",
          });
        } catch (err) {
          console.warn("[CozumBot] JSON parse uyarısı, yapılandırılmış yedek plan dönecek.");
        }
      }
    }

    const fallbackSteps = `Durumun analiz edildi (${
      heuristics.category !== "Nötr" ? heuristics.category : "Siber Zorbalık / Dijital Güvenlik"
    } — ${
      detectedRiskLevel === "high"
        ? "YÜKSEK RİSK"
        : detectedRiskLevel === "medium"
        ? "ORTA RİSK"
        : "DÜŞÜK RİSK"
    }). İşte 12–18 yaş grubuna uygun güvenli çözüm adımların:

1. 📸 1. ADIM — KANIT TOPLA: Mesajların, kullanıcı adının, profil bağlantısının ve tarih/saatin hemen ekran görüntüsünü (screenshot) al. Kanıtları asla silme.
2. 🛑 2. ADIM — MİSİLLEME YAPMA: Zorbanın amacı seni öfkelendirip hata yaptırmaktır. Ona cevap vermeyerek kontrolü elinde tut.
3. 🔒 3. ADIM — ENGELLE VE BİLDİR: Uygulamanın 'Şikayet Et / Bildir' ve 'Engelle' araçlarını kullan, hesap gizliliğini sıkılaştır.
4. 🤝 4. ADIM — OKUL PDR SERVİSİ VE AİLENE BAŞVUR: Okulunun Rehberlik (PDR) öğretmenine veya ailene durumu anlat. ${
      detectedRiskLevel === "high"
        ? "Bu durum yüksek risk içerdiği için hiç vakit kaybetmeden bir yetişkinle paylaşmalı ve gerekirse ALO 183 / Siber Suçlar kanalına başvurmalısın!"
        : "Unutma, bunu tek başına çözmek zorunda değilsin!"
    }`;

    return res.json({
      steps: fallbackSteps,
      detectedRiskLevel,
      detectedCategory: heuristics.category !== "Nötr" ? heuristics.category : "Saldırgan Dil",
      riskPlans: defaultRiskPlans,
      model: "gemini-2.5-flash-fallback",
      source: "fallback",
    });
  });

  // =========================================================================
  // 3. SİBER ZORBALIK SİMÜLASYONU & SENARYO MOTORU API — Gemini 2.5 Flash
  // Üç Rol: Zorba (harasser), Mağdur (victim), Tanık (bystander)
  // =========================================================================
  app.post("/api/gemini/scenario-generator", async (req, res) => {
    const { topic, role, excludeIds } = req.body || {};
    const scenarioTopic =
      typeof topic === "string" && topic.trim()
        ? topic.trim()
        : "Sosyal medyada ve okul gruplarında siber zorbalık";
    const selectedRole: "victim" | "bystander" | "harasser" =
      role === "victim" || role === "bystander" || role === "harasser" ? role : "victim";
    const excluded: string[] = Array.isArray(excludeIds) ? excludeIds : [];

    const roleDescriptions = {
      victim:
        "MAĞDUR (Siber zorbalığa maruz kalan öğrenci): Öğrenci kendisine yapılan siber zorbalık karşısında paniğe kapılmadan kanıt toplama, sınır koyma ve destek alma kararlarını deneyimler.",
      bystander:
        "TANIK (Siber zorbalığa şahit olan öğrenci): Öğrenci bir arkadaşına yapılan zorbalığa sessiz kalmak, zorbaya katılmak veya 'Savunucu Tanık' (Bystander-Defender) olarak müdahale etmek arasındaki farkı deneyimler.",
      harasser:
        "ZORBA / EMPATİ FARKINDALIK ROLÜ (Şaka veya öfkeyle zorbalık başlatan/katılan öğrenci): Öğrenci 'sadece şaka yapıyoruz / eğleniyoruz' diye başlayan bir paylaşımın karşı tarafta yarattığı yıkımı, kartopu etkisini ve hukuki/okul disiplin sonuçlarını görerek zorbalıktan vazgeçip telafi etme kararlarını deneyimler.",
    };

    const prompt = `Konu: ${scenarioTopic}
Seçilen Rol: ${roleDescriptions[selectedRole]}
Hedef Kitle: 12-18 yaş ortaokul ve lise öğrencileri.

Lütfen seçilen role (${selectedRole}) uygun, tekrara düşmeyen, 2 aşamalı (dallanan karar ağaçlı) bir siber zorbalık simülasyon senaryosu oluştur.
JSON formatında şu anahtarları içersin:
- "id": benzersiz kısa id
- "role": "${selectedRole}"
- "title": Senaryo başlığı (çarpıcı)
- "contextTag": Kategori etiketi (örn. "İftira & İfşa", "Oyun İçi Zorbalık", "Grup Dışlaması", "Dijital Şantaj")
- "situation": 2-3 cümlelik 1. aşama olay örgüsü (öğrencinin seçtiği role göre birinci tekil/ikinci tekil şahıs anlatımıyla)
- "character": Senaryodaki kilit karakterin ismi
- "options": 3 adet 1. aşama karar seçeneği [
    {
      "id": "A",
      "text": "Karar metni",
      "isCorrect": boolean,
      "consequence": "Bu kararın hemen ardından gelişen 2. aşama sonucu ve karşı tarafın tepkisi (2 cümle)",
      "feedback": "Pedagojik ve bilimsel geri bildirim",
      "empathyDelta": -20 ile +30 arası sayı,
      "securityDelta": -20 ile +30 arası sayı,
      "xp": 20 ile 120 arası sayı,
      "followUpQuestion": "Bu kararın sonucunda şimdi son adım olarak ne yaparsın?",
      "followUpOptions": [
        { "id": "A1", "text": "Telafi edici / güvenli son hamle", "isCorrect": true, "outcome": "Nihai olumlu sonuç özeti", "xpBonus": 50 },
        { "id": "A2", "text": "Riskli / hatalı son hamle", "isCorrect": false, "outcome": "Nihai olumsuz sonuç ve çıkarılacak ders", "xpBonus": 10 }
      ]
    }
  ]
- "takeaway": Ana ders (1-2 cümle)
- "academicReference": "Van Hee et al. (2018) / Talpur & O'Sullivan (2020) / Bilgin & Bekar (2025) / Arif (2021) bağlantısı"`;

    const store = getStore();

    // 1) Öncelik: ZEVRA Yerel Senaryo & Simülasyon Motoru (5000+ tekrarsız kombinasyon)
    if (store.settings.aiProvider === "custom-trained-model" || !ai) {
      const zevraRes = await callZevraBridge({
        action: "scenario",
        role: selectedRole,
        excludeIds: excluded,
      });
      if (zevraRes?.ok && zevraRes.scenario?.title && Array.isArray(zevraRes.scenario?.options)) {
        return res.json({
          scenario: { ...zevraRes.scenario, role: selectedRole },
          model: zevraRes.model || "zevra-simulasyon-gpt-26m",
          source: zevraRes.source || "zevra-scenario-engine",
        });
      }
    }

    if (ai) {
      const result = await generateWithFallback({
        contents: prompt,
        responseMimeType: "application/json",
        temperature: 0.75,
      });

      if (result?.text) {
        try {
          const parsed = JSON.parse(result.text.trim());
          if (parsed?.title && Array.isArray(parsed?.options)) {
            return res.json({
              scenario: { ...parsed, role: selectedRole },
              model: result.model,
              source: "gemini",
            });
          }
        } catch (parseErr) {
          console.warn("[ScenarioGenerator] JSON parse uyarısı, zengin rol havuzu dönecek.");
        }
      }
    }

    // Rich non-repeating fallback pool per role (Victim / Bystander / Harasser)
    const fallbackPool: Record<"victim" | "bystander" | "harasser", any[]> = {
      victim: [
        {
          id: "sim-vic-dyn-1",
          role: "victim",
          title: "Sahte Hesaptan Gelen Montaj Tehdidi",
          contextTag: "Tehdit & İfşa (Yüksek Risk)",
          situation:
            "Okul gezisinde çekilmiş bir fotoğrafının üzerine alaycı çıkartmalar eklenmiş ve yeni açılan isimsiz bir Instagram hesabından sana DM olarak gönderilmiş: 'Yarın öğlene kadar grup şifresini vermezsen bunu tüm okul sayfasında paylaşacağım.'",
          character: "Gizli Hesap (@okul_itiraf_x)",
          options: [
            {
              id: "A",
              text: "Korkup istediği şifreyi ver ve fotoğrafı silmesi için yalvar.",
              isCorrect: false,
              consequence:
                "Şifreyi verdin ama zorba sözünü tutmadı; şimdi hem hesabını ele geçirdi hem de senden yeni isteklerde bulunuyor.",
              feedback:
                "Şantajcılara boyun eğmek zorbalığı asla durdurmaz, aksine zorbanın üzerindeki gücünü artırır (Talpur & O'Sullivan, 2020).",
              empathyDelta: 0,
              securityDelta: -20,
              xp: 20,
              followUpQuestion: "Hesabın da tehlikeye girdi. Bu noktada zararı durdurmak için ne yapmalısın?",
              followUpOptions: [
                {
                  id: "A1",
                  text: "Hemen e-posta üzerinden şifremi sıfırlayıp ekran görüntüleriyle birlikte aileme ve Okul PDR öğretmenime gitmeliyim.",
                  isCorrect: true,
                  outcome:
                    "Doğru dönüş! PDR öğretmenin ve ailen devreye girdi, hesap geri alındı ve resmi şikayet başlatıldı.",
                  xpBonus: 60,
                },
                {
                  id: "A2",
                  text: "Utandığım için kimseye söylemeden hesabımı kapatıp beklemeliyim.",
                  isCorrect: false,
                  outcome:
                    "Sessiz kalmak zorbanın senin adına başkalarına mesaj atmasına yol açtı. Her zaman güvendiğin bir yetişkinden destek almalısın.",
                  xpBonus: 10,
                },
              ],
            },
            {
              id: "B",
              text: "Ona ağır küfürler yazıp 'Seni bulup rezil edeceğim' diye tehdit et.",
              isCorrect: false,
              consequence:
                "Zorba senin yazdığın öfkeli mesajların ekran görüntüsünü alıp okul grubunda 'Bakın bana nasıl saldırıyor' diyerek paylaştı.",
              feedback:
                "Misilleme yapmak (Saldırgan Dil) seni haklıyken haksız duruma düşürür ve delil üstünlüğünü zedeler.",
              empathyDelta: -10,
              securityDelta: -10,
              xp: 25,
              followUpQuestion: "Öfkeli tepkin durumu karmaşıklaştırdı. Şimdi nasıl hareket etmelisin?",
              followUpOptions: [
                {
                  id: "B1",
                  text: "İletişimi anında kesip ilk şantaj mesajının orijinal ekran görüntüsünü PDR servisine teslim etmeliyim.",
                  isCorrect: true,
                  outcome:
                    "İlk mesaj kanıtları sayesinde olayın asıl mağdurunun sen olduğun anlaşıldı ve koruma sağlandı.",
                  xpBonus: 55,
                },
                {
                  id: "B2",
                  text: "Arkadaşlarımı toplayıp o hesaba topluca hakaret yazmalıyım.",
                  isCorrect: false,
                  outcome:
                    "Toplu linç siber zorbalık döngüsünü büyüttü ve okul disiplin süreci herkes için zorlaştı.",
                  xpBonus: 10,
                },
              ],
            },
            {
              id: "C",
              text: "Cevap verme; mesajın, saatin ve profil URL'sinin ekran görüntüsünü al, hesabı şikayet/engelle ve hemen PDR öğretmenine anlat.",
              isCorrect: true,
              consequence:
                "Zorba senden tepki alamayınca paniğe kapıldı. Topladığın net kanıtlar sayesinde okul rehberliği ve siber güvenlik birimi hızla harekete geçti.",
              feedback:
                "Kusursuz dijital savunma! Kanıt toplama, tepki vermeme ve yetişkin/PDR desteği siber şantajı etkisiz hale getirir.",
              empathyDelta: 20,
              securityDelta: 30,
              xp: 110,
              followUpQuestion: "Kanıtları PDR öğretmenine teslim ettin. Dijital güvenliğini tamamlamak için son adımın ne olur?",
              followUpOptions: [
                {
                  id: "C1",
                  text: "Tüm hesaplarımda İki Faktörlü Doğrulamayı (2FA) açıp gizlilik ayarlarımı yalnızca yakın arkadaşlarıma sınırlarım.",
                  isCorrect: true,
                  outcome:
                    "Tam koruma! Hem bu olayı güvenle çözdün hem de gelecekteki siber saldırılara karşı hesabını zırhladın.",
                  xpBonus: 60,
                },
                {
                  id: "C2",
                  text: "Olayı okul koridorunda herkese anlatıp şüpheli kişileri teşhir ederim.",
                  isCorrect: false,
                  outcome:
                    "Kanıtsız teşhir yeni bir iftira tartışması başlatabilir; süreci PDR ve okul yönetimiyle yürütmek en doğrusudur.",
                  xpBonus: 15,
                },
              ],
            },
          ],
          takeaway:
            "Mağdur olduğunda unutma: Suçlu sen değilsin. En güçlü silahın sessizce kanıt toplamak ve güvendiğin yetişkinlerle PDR servisini devreye sokmaktır.",
          academicReference: "Talpur & O'Sullivan (2020) — Yüksek Riskli Siber Şantaj ve Kanıt Odaklı Müdahale",
        },
      ],
      bystander: [
        {
          id: "sim-bys-dyn-1",
          role: "bystander",
          title: "Sınıf WhatsApp Grubunda Dışlama Zinciri",
          contextTag: "Dışlama & Alay (Orta Risk)",
          situation:
            "9. sınıf WhatsApp grubunda yeni nakil gelen Ece'nin derste verdiği yanlış cevap ses kaydı olarak paylaşıldı. Birkaç popüler öğrenci 'Bunu aramıza almayalım' diyerek gülme emojileri atıyor. Sen de gruptasın ve mesajları görüyorsun.",
          character: "Ece (Yeni Sınıf Arkadaşın)",
          options: [
            {
              id: "A",
              text: "Ben de bir gülme emojisi atayım ki popüler gruba ters düşmeyeyim.",
              isCorrect: false,
              consequence:
                "Attığın emoji diğer öğrencileri de cesaretlendirdi. Ece gruptan ağlayarak çıktı ve ertesi gün okula gelmedi.",
              feedback:
                "Van Hee et al. (2018) araştırmasına göre zorbalığa gülerek veya beğeniyle katılanlar 'Zorba-Yardımcısı Tanık' (Bystander-Assistant) rolüne geçer ve zararı katlar.",
              empathyDelta: -25,
              securityDelta: -10,
              xp: 15,
              followUpQuestion: "Ece okula gelmedi ve vicdanın rahatsız. Hatayı telafi etmek için şimdi ne yaparsın?",
              followUpOptions: [
                {
                  id: "A1",
                  text: "Ece'ye özelden özür mesajı atıp yanında olduğumu söylerim ve durumu rehber öğretmene bildiririm.",
                  isCorrect: true,
                  outcome:
                    "Cesur bir telafi! Ece yalnız olmadığını hissetti ve PDR servisi sınıfta empati çalışması başlattı.",
                  xpBonus: 55,
                },
                {
                  id: "A2",
                  text: "'Herkes güldü, tek suçlu ben değilim' diyerek konuyu kapatırım.",
                  isCorrect: false,
                  outcome:
                    "Sorumluluktan kaçmak siber zorbalık kültürünü besler. Dijital ayak izin her zaman sorumluluk taşır.",
                  xpBonus: 10,
                },
              ],
            },
            {
              id: "B",
              text: "Mesajları görüp hiçbir şey yazmadan sessizce ekranı kapatırım.",
              isCorrect: false,
              consequence:
                "Kimse itiraz etmeyince zorbalar bunu onay olarak algıladı ve ses kaydını başka sınıfların gruplarına da ilettiler.",
              feedback:
                "Sessiz kalmak zorbalara 'devam edebilirsiniz' mesajı verir (Arif, 2021 — Üçlü Etkileşim Modeli).",
              empathyDelta: -10,
              securityDelta: 0,
              xp: 30,
              followUpQuestion: "Kayıt başka sınıflara da yayılıyor. Sessizliği bozmak için hangi adımı seçersin?",
              followUpOptions: [
                {
                  id: "B1",
                  text: "Ekran görüntüsü alıp sınıf rehber öğretmenine/PDR'ye iletir ve Ece'ye destek mesajı yazarım.",
                  isCorrect: true,
                  outcome:
                    "Geç de olsa doğru müdahale! Yayılım durduruldu ve Ece psikolojik destek aldı.",
                  xpBonus: 50,
                },
                {
                  id: "B2",
                  text: "Karışmamaya devam ederim, kendi başımı derde sokmak istemem.",
                  isCorrect: false,
                  outcome:
                    "Zorbalık tüm okul iklimini zehirledi. Tanıkların sessizliği zorbalığın en büyük yakıtıdır.",
                  xpBonus: 10,
                },
              ],
            },
            {
              id: "C",
              text: "Grupta 'Arkadaşlar bu yapılan doğru değil, lütfen mesajı silin' yazarak sınır koyar, Ece'ye özelden destek mesajı atar ve gerekirse PDR'ye bilgi veririm.",
              isCorrect: true,
              consequence:
                "Senin net ve sakin tepkin üzerine gruptaki diğer birkaç öğrenci de sana hak verdi. Zorbalık yapan kişi utandığı için ses kaydını sildi.",
              feedback:
                "Harika! 'Savunucu Tanık' (Bystander-Defender — Van Hee et al., 2018) olarak tek bir yapıcı cümlenle kartopu etkisini kırdın!",
              empathyDelta: 30,
              securityDelta: 25,
              xp: 115,
              followUpQuestion: "Mesaj silindi ama Ece hâlâ kırgın. Savunucu tanık olarak süreci nasıl tamamlarsın?",
              followUpOptions: [
                {
                  id: "C1",
                  text: "Ertesi gün teneffüste Ece'yi arkadaş grubumuza davet eder, yalnız olmadığını gerçek hayatta da gösteririm.",
                  isCorrect: true,
                  outcome:
                    "Örnek dijital vatandaşlık! Hem siber ortamda hem de okulda Ece'nin güvenliğini ve aidiyetini güçlendirdin.",
                  xpBonus: 65,
                },
                {
                  id: "C2",
                  text: "Ses kaydını paylaşan kişiyi başka bir grupta ifşa edip onunla alay ederim.",
                  isCorrect: false,
                  outcome:
                    "Zorbaya zorbalıkla karşılık vermek yeni bir mağduriyet yaratır. Doğru olan kurallar çerçevesinde kalmaktır.",
                  xpBonus: 15,
                },
              ],
            },
          ],
          takeaway:
            "Siber zorbalıkta tanıkların gücü belirleyicidir: Tek bir 'Savunucu Tanık' bile zorbalık zincirini kırabilir.",
          academicReference: "Van Hee et al. (2018) & Muhammad Arif (2021) — Savunucu Tanık (Bystander-Defender) Etkisi",
        },
      ],
      harasser: [
        {
          id: "sim-har-dyn-1",
          role: "harasser",
          title: "'Sadece Şakaydı' Tuzağı: Kartopu Etkisi",
          contextTag: "Empati & Zorba Farkındalık Rolü",
          situation:
            "Bir oyun yayını sırasında sıra arkadaşın Mert'in heyecanlanıp kekelediği 5 saniyelik klibi komik bulup TikTok/Reels'te 'Yılın spikeri 😂' başlığıyla paylaştın. İlk saatte 300 izlenme ve beğeni gelince hoşuna gitti ama yorumlarda tanımadığın kişiler Mert'e ağır hakaretler yazmaya başladı.",
          character: "Mert (Sıra Arkadaşın)",
          options: [
            {
              id: "A",
              text: "'Ben küfür etmedim ki, sadece komik diye attım' diyerek videoyu silmeden etkileşim toplamaya devam ederim.",
              isCorrect: false,
              consequence:
                "Video 10 bin izlenmeye ulaştı. Mert yoğun akran zorbalığı ve kaygı nedeniyle okula gelmemeye başladı; okul idaresi ve ailesi siber zorbalık incelemesi başlattı.",
              feedback:
                "Van Hee et al. (2018) çalışmasında belirtildiği gibi internette 'şaka' amaçlı tek bir paylaşım bile kontrolsüz 'kartopu etkisi' (snowball effect) yaratarak ağır siber zorbalığa dönüşür.",
              empathyDelta: -30,
              securityDelta: -25,
              xp: 15,
              followUpQuestion: "Mert çok zor durumda ve okul yönetimi seninle görüşecek. Şimdi ne yapmalısın?",
              followUpOptions: [
                {
                  id: "A1",
                  text: "Videoyu derhal kaldırır, sorumluluğu üstlenir, Mert'ten ve ailesinden içtenlikle özür dileyip PDR sürecine katılırım.",
                  isCorrect: true,
                  outcome:
                    "Hatanı kabul edip videoyu silmen zararın daha fazla büyümesini önledi. Empati ve sorumluluk değişimin ilk adımıdır.",
                  xpBonus: 55,
                },
                {
                  id: "A2",
                  text: "Hesabın bana ait olmadığını iddia edip suçu başkasına atarım.",
                  isCorrect: false,
                  outcome:
                    "Dijital ayak izi (IP ve cihaz kaydı) gerçeği ortaya çıkardı ve güven kaybın çok daha büyüdü.",
                  xpBonus: 5,
                },
              ],
            },
            {
              id: "B",
              text: "Videoyu silmem ama yorumları kapatırım, böylece kimse bana kızamaz.",
              isCorrect: false,
              consequence:
                "Yorumlar kapansa da video ekran kaydı alınarak okul gruplarında dolaşmaya devam etti. Mert seninle konuşmayı tamamen kesti.",
              feedback:
                "İzinsiz paylaşılan bir görüntüyü yayında tutmak kişisel verilerin ve mahremiyetin ihlalidir; yorum kapatmak mağdurun yaşadığı utancı ortadan kaldırmaz.",
              empathyDelta: -15,
              securityDelta: -10,
              xp: 25,
              followUpQuestion: "Mert'in ne kadar kırıldığını fark ettin. Bu durumu gerçekten düzeltmek için ne yaparsın?",
              followUpOptions: [
                {
                  id: "B1",
                  text: "Videoyu tamamen siler, paylaşan arkadaşlarımdan da silmelerini ister ve Mert'le yüz yüze konuşup özür dilerim.",
                  isCorrect: true,
                  outcome:
                    "Doğru karar! Paylaşımı silip arkadaşlarından da kaldırmalarını istemen dijital zararı durdurdu.",
                  xpBonus: 55,
                },
                {
                  id: "B2",
                  text: "'Amma alıngansın, şakadan anlamıyorsun' diyerek kendimi savunurum.",
                  isCorrect: false,
                  outcome:
                    "Mağduru suçlamak ('şakadan anlamıyorsun' demek) siber zorbalığın en yaygın savunma mekanizmasıdır ve empatiyi yok eder.",
                  xpBonus: 10,
                },
              ],
            },
            {
              id: "C",
              text: "Hatanın farkına varıp videoyu anında silerim, Mert'ten samimi şekilde özür dilerim ve videoyu kaydedenlerden de silmelerini isteyerek PDR öğretmeninden destek alırım.",
              isCorrect: true,
              consequence:
                "Videoyu erken sildiğin için yayılım durdu. Mert özrünü kabul etti ve birlikte dijital mahremiyet sınırları konusunda anlaştınız.",
              feedback:
                "Mükemmel farkındalık! Bir davranışın siber zorbalığa dönüştüğünü fark ettiğin an durmak, içeriği kaldırmak ve telafi etmek gerçek olgunluktur.",
              empathyDelta: 30,
              securityDelta: 25,
              xp: 120,
              followUpQuestion: "Bundan sonra sosyal medyada bir arkadaşınla ilgili paylaşım yapmadan önce hangi kuralı uygularsın?",
              followUpOptions: [
                {
                  id: "C1",
                  text: "'Bu paylaşım bana yapılsaydı ne hissederdim?' diye sorar ve mutlaka arkadaşımın açık rızasını/iznini alırım.",
                  isCorrect: true,
                  outcome:
                    "Altın Kural! Dijital empati ve açık rıza, siber zorbalığı başlamadan önleyen en güçlü bilinçtir.",
                  xpBonus: 65,
                },
                {
                  id: "C2",
                  text: "Sadece yakın arkadaşlar listemde (Close Friends) izinsiz paylaşmaya devam ederim.",
                  isCorrect: false,
                  outcome:
                    "Kapalı gruplarda yapılan izinsiz paylaşımlar da ekran görüntüsüyle dışarı sızar ve aynı derecede yaralayıcıdır.",
                  xpBonus: 10,
                },
              ],
            },
          ],
          takeaway:
            "Zorba rolü deneyimi gösterir ki: 'Sadece şakaydı' diyerek yapılan tek bir izinsiz paylaşım bile bir insanın hayatını karartabilir. Dijital empati, paylaşmadan önce düşünmektir.",
          academicReference: "Van Hee et al. (2018) & Bilgin & Bekar (2025) — Kartopu Etkisi ve Saldırgan/İfşa İçerik Farkındalığı",
        },
      ],
    };

    const roleList = fallbackPool[selectedRole];
    const available = roleList.filter((s) => !excluded.includes(s.id));
    const chosen = (available.length > 0 ? available : roleList)[0];

    return res.json({
      scenario: chosen,
      model: "zevra-simulasyon-gpt-26m",
      source: "fallback",
    });
  });

  // =========================================================================
  // 3B. SERBEST INSTAGRAM DM MESAJ YANITI API — ZEVRA Yerel Simülasyon GPT
  // Öğrencinin yazdığı her DM mesajına karşı karakterin gözünden dinamik tepki üretir
  // =========================================================================
  app.post("/api/zevra/dm-turn", async (req, res) => {
    const { role, character, title, message, turn, said } = req.body || {};
    const userMsg = typeof message === "string" ? message.trim() : "";
    if (!userMsg) {
      return res.status(400).json({ error: "Lütfen bir DM mesajı yazın." });
    }
    const zevraRes = await callZevraBridge({
      action: "dm_turn",
      role: role === "victim" || role === "bystander" || role === "harasser" ? role : "victim",
      character: typeof character === "string" ? character : "Okul Arkadaşı",
      title: typeof title === "string" ? title : "Instagram DM",
      message: userMsg,
      turn: typeof turn === "number" ? turn : 1,
      said: Array.isArray(said) ? said : [],
    });
    if (zevraRes?.ok) {
      return res.json(zevraRes);
    }
    return res.json({
      ok: true,
      senderName: typeof character === "string" ? character.split("(")[0].trim() : "Arkadaşın",
      replyText: "Mesajını gördüm... Bu konuda gerçekten ciddi misin?",
      kind: "destek",
      isCorrect: true,
      feedback: "Mesajın karşı tarafa iletildi. Sınırlarını koruyarak iletişimi sürdür.",
      empathyDelta: 15,
      securityDelta: 15,
      xp: 60,
      model: "zevra-simulasyon-gpt-26m",
      source: "fallback",
    });
  });

  // =========================================================================
  // 4. PDR REHBER ÖĞRETMEN PANELİ API (ONLY counselor or admin!)
  // =========================================================================
  app.get("/api/pdr/dashboard", (req, res) => {
    const role = getRequestRole(req);
    if (role !== "counselor" && role !== "admin") {
      return res.status(403).json({
        error: "Erişim Reddedildi: PDR paneline yalnızca rehber öğretmenler erişebilir.",
      });
    }

    const store = getStore();
    const records = Object.values(store.students).map((stu) => toPdrRecord(stu, false));
    // Sort locked & under_review first
    const priority: Record<string, number> = { locked: 0, under_review: 1, watch: 2, active: 3 };
    records.sort((a, b) => (priority[a.status] ?? 4) - (priority[b.status] ?? 4));

    return res.json({
      records,
      notifications: store.notifications,
      unreadCount: store.notifications.filter((n) => !n.isRead).length,
    });
  });

  app.post("/api/pdr/notifications/:id/read", (req, res) => {
    const role = getRequestRole(req);
    if (role !== "counselor" && role !== "admin") {
      return res.status(403).json({ error: "Yetkisiz işlem." });
    }
    const store = getStore();
    const notif = store.notifications.find((n) => n.id === req.params.id);
    if (notif) {
      notif.isRead = true;
      saveStore();
    }
    return res.json({ ok: true, notifications: store.notifications });
  });

  app.post("/api/pdr/students/:username/unlock", (req, res) => {
    const role = getRequestRole(req);
    const { counselorPin } = req.body || {};
    const validPinBypass = counselorPin === "pdr" || counselorPin === "1923";

    if (role !== "counselor" && role !== "admin" && !validPinBypass) {
      return res.status(403).json({ error: "Kilit kaldırma yetkisi yalnızca PDR öğretmenine aittir." });
    }

    const store = getStore();
    const stu = store.students[req.params.username.toLowerCase()];
    if (!stu) {
      return res.status(404).json({ error: "Öğrenci bulunamadı." });
    }

    stu.isLockedOut = false;
    stu.status = "watch";
    stu.addictionTestStatus = "watch";
    stu.dependencyProfile = "watch";
    stu.chatDependencyScore = 0;
    stu.requiresStage2Test = false;
    stu.pdrRiskLevel = "medium";
    stu.counselorActionTaken = true;
    stu.alertReason = "PDR görüşmesi tamamlandı ve kilit rehber öğretmen tarafından açıldı.";
    stu.counselorNotes.unshift(
      `${formatNow()} - PDR öğretmenince kilit kaldırıldı; öğrenci gözlem modunda devam ediyor.`
    );
    if (store.lockedDevices) {
      for (const [devKey, lockedUser] of Object.entries(store.lockedDevices)) {
        if (lockedUser.toLowerCase() === stu.username.toLowerCase()) {
          delete store.lockedDevices[devKey];
        }
      }
    }
    saveStore();

    return res.json({ ok: true, record: toPdrRecord(stu, false), user: sanitizeStudentForClient(stu) });
  });

  app.post("/api/pdr/students/:username/lock", (req, res) => {
    const role = getRequestRole(req);
    if (role !== "counselor" && role !== "admin") {
      return res.status(403).json({ error: "Yetkisiz işlem." });
    }

    const store = getStore();
    const stu = store.students[req.params.username.toLowerCase()];
    if (!stu) {
      return res.status(404).json({ error: "Öğrenci bulunamadı." });
    }

    stu.isLockedOut = true;
    stu.status = "locked";
    stu.addictionTestStatus = "failed";
    stu.dependencyProfile = "high_risk";
    stu.pdrRiskLevel = "high";
    stu.alertReason = "Rehber öğretmen tarafından koruma amaçlı sistem erişimi kilitlendi.";
    if (stu.deviceId) {
      if (!store.lockedDevices) store.lockedDevices = {};
      store.lockedDevices[stu.deviceId] = stu.username;
    }
    createNotification({
      studentUsername: stu.username,
      studentName: stu.studentName,
      severity: "high",
      type: "system_lock",
      title: "PDR Tarafından Koruma Kilidi Uygulandı",
      message: `${stu.studentName} hesabı rehber öğretmen kararıyla geçici korumaya alındı.`,
    });
    saveStore();

    return res.json({ ok: true, record: toPdrRecord(stu, false) });
  });

  app.post("/api/pdr/students/:username/notes", (req, res) => {
    const role = getRequestRole(req);
    if (role !== "counselor" && role !== "admin") {
      return res.status(403).json({ error: "Yetkisiz işlem." });
    }

    const { note } = req.body || {};
    const cleanNote = typeof note === "string" ? note.trim() : "";
    if (!cleanNote) {
      return res.status(400).json({ error: "Not içeriği boş olamaz." });
    }

    const store = getStore();
    const stu = store.students[req.params.username.toLowerCase()];
    if (!stu) {
      return res.status(404).json({ error: "Öğrenci bulunamadı." });
    }

    stu.counselorNotes.unshift(`${formatNow()} - ${cleanNote}`);
    stu.counselorActionTaken = true;
    saveStore();

    return res.json({ ok: true, record: toPdrRecord(stu, false) });
  });

  // Analyze recent DertBot chat logs for a selected student using Gemini (Counselor/Admin only)
  app.post("/api/pdr/students/:username/analyze-logs", async (req, res) => {
    const role = getRequestRole(req);
    if (role !== "counselor" && role !== "admin") {
      return res.status(403).json({
        error: "Erişim Reddedildi: Sohbet analizi yalnızca PDR öğretmenlerine açıktır.",
      });
    }

    const store = getStore();
    const stu = store.students[req.params.username.toLowerCase()];
    if (!stu) {
      return res.status(404).json({ error: "Öğrenci bulunamadı." });
    }

    const recentMessages = stu.dertbotMessages.slice(-20);
    if (recentMessages.length === 0) {
      const emptyAnalysis = buildFallbackLogAnalysis(stu);
      stu.lastLogAnalysis = emptyAnalysis;
      saveStore();
      return res.json({ ok: true, analysis: emptyAnalysis, record: toPdrRecord(stu, false) });
    }

    const formattedTranscript = recentMessages
      .map(
        (m, idx) =>
          `${idx + 1}. [${m.timestamp}] ${m.sender === "user" ? "Öğrenci" : "DertBot"}: ${m.text}`
      )
      .join("\n");

    const systemInstruction = `Sen okul Rehberlik ve Psikolojik Danışmanlık (PDR) uzmanları için çalışan klinik/eğitsel sohbet analiz asistanısın.
Görevin, bir öğrencinin (12-18 yaş ortaokul/lise) DertBot ile yaptığı son sohbet kayıtlarını analiz ederek PDR öğretmenine özlü, nesnel ve madde işaretli (bulleted) bir Türkçe özet sunmaktır.
Odak noktaların:
1. Siber zorbalık belirtileri (tehdit/şantaj, dışlama, iftira/ifşa, hakaret/saldırgan dil, cinsel taciz, ırkçılık, cinsiyetçilik vb.).
2. Duygusal sıkıntı (emotional distress), kaygı, yalnızlık, sosyal izolasyon, depresif/kendine zarar riski veya yapay zekaya sağlıksız bağlanma işaretleri.
Kesinlikle ham sohbetin tamamını kopyalama; profesyonel, net ve eyleme dönük kısa maddeler yaz.`;

    const prompt = `Öğrenci Bilgisi: ${stu.studentName} (${stu.classRoom}) | Başlangıç Bağımlılık Skoru: ${stu.addictionScore} | Sohbet Bağımlılık Skoru: ${stu.chatDependencyScore}

Son Sohbet Kayıtları (${recentMessages.length} mesaj):
${formattedTranscript}

Yukarıdaki sohbet kayıtlarını analiz et ve 3 ila 5 arası kısa, öz madde işaretli özet ile siber zorbalık ve duygusal sıkıntı bulgularını yapılandırılmış JSON olarak döndür.`;

    let analysis: PdrChatLogAnalysis | null = null;

    if (store.settings.aiProvider === "gemini-2.5-flash" && ai) {
      const result = await generateWithFallback({
        models: ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-latest"],
        contents: prompt,
        systemInstruction,
        responseMimeType: "application/json",
        thinkingLevel: ThinkingLevel.LOW,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            bulletPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Son sohbet kayıtlarının 3-5 adet kısa, öz Türkçe madde işaretli özeti.",
            },
            cyberbullyingSignals: {
              type: Type.OBJECT,
              properties: {
                detected: { type: Type.BOOLEAN },
                category: {
                  type: Type.STRING,
                  description:
                    "Nötr, Irkçılık, Cinsiyetçilik, Saldırgan Dil, Tehdit/Şantaj, Dışlama, İftira/İfşa veya Cinsel Taciz değerlerinden biri.",
                },
                evidenceSummary: {
                  type: Type.STRING,
                  description: "Tespit edilen siber zorbalık belirtilerinin kısa özeti.",
                },
              },
              required: ["detected", "category", "evidenceSummary"],
            },
            emotionalDistressSignals: {
              type: Type.OBJECT,
              properties: {
                level: {
                  type: Type.STRING,
                  description: "normal, moderate, high veya critical değerlerinden biri.",
                },
                indicators: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Gözlemlenen duygusal sıkıntı veya AI bağlanma göstergeleri.",
                },
                summary: {
                  type: Type.STRING,
                  description: "Duygusal durum hakkında 1-2 cümlelik net PDR değerlendirmesi.",
                },
              },
              required: ["level", "indicators", "summary"],
            },
            recommendedAction: {
              type: Type.STRING,
              description: "PDR öğretmeni için önerilen sonraki somut adım (1-2 cümle).",
            },
          },
          required: [
            "bulletPoints",
            "cyberbullyingSignals",
            "emotionalDistressSignals",
            "recommendedAction",
          ],
        },
      });

      if (result?.text) {
        try {
          const parsed = JSON.parse(result.text.trim());
          const validCategories: CyberbullyingCategory[] = [
            "Nötr",
            "Irkçılık",
            "Cinsiyetçilik",
            "Saldırgan Dil",
            "Tehdit/Şantaj",
            "Dışlama",
            "İftira/İfşa",
            "Cinsel Taciz",
          ];
          const rawCategory = parsed?.cyberbullyingSignals?.category;
          const safeCategory: CyberbullyingCategory = validCategories.includes(rawCategory)
            ? rawCategory
            : stu.cyberAnalysis.dominantCategory;

          const validLevels = ["normal", "moderate", "high", "critical"] as const;
          const rawLevel = parsed?.emotionalDistressSignals?.level;
          const safeLevel = validLevels.includes(rawLevel) ? rawLevel : "normal";

          analysis = {
            bulletPoints:
              Array.isArray(parsed?.bulletPoints) && parsed.bulletPoints.length > 0
                ? parsed.bulletPoints.slice(0, 5)
                : [stu.dertbotSummary],
            cyberbullyingSignals: {
              detected: Boolean(parsed?.cyberbullyingSignals?.detected),
              category: safeCategory,
              evidenceSummary:
                parsed?.cyberbullyingSignals?.evidenceSummary ||
                "Siber zorbalık taraması tamamlandı.",
            },
            emotionalDistressSignals: {
              level: safeLevel,
              indicators: Array.isArray(parsed?.emotionalDistressSignals?.indicators)
                ? parsed.emotionalDistressSignals.indicators.slice(0, 5)
                : [],
              summary:
                parsed?.emotionalDistressSignals?.summary ||
                "Duygusal durum değerlendirmesi tamamlandı.",
            },
            recommendedAction:
              parsed?.recommendedAction ||
              "Öğrenci durumu düzenli rehberlik takibinde izlenmelidir.",
            analyzedMessageCount: stu.dertbotMessages.length,
            analyzedAt: formatNow(),
            model: result.model,
            source: "gemini",
          };
        } catch (parseErr) {
          console.warn("[PDR Analyze] JSON parse hatası, yedek analiz üretiliyor:", parseErr);
        }
      }
    }

    if (!analysis) {
      analysis = buildFallbackLogAnalysis(stu);
    }

    stu.lastLogAnalysis = analysis;
    saveStore();

    return res.json({
      ok: true,
      analysis,
      record: toPdrRecord(stu, false),
    });
  });

  // =========================================================================
  // 5. ÖZEL YÖNETİCİ KONTROL PANELİ API (PDR DIŞI — ONLY admin!)
  // =========================================================================
  app.get("/api/admin/overview", (req, res) => {
    const role = getRequestRole(req);
    if (role !== "admin") {
      return res.status(403).json({
        error: "Erişim Reddedildi: Bu özel kontrol paneli yalnızca proje yöneticilerine açıktır.",
      });
    }

    const store = getStore();
    const students = Object.values(store.students).map((stu) => toPdrRecord(stu, true));
    const counselors = Object.values(store.counselors).map(({ password: _p, ...rest }) => rest);

    // Compute scientific classification stats
    const categoryCounts: Record<string, number> = {};
    for (const s of Object.values(store.students)) {
      const cat = s.cyberAnalysis.dominantCategory || "Nötr";
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    }

    return res.json({
      students,
      counselors,
      notifications: store.notifications,
      settings: store.settings,
      analytics: {
        totalStudents: students.length,
        lockedCount: students.filter((s) => s.status === "locked").length,
        watchCount: students.filter((s) => s.dependencyProfile === "watch").length,
        unreadAlerts: store.notifications.filter((n) => !n.isRead).length,
        categoryCounts,
      },
    });
  });

  app.patch("/api/admin/settings", (req, res) => {
    const role = getRequestRole(req);
    if (role !== "admin") {
      return res.status(403).json({ error: "Yetkisiz işlem." });
    }

    const store = getStore();
    const updates = req.body || {};
    store.settings = {
      ...store.settings,
      ...(updates.aiProvider === "gemini-2.5-flash" || updates.aiProvider === "custom-trained-model"
        ? { aiProvider: updates.aiProvider }
        : {}),
      ...(typeof updates.customModelEndpoint === "string"
        ? { customModelEndpoint: updates.customModelEndpoint }
        : {}),
      ...(typeof updates.customModelNotes === "string"
        ? { customModelNotes: updates.customModelNotes }
        : {}),
      ...(typeof updates.stage1WatchThreshold === "number"
        ? { stage1WatchThreshold: updates.stage1WatchThreshold }
        : {}),
      ...(typeof updates.stage1FailThreshold === "number"
        ? { stage1FailThreshold: updates.stage1FailThreshold }
        : {}),
      ...(typeof updates.chatTriggerStage2Threshold === "number"
        ? { chatTriggerStage2Threshold: updates.chatTriggerStage2Threshold }
        : {}),
      ...(typeof updates.stage2FailThreshold === "number"
        ? { stage2FailThreshold: updates.stage2FailThreshold }
        : {}),
      ...(typeof updates.strictAntiAttachmentForWatch === "boolean"
        ? { strictAntiAttachmentForWatch: updates.strictAntiAttachmentForWatch }
        : {}),
    };

    saveStore();
    return res.json({ ok: true, settings: store.settings });
  });

  app.post("/api/admin/students/:username/action", (req, res) => {
    const role = getRequestRole(req);
    if (role !== "admin") {
      return res.status(403).json({ error: "Yetkisiz işlem." });
    }

    const { action } = req.body || {};
    const store = getStore();
    const stu = store.students[req.params.username.toLowerCase()];
    if (!stu) {
      return res.status(404).json({ error: "Öğrenci bulunamadı." });
    }

    if (action === "unlock") {
      stu.isLockedOut = false;
      stu.status = "active";
      stu.addictionTestStatus = "passed";
      stu.dependencyProfile = "healthy";
      stu.chatDependencyScore = 0;
      stu.requiresStage2Test = false;
      stu.pdrRiskLevel = "low";
      stu.alertReason = "Yönetici tarafından sistem kilidi kaldırıldı ve profil sıfırlandı.";
      if (store.lockedDevices) {
        for (const [devKey, lockedUser] of Object.entries(store.lockedDevices)) {
          if (lockedUser.toLowerCase() === stu.username.toLowerCase()) {
            delete store.lockedDevices[devKey];
          }
        }
      }
    } else if (action === "lock") {
      stu.isLockedOut = true;
      stu.status = "locked";
      stu.addictionTestStatus = "failed";
      stu.dependencyProfile = "high_risk";
      stu.pdrRiskLevel = "high";
      stu.alertReason = "Yönetici tarafından manuel güvenlik kilidi uygulandı.";
      if (stu.deviceId) {
        if (!store.lockedDevices) store.lockedDevices = {};
        store.lockedDevices[stu.deviceId] = stu.username;
      }
    } else if (action === "trigger_stage2") {
      stu.requiresStage2Test = true;
      stu.status = "under_review";
      stu.pdrRiskLevel = "medium";
      stu.alertReason = "Yönetici tarafından 2. aşama bağımlılık testi manuel tetiklendi.";
    } else if (action === "set_watch") {
      stu.isLockedOut = false;
      stu.status = "watch";
      stu.addictionTestStatus = "watch";
      stu.dependencyProfile = "watch";
      stu.pdrRiskLevel = "medium";
      stu.alertReason = "Yönetici tarafından DertBot Anti-Bağımlılık Gözlem Moduna alındı.";
      if (store.lockedDevices) {
        for (const [devKey, lockedUser] of Object.entries(store.lockedDevices)) {
          if (lockedUser.toLowerCase() === stu.username.toLowerCase()) {
            delete store.lockedDevices[devKey];
          }
        }
      }
    }

    saveStore();
    return res.json({ ok: true, record: toPdrRecord(stu, true) });
  });

  // =========================================================================
  // 6. PROJE ZIP DIŞA AKTARMA (Antigravity / Yerel Kurulum İçin)
  // =========================================================================
  app.get("/api/export/cypers-project.zip", async (_req, res) => {
    try {
      const rootDir = process.cwd();
      const zip = new JSZip();
      const rootFolder = zip.folder("cypers") || zip;

      const excludedDirs = new Set(["node_modules", "dist", ".git", ".aistudio"]);
      const excludedFiles = new Set([".cypers-data.json", ".DS_Store"]);

      const addDirectoryToZip = (currentDir: string, relBase: string) => {
        const entries = fs.readdirSync(currentDir, { withFileTypes: true });
        for (const entry of entries) {
          const name = entry.name;
          if (entry.isDirectory()) {
            if (excludedDirs.has(name)) continue;
            const nextRel = relBase ? `${relBase}/${name}` : name;
            addDirectoryToZip(path.join(currentDir, name), nextRel);
          } else if (entry.isFile()) {
            if (excludedFiles.has(name)) continue;
            // Never expose .env or secret files; keep .env.example
            if (name === ".env" || (name.startsWith(".env.") && name !== ".env.example")) continue;
            const fullPath = path.join(currentDir, name);
            const relPath = relBase ? `${relBase}/${name}` : name;
            rootFolder.file(relPath, fs.readFileSync(fullPath));
          }
        }
      };

      addDirectoryToZip(rootDir, "");

      const zipBuffer = await zip.generateAsync({
        type: "nodebuffer",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      });

      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", 'attachment; filename="cypers-project.zip"');
      res.setHeader("Content-Length", String(zipBuffer.length));
      return res.send(zipBuffer);
    } catch (err) {
      console.error("[Export ZIP] Oluşturma hatası:", err);
      return res.status(500).json({ error: "ZIP arşivi oluşturulurken hata oluştu." });
    }
  });

  // Vite middleware for development vs static build for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        watch: {
          ignored: ["**/.cypers-data.json"],
        },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[CYPERS] Sunucu hazır: http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Sunucu başlatma hatası:", err);
  process.exit(1);
});
