import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useLanguage } from '@/i18n';

export default function ThemePicker({ expanded = false }) {
  const { theme, setTheme } = useTheme();
  const { t } = useLanguage();
  const Icon = theme === 'dark' ? Moon : theme === 'system' ? Monitor : Sun;

  return (
    <label className="relative inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-foreground hover:bg-muted focus-within:ring-2 focus-within:ring-primary">
      <Icon aria-hidden="true" className="pointer-events-none absolute start-3 h-5 w-5" />
      <select
        aria-label={t('theme.title')}
        title={t('theme.title')}
        className={expanded ? 'h-11 rounded-xl border bg-card ps-10 pe-3 text-sm' : 'absolute inset-0 h-full w-full cursor-pointer opacity-0'}
        value={theme}
        onChange={event => setTheme(event.target.value)}
      >
        <option value="light">{t('theme.light')}</option>
        <option value="dark">{t('theme.dark')}</option>
        <option value="system">{t('theme.system')}</option>
      </select>
    </label>
  );
}
