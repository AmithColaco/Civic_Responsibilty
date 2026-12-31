import React, { createContext, useContext, useState } from 'react';
import { getTranslations } from '../i18n/translations';

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: getTranslations('en'),
});

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(() => localStorage.getItem('cs_lang') || 'en');

  const setLang = (next) => {
    localStorage.setItem('cs_lang', next);
    setLangState(next);
  };

  const t = getTranslations(lang);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
