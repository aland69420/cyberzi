export type LanguageCode = 'en' | 'ar' | 'ckb';
export type ThemeMode = 'dark' | 'light';
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';
export type OzRoleId = 'threat-intel' | 'forensics' | 'incident-response' | 'soc';

export interface LocalizedText {
  en: string;
  ar?: string;
  ckb?: string;
}

export interface EducationLessonStep {
  title: string;
  explanation: string;
  diagramFlow?: string[];
  practicalExample: string;
  question: {
    prompt: string;
    options: string[];
    correctIndex: number;
    feedback: string;
  };
}

export interface EducationLevelContent {
  summary: string;
  keyTakeaway: string;
  steps: EducationLessonStep[];
  recommendedLabId?: string;
}

export interface EducationTopic {
  id: string;
  category: 'foundations' | 'defensive-ops' | 'appsec-crypto' | 'regional';
  title: LocalizedText;
  shortDesc: LocalizedText;
  estimatedMinutes: number;
  xpReward: number;
  levels: Record<SkillLevel, EducationLevelContent>;
}

export interface BadgeDefinition {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  icon: string;
}
