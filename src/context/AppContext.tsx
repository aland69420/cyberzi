import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type { Language, LearningLevel, ProgressState, ThemeMode } from '../types/core';

const STORAGE_KEYS = {
  lang: 'cyberzi_lang_v1',
  theme: 'cyberzi_theme_v1',
  reducedMotion: 'cyberzi_reduced_motion_v1',
  progress: 'cyberzi_progress_v1',
};

const DEFAULT_PROGRESS: ProgressState = {
  xp: 0,
  level: 'beginner',
  completedLessons: [],
  completedLabs: [],
  completedChallenges: [],
  unlockedBadges: [],
  quizScores: {},
  securityScoreResult: null,
};

export interface AccountUser {
  id: string;
  username: string;
  displayName: string;
}

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  progress: ProgressState;
  setLearningLevel: (level: LearningLevel) => void;
  completeLesson: (lessonId: string, scorePct: number, xpEarned: number) => void;
  completeLab: (labId: string, xpEarned: number) => void;
  completeChallenge: (challengeId: string, xpEarned: number) => void;
  saveSecurityScore: (score: number, tier: string) => void;
  resetProgress: () => void;
  accountUser: AccountUser | null;
  authLoading: boolean;
  registerAccount: (username: string, displayName: string, password: string) => Promise<void>;
  loginAccount: (username: string, password: string) => Promise<void>;
  logoutAccount: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function computeBadges(next: ProgressState): string[] {
  const badges = new Set(next.unlockedBadges);
  if (next.completedLessons.length >= 1) badges.add('first-lesson');
  if (next.completedLessons.length >= 5) badges.add('curriculum-explorer');
  if (next.completedLessons.length >= 14) badges.add('academy-scholar');
  if (next.completedLabs.length >= 1) badges.add('lab-initiate');
  if (next.completedLabs.length >= 4) badges.add('hands-on-defender');
  if (next.completedLabs.length >= 8) badges.add('lab-master');
  if (next.completedChallenges.length >= 3) badges.add('quick-responder');
  if (next.xp >= 500) badges.add('cyber-sentinel');
  if (next.securityScoreResult !== null) badges.add('hygiene-auditor');
  return Array.from(badges);
}

function normalizeProgress(raw: Partial<ProgressState> | null | undefined): ProgressState {
  if (!raw || typeof raw !== 'object') return DEFAULT_PROGRESS;
  const merged: ProgressState = {
    ...DEFAULT_PROGRESS,
    ...raw,
    completedLessons: Array.isArray(raw.completedLessons) ? raw.completedLessons : [],
    completedLabs: Array.isArray(raw.completedLabs) ? raw.completedLabs : [],
    completedChallenges: Array.isArray(raw.completedChallenges) ? raw.completedChallenges : [],
    unlockedBadges: Array.isArray(raw.unlockedBadges) ? raw.unlockedBadges : [],
    quizScores: raw.quizScores && typeof raw.quizScores === 'object' ? raw.quizScores : {},
  };
  merged.unlockedBadges = computeBadges(merged);
  return merged;
}

function mergeProgress(localP: ProgressState, remoteP: ProgressState | null | undefined): ProgressState {
  if (!remoteP) return localP;
  const norm = normalizeProgress(remoteP);
  const completedLessons = Array.from(new Set([...localP.completedLessons, ...norm.completedLessons]));
  const completedLabs = Array.from(new Set([...localP.completedLabs, ...norm.completedLabs]));
  const completedChallenges = Array.from(new Set([...localP.completedChallenges, ...norm.completedChallenges]));
  const quizScores: Record<string, number> = { ...localP.quizScores };
  for (const [k, v] of Object.entries(norm.quizScores)) {
    quizScores[k] = Math.max(quizScores[k] ?? 0, v);
  }
  const merged: ProgressState = {
    xp: Math.max(localP.xp, norm.xp),
    level: norm.level || localP.level,
    completedLessons,
    completedLabs,
    completedChallenges,
    unlockedBadges: [],
    quizScores,
    securityScoreResult: norm.securityScoreResult || localP.securityScoreResult,
  };
  merged.unlockedBadges = computeBadges(merged);
  return merged;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.lang);
      if (saved === 'en' || saved === 'ar' || saved === 'ku') return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'dark';
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.reducedMotion);
      if (saved === 'true') return true;
      if (saved === 'false') return false;
    } catch {
      // ignore
    }
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  });

  const [progress, setProgress] = useState<ProgressState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.progress);
      if (raw) return normalizeProgress(JSON.parse(raw));
    } catch {
      // ignore
    }
    return DEFAULT_PROGRESS;
  });

  const [accountUser, setAccountUser] = useState<AccountUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const accountRef = useRef<AccountUser | null>(null);
  accountRef.current = accountUser;

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.user) {
          setAccountUser(data.user);
          if (data.progress) {
            setProgress((prev) => {
              const merged = mergeProgress(prev, data.progress);
              try {
                localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(merged));
              } catch {
                // ignore
              }
              return merged;
            });
          }
        }
      })
      .catch(() => {
        // Offline/static fallback
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'ku' ? 'ckb' : lang;
    document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
    try {
      localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-reduced-motion', reducedMotion ? 'true' : 'false');
    try {
      localStorage.setItem(STORAGE_KEYS.reducedMotion, String(reducedMotion));
    } catch {
      // ignore
    }
  }, [reducedMotion]);

  const syncRemoteProgress = useCallback((next: ProgressState) => {
    if (!accountRef.current) return;
    fetch('/api/progress', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ progress: next }),
    }).catch(() => {
      // Non-blocking sync
    });
  }, []);

  const updateProgress = useCallback(
    (updater: (prev: ProgressState) => ProgressState) => {
      setProgress((prev) => {
        const updated = updater(prev);
        const withBadges: ProgressState = {
          ...updated,
          unlockedBadges: computeBadges(updated),
        };
        try {
          localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(withBadges));
        } catch {
          // ignore
        }
        syncRemoteProgress(withBadges);
        return withBadges;
      });
    },
    [syncRemoteProgress],
  );

  const setLang = useCallback((nextLang: Language) => setLangState(nextLang), []);
  const toggleTheme = useCallback(() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')), []);
  const toggleReducedMotion = useCallback(() => setReducedMotion((prev) => !prev), []);

  const setLearningLevel = useCallback(
    (level: LearningLevel) => {
      updateProgress((prev) => ({ ...prev, level }));
    },
    [updateProgress],
  );

  const completeLesson = useCallback(
    (lessonId: string, scorePct: number, xpEarned: number) => {
      updateProgress((prev) => {
        const alreadyDone = prev.completedLessons.includes(lessonId);
        const prevBest = prev.quizScores[lessonId] ?? 0;
        return {
          ...prev,
          xp: alreadyDone ? prev.xp : prev.xp + xpEarned,
          completedLessons: alreadyDone ? prev.completedLessons : [...prev.completedLessons, lessonId],
          quizScores: {
            ...prev.quizScores,
            [lessonId]: Math.max(prevBest, scorePct),
          },
        };
      });
    },
    [updateProgress],
  );

  const completeLab = useCallback(
    (labId: string, xpEarned: number) => {
      updateProgress((prev) => {
        if (prev.completedLabs.includes(labId)) return prev;
        return {
          ...prev,
          xp: prev.xp + xpEarned,
          completedLabs: [...prev.completedLabs, labId],
        };
      });
    },
    [updateProgress],
  );

  const completeChallenge = useCallback(
    (challengeId: string, xpEarned: number) => {
      updateProgress((prev) => {
        if (prev.completedChallenges.includes(challengeId)) return prev;
        return {
          ...prev,
          xp: prev.xp + xpEarned,
          completedChallenges: [...prev.completedChallenges, challengeId],
        };
      });
    },
    [updateProgress],
  );

  const saveSecurityScore = useCallback(
    (score: number, tier: string) => {
      updateProgress((prev) => ({
        ...prev,
        xp: prev.securityScoreResult ? prev.xp : prev.xp + 40,
        securityScoreResult: {
          score,
          tier,
          completedAt: new Date().toISOString(),
        },
      }));
    },
    [updateProgress],
  );

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEYS.progress);
    } catch {
      // ignore
    }
    syncRemoteProgress(DEFAULT_PROGRESS);
  }, [syncRemoteProgress]);

  const registerAccount = useCallback(
    async (username: string, displayName: string, password: string) => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, displayName, password, progress }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      setAccountUser(data.user);
    },
    [progress],
  );

  const loginAccount = useCallback(
    async (username: string, password: string) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sign in failed');
      setAccountUser(data.user);
      if (data.progress) {
        const merged = mergeProgress(progress, data.progress);
        setProgress(merged);
        try {
          localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(merged));
        } catch {
          // ignore
        }
        fetch('/api/progress', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ progress: merged }),
        }).catch(() => {});
      }
    },
    [progress],
  );

  const logoutAccount = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setAccountUser(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        theme,
        toggleTheme,
        reducedMotion,
        toggleReducedMotion,
        progress,
        setLearningLevel,
        completeLesson,
        completeLab,
        completeChallenge,
        saveSecurityScore,
        resetProgress,
        accountUser,
        authLoading,
        registerAccount,
        loginAccount,
        logoutAccount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
