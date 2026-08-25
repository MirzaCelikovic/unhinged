import * as Localization from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import de from './locales/de.json';

export const SUPPORTED_LOCALES = ['en', 'de'] as const;
export const FALLBACK_LOCALE = 'en';

const deviceLocale = Localization.getLocales()[0]?.languageCode ?? FALLBACK_LOCALE;
const initialLocale = SUPPORTED_LOCALES.includes(deviceLocale as (typeof SUPPORTED_LOCALES)[number])
  ? deviceLocale
  : FALLBACK_LOCALE;

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    de: { translation: de },
  },
  lng: initialLocale,
  fallbackLng: FALLBACK_LOCALE,
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
