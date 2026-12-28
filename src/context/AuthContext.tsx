import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { BRANDING } from '../config/branding.ts';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase.ts';
import { clampStr, isSafeUrl } from '../lib/validation.ts';
import type { UserPrivateInfo, UserProfile, UserRole } from '../types/domain.ts';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  privateInfo: UserPrivateInfo | null;
  role: UserRole;
  authReady: boolean;
  authModalOpen: boolean;
  authError: string | null;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updateProfileSettings: (updates: {
    displayName: string;
    bio: string;
    favoriteUniverse: string;
    spoilerFilter: boolean;
    digestEnabled: boolean;
  }) => Promise<void>;
  isStaff: boolean;
  isOwner: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateInfo | null>(null);
  const [role, setRole] = useState<UserRole>('reader');
  const [authReady, setAuthReady] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    void testConnection();
  }, []);

  const syncUserRecord = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    const isVerifiedOwner =
      firebaseUser.emailVerified &&
      firebaseUser.email?.toLowerCase() === BRANDING.ownerEmail.toLowerCase();

    try {
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        const safePhoto = isSafeUrl(firebaseUser.photoURL) ? firebaseUser.photoURL! : '';
        const newProfile = {
          uid,
          displayName: clampStr(firebaseUser.displayName || 'Reader', 80),
          photoURL: safePhoto,
          bio: '',
          favoriteUniverse: 'Marvel Comics',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (firebaseUser.emailVerified) {
          await setDoc(userRef, newProfile);
        }
        setProfile({
          ...newProfile,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      } else {
        setProfile(userSnap.data() as UserProfile);
      }
    } catch (error) {
      console.warn('Could not sync public profile:', error);
    }

    try {
      const privRef = doc(db, 'users', uid, 'private', 'info');
      const privSnap = await getDoc(privRef);
      if (!privSnap.exists() && firebaseUser.emailVerified && firebaseUser.email) {
        const newPriv = {
          uid,
          email: clampStr(firebaseUser.email, 160),
          spoilerFilter: false,
          digestEnabled: true,
          updatedAt: serverTimestamp(),
        };
        await setDoc(privRef, newPriv);
        setPrivateInfo({
          ...newPriv,
          updatedAt: new Date().toISOString(),
        });
      } else if (privSnap.exists()) {
        setPrivateInfo(privSnap.data() as UserPrivateInfo);
      }
    } catch (error) {
      console.warn('Could not sync private preferences:', error);
    }

    if (isVerifiedOwner) {
      setRole('owner');
      return;
    }

    try {
      const roleRef = doc(db, 'roles', uid);
      const roleSnap = await getDoc(roleRef);
      if (roleSnap.exists()) {
        const data = roleSnap.data() as { role?: string };
        setRole(data.role === 'owner' ? 'owner' : data.role === 'editor' ? 'editor' : 'reader');
      } else {
        setRole('reader');
      }
    } catch {
      setRole('reader');
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await syncUserRecord(firebaseUser);
      } else {
        setProfile(null);
        setPrivateInfo(null);
        setRole('reader');
      }
      setAuthReady(true);
    });
    return unsub;
  }, [syncUserRecord]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to complete sign-in. Please try again.';
      setAuthError(message);
    }
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setRole('reader');
    setProfile(null);
    setPrivateInfo(null);
  }, []);

  const updateProfileSettings = useCallback(
    async (updates: {
      displayName: string;
      bio: string;
      favoriteUniverse: string;
      spoilerFilter: boolean;
      digestEnabled: boolean;
    }) => {
      if (!user) return;
      const uid = user.uid;
      try {
        await updateDoc(doc(db, 'users', uid), {
          displayName: clampStr(updates.displayName || 'Reader', 80),
          bio: clampStr(updates.bio, 400),
          favoriteUniverse: clampStr(updates.favoriteUniverse, 60),
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                displayName: clampStr(updates.displayName || 'Reader', 80),
                bio: clampStr(updates.bio, 400),
                favoriteUniverse: clampStr(updates.favoriteUniverse, 60),
              }
            : prev
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }

      if (user.email) {
        try {
          await setDoc(
            doc(db, 'users', uid, 'private', 'info'),
            {
              uid,
              email: clampStr(user.email, 160),
              spoilerFilter: updates.spoilerFilter,
              digestEnabled: updates.digestEnabled,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
          setPrivateInfo({
            uid,
            email: clampStr(user.email, 160),
            spoilerFilter: updates.spoilerFilter,
            digestEnabled: updates.digestEnabled,
            updatedAt: new Date().toISOString(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${uid}/private/info`);
        }
      }
    },
    [user]
  );

  const isOwner = role === 'owner';
  const isStaff = role === 'owner' || role === 'editor';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        privateInfo,
        role,
        authReady,
        authModalOpen,
        authError,
        openAuthModal: () => {
          setAuthError(null);
          setAuthModalOpen(true);
        },
        closeAuthModal: () => setAuthModalOpen(false),
        signInWithGoogle,
        signOut,
        updateProfileSettings,
        isStaff,
        isOwner,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
