import { Currency } from '../../types';

export const formatCurrency = (amount: number, currency: Currency = 'UZS'): string => {
  const formatted = new Intl.NumberFormat('uz-UZ', {
    minimumFractionDigits: 0,
    maximumFractionDigits: currency === 'USD' ? 2 : 0,
  }).format(amount);

  switch (currency) {
    case 'UZS':
      return `${formatted} so'm`;
    case 'USD':
      return `$${formatted}`;
    default:
      return formatted;
  }
};

export const formatDate = (date: Date | string, locale: string = 'uz'): string => {
  const d = typeof date === 'string' ? new Date(date) : date;

  return d.toLocaleDateString(locale === 'uz' ? 'uz-UZ' : locale === 'ru' ? 'ru-RU' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatTime = (date: Date | string, locale: string = 'uz'): string => {
  const d = typeof date === 'string' ? new Date(date) : date;

  return d.toLocaleTimeString(locale === 'uz' ? 'uz-UZ' : locale === 'ru' ? 'ru-RU' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDateTime = (date: Date | string, locale: string = 'uz'): string => {
  return `${formatDate(date, locale)} ${formatTime(date, locale)}`;
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('uz-UZ').format(num);
};

export const formatPhoneNumber = (phone: string): string => {
  // Format Uzbekistan phone numbers: +998 XX XXX XX XX
  const cleaned = phone.replace(/\D/g, '');

  if (cleaned.startsWith('998') && cleaned.length === 12) {
    return `+998 ${cleaned.slice(3, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8, 10)} ${cleaned.slice(10)}`;
  }

  return phone;
};
