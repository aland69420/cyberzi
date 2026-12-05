export type Language = 'en' | 'ar' | 'ku';
export type ThemeMode = 'dark' | 'light';
export type LearningLevel = 'beginner' | 'intermediate' | 'advanced';

export interface LocalizedText {
  en: string;
  ar: string;
  ku: string;
}

export interface ProgressState {
  xp: number;
  level: LearningLevel;
  completedLessons: string[];
  completedLabs: string[];
  completedChallenges: string[];
  unlockedBadges: string[];
  quizScores: Record<string, number>;
  securityScoreResult: {
    score: number;
    completedAt: string;
    tier: string;
  } | null;
}
