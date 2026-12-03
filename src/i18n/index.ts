import { en, type TranslationDict } from './en';
import { ar } from './ar';
import { ckb } from './ckb';
import type { LanguageCode, LocalizedText } from '../types';

export const dictionaries: Record<LanguageCode, TranslationDict> = { en, ar, ckb };

export const LANGUAGES: Array<{ code: LanguageCode; label: string; nativeName: string; dir: 'ltr' | 'rtl' }> = [
  { code: 'en', label: 'EN', nativeName: 'English', dir: 'ltr' },
  { code: 'ar', label: 'AR', nativeName: 'العربية', dir: 'rtl' },
  { code: 'ckb', label: 'کوردی', nativeName: 'کوردی (سۆرانی)', dir: 'rtl' },
];

export function pickText(localized: LocalizedText, lang: LanguageCode): string {
  return localized[lang] || localized.en;
}
