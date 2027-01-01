export type UserRole = 'student' | 'counselor' | 'admin';

export type DependencyProfile = 'healthy' | 'watch' | 'high_risk';

export type CyberbullyingCategory =
  | 'Nötr'
  | 'Irkçılık'
  | 'Cinsiyetçilik'
  | 'Saldırgan Dil'
  | 'Tehdit/Şantaj'
  | 'Dışlama'
  | 'İftira/İfşa'
  | 'Cinsel Taciz';

export type SeverityLevel = 'none' | 'low' | 'medium' | 'high';

export type ParticipantRole =
  | 'none'
  | 'victim'
  | 'bystander_defender'
  | 'bystander_assistant'
  | 'harasser';

export type NavigationTab =
  | 'landing'
  | 'login'
  | 'register'
  | 'home'
  | 'scenarios'
  | 'vent'
  | 'cozumbot'
  | 'leagues'
  | 'badges'
  | 'profile'
  | 'create-scenario'
  | 'academic-sources'
  | 'daily-streak'
  | 'addiction-test'
  | 'locked-screen'
  | 'pdr-panel'
  | 'admin-panel';

export type SimulationRole = 'victim' | 'bystander' | 'harasser';

export interface CozumBotRiskTierPlan {
  level: 'low' | 'medium' | 'high';
  title: string;
  badgeText: string;
  summary: string;
  immediateActions: string[];
  ageGuidance12_18: string;
  supportChannel: string;
  checklist: string[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  tier: 'bronze' | 'silver' | 'gold' | 'special';
  category: string;
  unlockedDate?: string;
}

export interface DertBotMessageRecord {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  cyberCategory?: CyberbullyingCategory;
  severity?: SeverityLevel;
  participantRole?: ParticipantRole;
  attachmentSignal?: number;
}

export interface CyberbullyingAnalysisSummary {
  dominantCategory: CyberbullyingCategory;
  highestSeverity: SeverityLevel;
  detectedRole: ParticipantRole;
  mentalHealthRisk: 'normal' | 'distress' | 'critical';
  lastUpdated: string;
}

export interface UserProfile {
  id?: string;
  role?: UserRole;
  username: string;
  email?: string;
  displayName?: string;
  league: string;
  xp: number;
  xpForNextLevel: number;
  streakDays: number;
  level: number;
  badges: Badge[];
  joinDate: string;
  // Bağımlılık & PDR Takip Alanları
  addictionTestStatus: 'pending' | 'passed' | 'watch' | 'failed';
  dependencyProfile: DependencyProfile;
  isLockedOut: boolean;
  addictionScore: number;
  chatDependencyScore?: number;
  requiresStage2Test?: boolean;
  stage2CompletedCount?: number;
  lastTestDate?: string;
  pdrRiskLevel: 'low' | 'medium' | 'high';
  counselorNotes?: string[];
  schoolName?: string;
  counselorTeacher?: string;
  dertbotSummary?: string;
  cyberAnalysis?: CyberbullyingAnalysisSummary;
}

export interface AddictionQuestion {
  id: number;
  text: string;
  subtext?: string;
  options: {
    label: string;
    points: number; // 0 (Güvenli/Sağlıklı) -> 3 (Yüksek Bağımlılık Riski)
  }[];
}

export interface PdrNotification {
  id: string;
  studentUsername: string;
  studentName: string;
  severity: 'medium' | 'high' | 'critical';
  type: 'cyberbullying' | 'mental_health' | 'ai_dependency' | 'system_lock';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
}

export interface PdrChatLogAnalysis {
  bulletPoints: string[];
  cyberbullyingSignals: {
    detected: boolean;
    category: CyberbullyingCategory;
    evidenceSummary: string;
  };
  emotionalDistressSignals: {
    level: 'normal' | 'moderate' | 'high' | 'critical';
    indicators: string[];
    summary: string;
  };
  recommendedAction: string;
  analyzedMessageCount: number;
  analyzedAt: string;
  model: string;
  source: 'gemini' | 'fallback';
}

export interface StudentPdrRecord {
  id: string;
  username: string;
  email?: string;
  studentName: string;
  schoolNumber: string;
  classRoom: string;
  testDate: string;
  score: number;
  chatDependencyScore: number;
  status: 'locked' | 'active' | 'under_review' | 'watch';
  dependencyProfile: DependencyProfile;
  requiresStage2Test: boolean;
  stage2CompletedCount: number;
  riskLevel: 'low' | 'medium' | 'high';
  aiAttachmentRisk: string;
  alertReason: string;
  counselorActionTaken: boolean;
  counselorNotes: string[];
  dertbotSummary: string;
  dertbotMessagesCount: number;
  dertbotMessages?: DertBotMessageRecord[];
  lastLogAnalysis?: PdrChatLogAnalysis;
  cyberAnalysis: CyberbullyingAnalysisSummary;
  digitalReportCard: {
    cyberAwareness: number; // 0 - 100
    empathyScore: number;
    resilienceScore: number;
    screenBalanceScore: number;
  };
}

export interface CounselorAccount {
  id: string;
  username: string;
  fullName: string;
  schoolName: string;
  title: string;
  activeAlertsHandled: number;
}

export interface AdminSystemSettings {
  aiProvider: 'gemini-2.5-flash' | 'custom-trained-model';
  customModelEndpoint: string;
  customModelNotes: string;
  stage1WatchThreshold: number;
  stage1FailThreshold: number;
  chatTriggerStage2Threshold: number;
  stage2FailThreshold: number;
  strictAntiAttachmentForWatch: boolean;
}

export interface FeatureCardData {
  id: string;
  title: string;
  shortDesc: string;
  category: string;
  accent: 'purple' | 'blue' | 'green' | 'amber' | 'indigo' | 'rose';
  icon: string;
  targetTab: NavigationTab;
  tag: string;
  teaserText: string;
}
