import React, { useLayoutEffect } from 'react';
import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next, I18nextProvider, useTranslation } from 'react-i18next';
import { DirectionProvider } from '@radix-ui/react-direction';
import en from './locales/en/translation.json';
import ar from './locales/ar/translation.json';

i18n.use(LanguageDetector).use(initReactI18next).init({
  resources: { en: { translation: en }, ar: { translation: ar } },
  supportedLngs: ['en', 'ar'],
  fallbackLng: 'en',
  load: 'languageOnly',
  initImmediate: false,
  detection: {
    order: ['localStorage', 'navigator'],
    lookupLocalStorage: 'language',
    caches: ['localStorage'],
    convertDetectedLanguage: code => code.split('-')[0].toLowerCase(),
  },
  interpolation: { escapeValue: false },
});

export function useLanguage() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || 'en';
  const setLanguage = lang => i18n.changeLanguage(lang);
  return { t, language, setLanguage, toggleLanguage: () => setLanguage(language === 'ar' ? 'en' : 'ar') };
}

export function LanguageProvider({ children }) {
  const { language } = useLanguage();
  const dir = language === 'ar' ? 'rtl' : 'ltr';
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
  }, [language, dir]);

  return (
    <I18nextProvider i18n={i18n}>
      <DirectionProvider dir={dir}>{children}</DirectionProvider>
    </I18nextProvider>
  );
}

// Only use for system-defined options. Never localize free-form record text.
export function optionLabel(t, value) {
  return value && Object.hasOwn(en.options, value)
    ? t('options.' + value)
    : value;
}
