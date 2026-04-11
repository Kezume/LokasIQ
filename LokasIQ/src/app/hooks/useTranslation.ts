import { useLanguage } from '../context/LanguageContext';
import { settingsTranslations } from '../data/translations';

export const useTranslation = () => {
  const { language } = useLanguage();
  
  const t = (key: keyof typeof settingsTranslations.id) => {
    return settingsTranslations[language][key] || settingsTranslations['id'][key] || key;
  };

  return { t, language };
};
