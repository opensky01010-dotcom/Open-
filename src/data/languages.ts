import { Language } from '../types';

export interface LanguageMeta {
  code: Language;
  nativeName: string;
  englishName: string;
  script: string;
  flag: string;
  isScheduledIndian: boolean;
  rtl?: boolean;
  regionHint: string;
}

/**
 * Extensible Language Registry
 * Includes all 22 Scheduled Languages of the Eighth Schedule of the Constitution of India
 * plus English and international languages. Future regional languages (e.g., Bhojpuri, Rajasthani,
 * Tulu, Garhwali, Mizo) can be appended here cleanly without modifying UI components.
 */
export const LANGUAGE_REGISTRY: LanguageMeta[] = [
  // Primary / Common
  { code: 'hi', nativeName: 'हिंदी', englishName: 'Hindi', script: 'Devanagari', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'North & Central India' },
  { code: 'en', nativeName: 'English', englishName: 'English', script: 'Latin', flag: '🇬🇧', isScheduledIndian: false, regionHint: 'All India & Global' },

  // Remaining 21 Scheduled Indian Languages (Alphabetical by English name)
  { code: 'as', nativeName: 'অসমীয়া', englishName: 'Assamese', script: 'Assamese', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Assam' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', script: 'Bengali', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'West Bengal & Tripura' },
  { code: 'brx', nativeName: 'बड़ो', englishName: 'Bodo', script: 'Devanagari', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Assam (Bodoland)' },
  { code: 'doi', nativeName: 'डोगरी', englishName: 'Dogri', script: 'Devanagari', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Jammu & Himachal' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati', script: 'Gujarati', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Gujarat' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', script: 'Kannada', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Karnataka' },
  { code: 'ks', nativeName: 'کٲشُر', englishName: 'Kashmiri', script: 'Perso-Arabic', flag: '🇮🇳', isScheduledIndian: true, rtl: true, regionHint: 'Jammu & Kashmir' },
  { code: 'kok', nativeName: 'कोंकणी', englishName: 'Konkani', script: 'Devanagari', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Goa & Konkan Coast' },
  { code: 'mai', nativeName: 'मैथिली', englishName: 'Maithili', script: 'Devanagari', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Bihar & Jharkhand' },
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam', script: 'Malayalam', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Kerala & Lakshadweep' },
  { code: 'mni', nativeName: 'ꯃꯩꯇꯩꯂꯣꯟ', englishName: 'Manipuri (Meitei)', script: 'Meitei Mayek', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Manipur' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi', script: 'Devanagari', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Maharashtra' },
  { code: 'ne', nativeName: 'नेपाली', englishName: 'Nepali', script: 'Devanagari', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Sikkim & North Bengal' },
  { code: 'or', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia', script: 'Odia', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Odisha' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', script: 'Gurmukhi', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Punjab & Chandigarh' },
  { code: 'sa', nativeName: 'संस्कृतम्', englishName: 'Sanskrit', script: 'Devanagari', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Classical Indian' },
  { code: 'sat', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', englishName: 'Santali', script: 'Ol Chiki', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Jharkhand, Odisha & WB' },
  { code: 'sd', nativeName: 'سنڌي', englishName: 'Sindhi', script: 'Arabic', flag: '🇮🇳', isScheduledIndian: true, rtl: true, regionHint: 'Gujarat, Maharashtra & Rajasthan' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', script: 'Tamil', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Tamil Nadu & Puducherry' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', script: 'Telugu', flag: '🇮🇳', isScheduledIndian: true, regionHint: 'Andhra Pradesh & Telangana' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', script: 'Perso-Arabic', flag: '🇮🇳', isScheduledIndian: true, rtl: true, regionHint: 'Pan-India' },

  // International Languages
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', script: 'Latin', flag: '🇪🇸', isScheduledIndian: false, regionHint: 'International' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', script: 'Latin', flag: '🇫🇷', isScheduledIndian: false, regionHint: 'International' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', script: 'Arabic', flag: '🇸🇦', isScheduledIndian: false, rtl: true, regionHint: 'International' },
];

export const getLanguageMeta = (code: Language): LanguageMeta => {
  return LANGUAGE_REGISTRY.find((l) => l.code === code) || LANGUAGE_REGISTRY[1];
};

export const isRtlLanguage = (code: Language): boolean => {
  return Boolean(getLanguageMeta(code).rtl);
};

export const SCHEDULED_INDIAN_LANGUAGES = LANGUAGE_REGISTRY.filter((l) => l.isScheduledIndian);
