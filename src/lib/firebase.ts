import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { Badge, UserProfile } from '../types';

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

// CRITICAL: Initialize Firestore with the provisioned firestoreDatabaseId
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Test connection to Firestore as mandated by Firebase Skill
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client offline or connecting...');
    }
  }
}
testConnection();

// Skill requirement: OperationType & FirestoreErrorInfo
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Username validation and normalization rules:
 * - 3-20 characters
 * - Only letters, numbers, dot, and underscore
 * - Case-insensitive: normalized to lowercase for uniqueness checks
 */
export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function isValidUsername(username: string): { valid: boolean; error?: string } {
  const trimmed = username.trim();
  if (trimmed.length < 3) {
    return { valid: false, error: 'Kullanıcı adı en az 3 karakter olmalıdır.' };
  }
  if (trimmed.length > 20) {
    return { valid: false, error: 'Kullanıcı adı en fazla 20 karakter olabilir.' };
  }
  const regex = /^[a-zA-Z0-9._]+$/;
  if (!regex.test(trimmed)) {
    return {
      valid: false,
      error: 'Kullanıcı adı sadece harf, rakam, nokta (.) ve alt çizgi (_) içerebilir.',
    };
  }
  return { valid: true };
}

/**
 * Internal email conversion for Firebase Auth
 * Format: {username_normalized}@users.cypers.app
 * This is hidden from users; users interact solely via their username.
 */
export function usernameToInternalEmail(username: string): string {
  const norm = normalizeUsername(username);
  return `${norm}@users.cypers.app`;
}

// Initial default badges for new users
export const defaultBadges: Badge[] = [
  {
    id: 'b1',
    name: 'İlk Adım Kalkanı',
    description: 'CYPERS dünyasına ilk girişini yaptın ve dijital güvenliğin temellerini atmaya başladın.',
    icon: 'ShieldCheck',
    unlocked: true,
    tier: 'bronze',
    category: 'Başlangıç',
    unlockedDate: 'Bugün',
  },
  {
    id: 'b2',
    name: 'Nazik Klavye',
    description: 'Yorumlarda ve mesajlarda saygılı bir dil kullanarak örnek bir dijital vatandaş oldun.',
    icon: 'HeartHandshake',
    unlocked: true,
    tier: 'bronze',
    category: 'Topluluk',
    unlockedDate: 'Bugün',
  },
  {
    id: 'b3',
    name: 'Siber Dedektif',
    description: 'Sahte profilleri ve şüpheli siber zorbalık girişimlerini ilk bakışta tespit et.',
    icon: 'SearchCheck',
    unlocked: false,
    tier: 'silver',
    category: 'Farkındalık',
  },
  {
    id: 'b4',
    name: 'Zorba Savar',
    description: 'Siber zorbalığa uğrayan bir arkadaşını doğru adımlarla destekle ve ihbar et.',
    icon: 'Zap',
    unlocked: false,
    tier: 'silver',
    category: 'Müdahale',
  },
  {
    id: 'b5',
    name: 'Ateşli Seri Ustası',
    description: 'Günde en az bir siber farkındalık görevini tamamlayarak 7 günlük seri yakala.',
    icon: 'Flame',
    unlocked: false,
    tier: 'gold',
    category: 'Süreklilik',
  },
  {
    id: 'b6',
    name: 'Dijital Muhafız',
    description: 'Tüm senaryoları başarıyla tamamla ve Altın Lige yüksel.',
    icon: 'Award',
    unlocked: false,
    tier: 'special',
    category: 'Şampiyonluk',
  },
];

export interface FirestoreUserData {
  uid: string;
  username: string;
  usernameNormalized: string;
  displayName: string;
  avatar: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  cyPoints: number;
  badgesCount: number;
  completedMissions: number;
  rank: string;
  league: string;
  streakDays: number;
  createdAt: Timestamp | any;
  updatedAt: Timestamp | any;
}

export interface FirestoreProgressData {
  currentWorldId: string;
  completedNodes: string[];
  worldProgress: Record<string, number>;
  stats: Record<string, any>;
  inventory: string[];
  lastPlayedAt: Timestamp | any;
}

/**
 * Checks if a normalized username is already taken.
 */
export async function isUsernameTaken(normalizedUsername: string): Promise<boolean> {
  const path = `usernames/${normalizedUsername}`;
  try {
    const docSnap = await getDoc(doc(db, 'usernames', normalizedUsername));
    return docSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Maps a Firestore user doc and progress to UserProfile interface
 */
export function mapFirestoreToUserProfile(
  userData: FirestoreUserData,
  progressData?: FirestoreProgressData | null
): UserProfile {
  // Convert createdAt date to friendly string
  let joinDate = 'Eylül 2026';
  if (userData.createdAt?.toDate) {
    const date = userData.createdAt.toDate();
    const months = [
      'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
      'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
    ];
    joinDate = `${months[date.getMonth()]} ${date.getFullYear()}`;
  }

  // Determine unlocked badges based on user stats and progress
  const completedNodes = progressData?.completedNodes || [];
  const hasCompletedQuest = completedNodes.length > 1;

  const badges = defaultBadges.map((b) => {
    if (b.id === 'b1' || b.id === 'b2') return { ...b, unlocked: true };
    if (b.id === 'b4' && (hasCompletedQuest || userData.completedMissions > 0)) {
      return { ...b, unlocked: true, unlockedDate: 'Bugün' };
    }
    if (b.id === 'b3' && userData.level >= 2) {
      return { ...b, unlocked: true, unlockedDate: 'Bugün' };
    }
    return b;
  });

  return {
    username: userData.username,
    league: userData.league || 'Bronz',
    xp: userData.xp || 0,
    xpForNextLevel: userData.nextLevelXp || 1000,
    streakDays: userData.streakDays || 1,
    level: userData.level || 1,
    badges,
    joinDate,
    addictionTestStatus: 'passed',
    dependencyProfile: 'healthy',
    isLockedOut: false,
    addictionScore: 0,
    pdrRiskLevel: 'low',
  };
}
