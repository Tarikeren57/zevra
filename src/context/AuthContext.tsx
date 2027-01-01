import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  auth,
  db,
  normalizeUsername,
  isValidUsername,
  usernameToInternalEmail,
  isUsernameTaken,
  FirestoreUserData,
  FirestoreProgressData,
  mapFirestoreToUserProfile,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { UserProfile } from '../types';
import { initialUserProfile } from '../data/mockData';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userData: FirestoreUserData | null;
  progressData: FirestoreProgressData | null;
  userProfile: UserProfile;
  isLoggedIn: boolean;
  isLoading: boolean;
  authError: string | null;
  setAuthError: (error: string | null) => void;
  registerWithUsername: (username: string, password: string, passwordConfirm: string) => Promise<boolean>;
  loginWithUsername: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  addXpAndProgress: (additionalXp: number, missionId?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<FirestoreUserData | null>(null);
  const [progressData, setProgressData] = useState<FirestoreProgressData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Derived UserProfile for components that expect the standard UserProfile shape
  const userProfile: UserProfile = userData
    ? mapFirestoreToUserProfile(userData, progressData)
    : initialUserProfile;

  // Listen to Firebase Auth state
  useEffect(() => {
    let unsubscribeUserDoc: (() => void) | null = null;
    let unsubscribeProgressDoc: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      // Clean up previous Firestore listeners if any
      if (unsubscribeUserDoc) {
        unsubscribeUserDoc();
        unsubscribeUserDoc = null;
      }
      if (unsubscribeProgressDoc) {
        unsubscribeProgressDoc();
        unsubscribeProgressDoc = null;
      }

      if (firebaseUser) {
        setCurrentUser(firebaseUser);
        const userDocPath = `users/${firebaseUser.uid}`;
        const progressDocPath = `users/${firebaseUser.uid}/progress/main`;

        // Realtime listener for users/{uid}
        unsubscribeUserDoc = onSnapshot(
          doc(db, 'users', firebaseUser.uid),
          (snapshot) => {
            if (snapshot.exists()) {
              setUserData(snapshot.data() as FirestoreUserData);
            }
            setIsLoading(false);
          },
          (error) => {
            setIsLoading(false);
            handleFirestoreError(error, OperationType.GET, userDocPath);
          }
        );

        // Realtime listener for users/{uid}/progress/main
        unsubscribeProgressDoc = onSnapshot(
          doc(db, 'users', firebaseUser.uid, 'progress', 'main'),
          (snapshot) => {
            if (snapshot.exists()) {
              setProgressData(snapshot.data() as FirestoreProgressData);
            }
          },
          (error) => {
            handleFirestoreError(error, OperationType.GET, progressDocPath);
          }
        );
      } else {
        setCurrentUser(null);
        setUserData(null);
        setProgressData(null);
        setIsLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeUserDoc) unsubscribeUserDoc();
      if (unsubscribeProgressDoc) unsubscribeProgressDoc();
    };
  }, []);

  // Register with username and password only
  const registerWithUsername = async (
    usernameInput: string,
    passwordInput: string,
    passwordConfirmInput: string
  ): Promise<boolean> => {
    setAuthError(null);

    const cleanUsername = usernameInput.trim();
    const validation = isValidUsername(cleanUsername);
    if (!validation.valid) {
      setAuthError(validation.error || 'Geçersiz kullanıcı adı.');
      return false;
    }

    if (!passwordInput) {
      setAuthError('Lütfen bir şifre belirle.');
      return false;
    }

    if (passwordInput.length < 6) {
      setAuthError('Şifre en az 6 karakter olmalıdır.');
      return false;
    }

    if (passwordInput !== passwordConfirmInput) {
      setAuthError('Şifreler birbiriyle eşleşmiyor.');
      return false;
    }

    const normalized = normalizeUsername(cleanUsername);

    try {
      // 1. Pre-check if username is taken
      const taken = await isUsernameTaken(normalized);
      if (taken) {
        setAuthError('Bu kullanıcı adı zaten kullanılıyor.');
        return false;
      }

      // 2. Create Firebase Auth user with internal format
      const internalEmail = usernameToInternalEmail(cleanUsername);
      const userCred = await createUserWithEmailAndPassword(auth, internalEmail, passwordInput);
      const uid = userCred.user.uid;

      // 3. Atomically write usernames/{normalized}, users/{uid}, users/{uid}/progress/main
      try {
        await runTransaction(db, async (transaction) => {
          const usernameRef = doc(db, 'usernames', normalized);
          const usernameDoc = await transaction.get(usernameRef);
          if (usernameDoc.exists()) {
            throw new Error('USERNAME_TAKEN');
          }

          const userRef = doc(db, 'users', uid);
          const progressRef = doc(db, 'users', uid, 'progress', 'main');

          transaction.set(usernameRef, {
            uid,
            username: cleanUsername,
            createdAt: serverTimestamp(),
          });

          transaction.set(userRef, {
            uid,
            username: cleanUsername,
            usernameNormalized: normalized,
            displayName: cleanUsername,
            avatar: 'cyber-shield',
            level: 1,
            xp: 0,
            nextLevelXp: 1000,
            cyPoints: 100,
            badgesCount: 2,
            completedMissions: 0,
            rank: 'Çaylak Muhafız',
            league: 'Bronz',
            streakDays: 1,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          transaction.set(progressRef, {
            currentWorldId: 'cyber-city',
            completedNodes: ['node-1'],
            worldProgress: { 'cyber-city': 1 },
            stats: { shieldLevel: 1, empathyScore: 100 },
            inventory: ['shield-starter'],
            lastPlayedAt: serverTimestamp(),
          });
        });
        return true;
      } catch (txError: any) {
        // Rollback Auth user if transaction fails
        try {
          await userCred.user.delete();
        } catch (_) {}

        if (txError?.message === 'USERNAME_TAKEN') {
          setAuthError('Bu kullanıcı adı zaten kullanılıyor.');
          return false;
        }
        handleFirestoreError(txError, OperationType.WRITE, `users/${uid}`);
      }
    } catch (error: any) {
      if (error?.code === 'auth/email-already-in-use') {
        setAuthError('Bu kullanıcı adı zaten kullanılıyor.');
      } else if (error?.code === 'auth/weak-password') {
        setAuthError('Şifre çok zayıf. En az 6 karakter kullanmalısın.');
      } else if (error?.code === 'auth/invalid-email') {
        setAuthError('Kullanıcı adı geçerli karakterler içermelidir.');
      } else {
        setAuthError(error?.message || 'Kayıt sırasında bir hata oluştu.');
      }
      return false;
    }

    return false;
  };

  // Login with username and password
  const loginWithUsername = async (
    usernameInput: string,
    passwordInput: string
  ): Promise<boolean> => {
    setAuthError(null);

    const cleanUsername = usernameInput.trim();
    if (!cleanUsername) {
      setAuthError('Lütfen kullanıcı adını gir.');
      return false;
    }

    if (!passwordInput) {
      setAuthError('Lütfen şifreni gir.');
      return false;
    }

    const internalEmail = usernameToInternalEmail(cleanUsername);

    try {
      await signInWithEmailAndPassword(auth, internalEmail, passwordInput);
      return true;
    } catch (error: any) {
      if (
        error?.code === 'auth/invalid-credential' ||
        error?.code === 'auth/user-not-found' ||
        error?.code === 'auth/wrong-password' ||
        error?.code === 'auth/invalid-email'
      ) {
        setAuthError('Kullanıcı adı veya şifre hatalı.');
      } else if (error?.code === 'auth/too-many-requests') {
        setAuthError('Çok fazla başarısız deneme yapıldı. Lütfen biraz bekleyin.');
      } else {
        setAuthError('Giriş yapılırken bir sorun oluştu. Lütfen tekrar deneyin.');
      }
      return false;
    }
  };

  // Sign out
  const logout = async (): Promise<void> => {
    try {
      await signOut(auth);
      setUserData(null);
      setProgressData(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Add XP and advance progress in Firestore
  const addXpAndProgress = async (additionalXp: number, missionId?: string): Promise<void> => {
    if (!currentUser || !userData) return;

    const userDocRef = doc(db, 'users', currentUser.uid);
    const progressDocRef = doc(db, 'users', currentUser.uid, 'progress', 'main');

    const newXp = (userData.xp || 0) + additionalXp;
    let newLevel = userData.level || 1;
    let newLeague = userData.league || 'Bronz';
    let newXpGoal = userData.nextLevelXp || 1000;
    let newRank = userData.rank || 'Çaylak Muhafız';

    if (newXp >= newXpGoal) {
      newLevel += 1;
      newLeague = newLevel >= 3 ? 'Altın' : 'Gümüş';
      newXpGoal += 1000;
      newRank = newLevel >= 3 ? 'Siber Şampiyon' : 'Kıdemli Muhafız';
    }

    const completedMissions = (userData.completedMissions || 0) + 1;
    const cyPoints = (userData.cyPoints || 0) + Math.round(additionalXp / 2);

    try {
      await updateDoc(userDocRef, {
        xp: newXp,
        level: newLevel,
        league: newLeague,
        nextLevelXp: newXpGoal,
        rank: newRank,
        completedMissions,
        cyPoints,
        updatedAt: serverTimestamp(),
      });

      const currentCompletedNodes = progressData?.completedNodes || ['node-1'];
      const updatedNodes = missionId && !currentCompletedNodes.includes(missionId)
        ? [...currentCompletedNodes, missionId]
        : currentCompletedNodes;

      await updateDoc(progressDocRef, {
        completedNodes: updatedNodes,
        lastPlayedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${currentUser.uid}`);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userData,
        progressData,
        userProfile,
        isLoggedIn: !!currentUser,
        isLoading,
        authError,
        setAuthError,
        registerWithUsername,
        loginWithUsername,
        logout,
        addXpAndProgress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
