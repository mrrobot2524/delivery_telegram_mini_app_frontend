import React, { useState, useEffect } from "react";
import { apiFetch } from "../api/client";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";

export default function SideMenu({ isOpen, onClose, onMenuItemClick }) {
  const { theme, toggleTheme } = useTheme();
  const { language, changeLanguage, languages, t } = useLanguage();
  const [menuData, setMenuData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchMenuData();
    }
  }, [isOpen]);

  const fetchMenuData = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/api/content/menu-items/");
      setMenuData(data);
    } catch (error) {
      console.error("Ошибка при загрузке данных меню:", error);
    } finally {
      setLoading(false);
    }
  };

  // Функция для получения названия пункта меню с учетом данных
  const getMenuTitle = (title, type) => {
    if (!menuData) return title;

    switch (type) {
      case 'branches':
        return menuData.branches_count > 0
          ? `${title} (${menuData.branches_count})`
          : title;
      case 'promotions':
        return menuData.promotions_count > 0
          ? `${title} (${menuData.promotions_count})`
          : title;
      case 'vacancies':
        return menuData.vacancies_count > 0
          ? `${title} (${menuData.vacancies_count})`
          : title;
      default:
        return title;
    }
  };

  // Иконки для пунктов меню
  const menuIcons = {
    menu: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    promotions: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
      </svg>
    ),
    branches: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    vacancies: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    mobile_app: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    ),
    content: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  };

  // Пункты меню, которые всегда отображаются
  const staticMenuItems = [
    { id: 'menu', title: t('sideMenu.menu'), type: 'static' },
    { id: 'promotions', title: t('sideMenu.promotions'), type: 'promotions' },
    { id: 'branches', title: t('sideMenu.branches'), type: 'branches' },
  ];

  // Контентные страницы из бэкенда
  const contentPages = menuData?.content_pages
    ? Object.entries(menuData.content_pages).map(([key, page]) => ({
      id: key,
      title: page.title,
      type: 'content',
      hasContent: page.has_content
    }))
    : [];

  // Дополнительные пункты меню
  const additionalMenuItems = [
    { id: 'vacancies', title: t('sideMenu.vacancies'), type: 'vacancies' },
    // { id: 'mobile_app', title: t('sideMenu.mobileApp'), type: 'content' }, // Закомментировано по запросу
  ];

  // Все пункты меню
  const allMenuItems = [...staticMenuItems, ...contentPages, ...additionalMenuItems];

  return (
    // фон: показываем/скрываем по opacity + pointer-events
    <div
      className={
        "fixed inset-0 z-40 flex justify-end bg-black/60 backdrop-blur-sm transition-opacity duration-300 " +
        (isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none ")
      }
    >
      {/* панель, выезжающая справа */}
      <div
        className={
          `flex h-full w-[80%] max-w-sm flex-col transform transition-transform duration-300 shadow-2xl ${theme === 'light'
            ? 'bg-gradient-to-b from-white to-gray-50'
            : 'bg-gradient-to-b from-gray-800 to-gray-900'
          } ` +
          (isOpen ? "translate-x-20" : "translate-x-full")
        }
      >
        {/* Шапка */}
        <div className={`flex justify-between items-center px-5 pt-5 pb-4 border-b ${theme === 'light' ? 'border-gray-200' : 'border-gray-700'
          }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${theme === 'light'
              ? 'bg-gradient-to-br from-red-100 to-red-50'
              : 'bg-gradient-to-br from-red-500/20 to-red-600/10'
              }`}>
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </div>
            <h2 className={`font-bold text-xl ${theme === 'light' ? 'text-gray-900' : 'text-white'
              }`}>
              {t('nav.menu')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors duration-200 ${theme === 'light'
              ? 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              : 'text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Пункты меню */}
        <div className="flex-1 overflow-y-auto py-2 scrollbar-hide">
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="relative">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-red-500/30 border-t-red-500"></div>
              </div>
            </div>
          ) : (
            <>
              {/* Основные пункты */}
              <div className="px-3 py-2">
                {allMenuItems.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onMenuItemClick && onMenuItemClick(item)}
                    className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl w-full text-left mb-1 transition-all duration-200 group ${theme === 'light'
                      ? 'hover:bg-gray-100 active:bg-gray-200'
                      : 'hover:bg-gray-700/50 active:bg-gray-700'
                      }`}
                  >
                    <div className={`p-2 rounded-xl transition-colors ${theme === 'light'
                      ? 'bg-gray-100 text-gray-600 group-hover:bg-red-100 group-hover:text-red-500'
                      : 'bg-gray-700/50 text-gray-400 group-hover:bg-red-500/20 group-hover:text-red-400'
                      }`}>
                      {menuIcons[item.id] || menuIcons[item.type] || menuIcons.content}
                    </div>
                    <span className={`flex-1 font-medium ${theme === 'light' ? 'text-gray-800' : 'text-white'
                      }`}>
                      {item.type === 'promotions' || item.type === 'branches' || item.type === 'vacancies'
                        ? getMenuTitle(item.title, item.type)
                        : item.title}
                    </span>
                    <svg className={`w-5 h-5 transition-transform group-hover:translate-x-1 ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                      }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                ))}
              </div>

              {/* Разделитель */}
              <div className={`mx-5 my-3 border-t ${theme === 'light' ? 'border-gray-200' : 'border-gray-700'
                }`}></div>

              {/* Настройки */}
              <div className="px-3">
                {/* Язык */}
                <div className="mb-2">
                  <button
                    type="button"
                    onClick={() => setIsLanguageMenuOpen(!isLanguageMenuOpen)}
                    className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl w-full text-left transition-all duration-200 ${theme === 'light'
                      ? 'hover:bg-gray-100 active:bg-gray-200'
                      : 'hover:bg-gray-700/50 active:bg-gray-700'
                      }`}
                  >
                    <div className={`p-2 rounded-xl ${theme === 'light' ? 'bg-white text-gray-600' : 'bg-gray-700/50 text-gray-400'
                      }`}>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                      </svg>
                    </div>
                    <span className={`flex-1 font-medium ${theme === 'light' ? 'text-gray-800' : 'text-white'
                      }`}>{t('profile.language')}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-lg">
                        {languages.find(l => l.code === language)?.flag}
                      </span>
                      <svg className={`w-4 h-4 transition-transform duration-200 ${isLanguageMenuOpen ? 'rotate-180' : ''
                        } ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>

                  {/* Выпадающий список языков */}
                  {isLanguageMenuOpen && (
                    <div className={`mt-2 ml-4 mr-4 rounded-xl overflow-hidden ${theme === 'light' ? 'bg-gray-50' : 'bg-gray-800/30'
                      }`}>
                      {languages.map((lang) => (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => {
                            changeLanguage(lang.code);
                            setIsLanguageMenuOpen(false);
                          }}
                          className={`flex items-center gap-3 px-4 py-3 w-full text-left transition-colors ${language === lang.code
                            ? theme === 'light'
                              ? 'bg-red-50 text-red-600'
                              : 'bg-red-500/20 text-red-400'
                            : theme === 'light'
                              ? 'hover:bg-gray-100 text-gray-700'
                              : 'hover:bg-gray-700/50 text-gray-300'
                            }`}
                        >
                          <span className="text-xl">{lang.flag}</span>
                          <span className="flex-1 font-medium">{lang.name}</span>
                          {language === lang.code && (
                            <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Тема */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl w-full text-left mt-2 transition-all duration-200 ${theme === 'light'
                    ? 'hover:bg-gray-100 active:bg-gray-200'
                    : 'hover:bg-gray-700/50 active:bg-gray-700'
                    }`}
                >
                  <div className={`p-2 rounded-xl ${theme === 'light'
                    ? 'bg-yellow-100 text-yellow-600'
                    : 'bg-indigo-500/20 text-indigo-400'
                    }`}>
                    {theme === 'dark' ? (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <span className={`flex-1 font-medium ${theme === 'light' ? 'text-gray-800' : 'text-white'
                    }`}>{t('profile.theme')}</span>

                  {/* Переключатель */}
                  <div className={`w-14 h-7 rounded-full p-1 transition-colors duration-300 ${theme === 'dark' ? 'bg-indigo-600' : 'bg-yellow-400'
                    }`}>
                    <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-300 flex items-center justify-center ${theme === 'dark' ? 'translate-x-0' : 'translate-x-7'
                      }`}>
                      {theme === 'dark' ? (
                        <svg className="w-3 h-3 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                        </svg>
                      ) : (
                        <svg className="w-3 h-3 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                </button>
              </div>

              {/* Телефон */}
              <div className={`mx-5 mt-4 p-4 rounded-2xl ${theme === 'light'
                ? 'bg-gradient-to-br from-red-50 to-orange-50 border border-red-100'
                : 'bg-gradient-to-br from-red-500/10 to-orange-500/10 border border-red-500/20'
                }`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${theme === 'light' ? 'bg-white shadow-sm' : 'bg-gray-800/50'
                    }`}>
                    <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div>
                    <div className={`text-xs ${theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                      }`}>{t('profile.callUs')}</div>
                    <div className={`font-bold text-lg ${theme === 'light' ? 'text-gray-900' : 'text-white'
                      }`}>+998901234567</div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Клик по фону закрывает меню */}
      <button
        type="button"
        onClick={onClose}
        className="flex-1 h-full"
      />
    </div>
  );
}