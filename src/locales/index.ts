import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en.json';
import uz from './uz.json';
import ru from './ru.json';

export const resources = {
  en: { translation: en },
  uz: { translation: uz },
  ru: { translation: ru },
} as const;

export type Language = keyof typeof resources;

export const languages: { code: Language; name: string; nativeName: string }[] = [
  { code: 'uz', name: 'Uzbek', nativeName: "O'zbek" },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'en', name: 'English', nativeName: 'English' },
];

i18n.use(initReactI18next).init({
  resources,
  lng: 'uz', // Default language
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  compatibilityJSON: 'v4',
});

export default i18n;
