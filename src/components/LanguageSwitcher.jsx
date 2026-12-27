import React from 'react';
import { useLanguage } from '@/i18n';

export default function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div dir="ltr" role="group" aria-label={t('common.language')}
      className="inline-flex shrink-0 items-center rounded-xl border bg-card divide-x px-0.5 shadow-sm">
      {['en', 'ar'].map(code => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={code === 'en' ? 'English' : 'العربية'}
          aria-pressed={language === code}
          onClick={() => setLanguage(code)}
          className="min-h-9 min-w-11 rounded-lg px-2 text-xs font-semibold text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary aria-pressed:bg-muted aria-pressed:text-primary"
        >
          {code === 'en' ? 'EN' : 'العربية'}
        </button>
      ))}
    </div>
  );
}
