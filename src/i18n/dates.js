import i18n from 'i18next';
import { format as formatDate, formatDistanceToNow as distance } from 'date-fns';
import { arSA } from 'date-fns/locale/ar-SA';

// Use the Gregorian calendar and Western numerals for business dates.
export const displayLocale = (fallback = 'en-US') =>
  i18n.resolvedLanguage === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : fallback;

function dateOptions(options) {
  return i18n.resolvedLanguage === 'ar' ? { ...options, locale: arSA } : options;
}

export const format = (date, pattern, options) => formatDate(date, pattern, dateOptions(options));
export const formatDistanceToNow = (date, options) => distance(date, dateOptions(options));
