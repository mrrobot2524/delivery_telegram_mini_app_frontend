import React, { createContext, useContext, useState, useEffect } from 'react';
import { ru } from '../locales/ru';
import { uz } from '../locales/uz';
import { en } from '../locales/en';

const LanguageContext = createContext();

const translations = {
    ru,
    uz,
    en,
};

const LANGUAGE_KEY = 'ky_sushi_language';

export function LanguageProvider({ children }) {
    // Получаем сохраненный язык или используем русский по умолчанию
    const [language, setLanguage] = useState(() => {
        const saved = localStorage.getItem(LANGUAGE_KEY);
        return saved || 'ru';
    });

    // Сохраняем язык при изменении
    useEffect(() => {
        localStorage.setItem(LANGUAGE_KEY, language);
    }, [language]);

    const t = (key) => {
        const keys = key.split('.');
        let value = translations[language];

        for (const k of keys) {
            value = value?.[k];
            if (value === undefined) {
                console.warn(`Translation key not found: ${key}`);
                return key;
            }
        }

        return value;
    };

    const changeLanguage = (lang) => {
        if (translations[lang]) {
            setLanguage(lang);
        } else {
            console.error(`Language not supported: ${lang}`);
        }
    };

    const value = {
        language,
        changeLanguage,
        t,
        languages: [
            { code: 'ru', name: 'Русский', flag: '🇷🇺' },
            { code: 'uz', name: 'O\'zbekcha', flag: '🇺🇿' },
            { code: 'en', name: 'English', flag: '🇬🇧' },
        ],
    };

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within LanguageProvider');
    }
    return context;
}
