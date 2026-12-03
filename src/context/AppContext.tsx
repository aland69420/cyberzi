import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { LanguageCode, SkillLevel, ThemeMode } from '../types';
import { dictionaries, LANGUAGES } from '../i18n';
import type { TranslationDict } from '../i18n/en';

interface StoredProgress {
  xp: number;
  completedLessons: string[]; // format: `${topicId}:${level}`
  completedLabs: string[];
  completedChallenges: string[];
  securityScore: number | null;
  learnerName: string;
}

const DEFAULT_PROGRESS: StoredProgress = {
  xp: 0,
  completedLessons: [],
  completedLabs: [],
  completedChallenges: [],
  securityScore: null,
  learnerName: '',
};

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  dir: 'ltr' | 'rtl';
  t: TranslationDict;
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  skillLevel: SkillLevel;
  setSkillLevel: (level: SkillLevel) => void;
  progress: StoredProgress;
  completeLesson: (topicId: string, level: SkillLevel, xpReward: number) => void;
  completeLab: (labId: string, xpReward: number) => void;
  completeChallenge: (challengeId: string, xpReward: number) => void;
  saveSecurityScore: (score: number) => void;
  setLearnerName: (name: string) => void;
  earnedBadges: string[];
  certificateUnlocked: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('cyberzi_theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem('cyberzi_lang');
      return saved === 'ar' || saved === 'ckb' ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('cyberzi_reduced_motion');
      if (saved === 'true') return true;
      if (saved === 'false') return false;
      return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    } catch {
      return false;
    }
  });

  const [skillLevel, setSkillLevelState] = useState<SkillLevel>(() => {
    try {
      const saved = localStorage.getItem('cyberzi_level');
      return saved === 'intermediate' || saved === 'advanced' ? saved : 'beginner';
    } catch {
      return 'beginner';
    }
  });

  const [progress, setProgress] = useState<StoredProgress>(() =>
    safeReadJson('cyberzi_progress', DEFAULT_PROGRESS)
  );

  const dir = useMemo(
    () => LANGUAGES.find((l) => l.code === language)?.dir || 'ltr',
    [language]
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('cyberzi_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('lang', language);
    root.setAttribute('dir', dir);
    try {
      localStorage.setItem('cyberzi_lang', language);
    } catch {
      // ignore
    }
  }, [language, dir]);

  useEffect(() => {
    const root = document.documentElement;
    if (reducedMotion) root.classList.add('reduce-motion');
    else root.classList.remove('reduce-motion');
    try {
      localStorage.setItem('cyberzi_reduced_motion', String(reducedMotion));
    } catch {
      // ignore
    }
  }, [reducedMotion]);

  useEffect(() => {
    try {
      localStorage.setItem('cyberzi_level', skillLevel);
    } catch {
      // ignore
    }
  }, [skillLevel]);

  useEffect(() => {
    try {
      localStorage.setItem('cyberzi_progress', JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  const completeLesson = (topicId: string, level: SkillLevel, xpReward: number) => {
    const key = `${topicId}:${level}`;
    setProgress((prev) => {
      if (prev.completedLessons.includes(key)) return prev;
      return {
        ...prev,
        xp: prev.xp + xpReward,
        completedLessons: [...prev.completedLessons, key],
      };
    });
  };

  const completeLab = (labId: string, xpReward: number) => {
    setProgress((prev) => {
      if (prev.completedLabs.includes(labId)) return prev;
      return {
        ...prev,
        xp: prev.xp + xpReward,
        completedLabs: [...prev.completedLabs, labId],
      };
    });
  };

  const completeChallenge = (challengeId: string, xpReward: number) => {
    setProgress((prev) => {
      if (prev.completedChallenges.includes(challengeId)) return prev;
      return {
        ...prev,
        xp: prev.xp + xpReward,
        completedChallenges: [...prev.completedChallenges, challengeId],
      };
    });
  };

  const saveSecurityScore = (score: number) => {
    setProgress((prev) => ({
      ...prev,
      xp: prev.securityScore === null ? prev.xp + 40 : prev.xp,
      securityScore: score,
    }));
  };

  const setLearnerName = (name: string) => {
    setProgress((prev) => ({ ...prev, learnerName: name.slice(0, 48) }));
  };

  const earnedBadges = useMemo(() => {
    const badges: string[] = [];
    if (progress.completedLessons.length >= 1) badges.push('first-signal');
    if (progress.completedLessons.length >= 5) badges.push('cyber-scholar');
    if (progress.completedLabs.length >= 3) badges.push('hands-on-defender');
    if (progress.completedChallenges.length >= 4) badges.push('threat-hunter');
    if (progress.securityScore !== null) badges.push('self-auditor');
    if (progress.xp >= 500) badges.push('soc-vanguard');
    return badges;
  }, [progress]);

  // Certificates are ONLY unlocked through genuine completion of >= 5 lessons
  // (or >= 3 lessons + >= 2 practical labs). Never simply for visiting a page.
  const certificateUnlocked =
    progress.completedLessons.length >= 5 ||
    (progress.completedLessons.length >= 3 && progress.completedLabs.length >= 2);

  const value: AppContextValue = {
    theme,
    toggleTheme: () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')),
    language,
    setLanguage: (lang) => setLanguageState(lang),
    dir,
    t: dictionaries[language],
    reducedMotion,
    toggleReducedMotion: () => setReducedMotion((prev) => !prev),
    skillLevel,
    setSkillLevel: (lvl) => setSkillLevelState(lvl),
    progress,
    completeLesson,
    completeLab,
    completeChallenge,
    saveSecurityScore,
    setLearnerName,
    earnedBadges,
    certificateUnlocked,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
