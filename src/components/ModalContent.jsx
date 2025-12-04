import React, { useState, useEffect } from "react";
import { apiFetch } from "../api/client";
import { useTheme } from "../contexts/ThemeContext";

export default function ModalContent({ item, onClose }) {
  const { theme } = useTheme();
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (item) {
      fetchContent();
    }
  }, [item]);

  const fetchContent = async () => {
    setLoading(true);
    setError(null);
    
    try {
      let data;
      
      switch (item.type) {
        case 'content':
          // Для контентных страниц
          data = await apiFetch(`/api/content/pages/${item.id}/`);
          break;
          
        case 'branches':
          // Для филиалов
          data = await apiFetch("/api/content/branches/");
          break;
          
        case 'promotions':
          // Для акций
          data = await apiFetch("/api/content/promotions/");
          break;
          
        case 'vacancies':
          // Для вакансий
          data = await apiFetch("/api/content/vacancies/");
          break;
          
        default:
          throw new Error("Неизвестный тип контента");
      }
      
      setContent(data);
    } catch (err) {
      console.error("Ошибка при загрузке контента:", err);
      setError("Не удалось загрузить контент");
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center h-64">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-500/30 border-t-red-500"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-red-500 to-red-600 animate-pulse"></div>
            </div>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="p-6">
          <div className={`rounded-2xl p-5 flex items-center gap-4 ${
            theme === 'light'
              ? 'bg-red-50 border border-red-200'
              : 'bg-red-900/30 border border-red-800'
          }`}>
            <div className={`p-3 rounded-xl ${
              theme === 'light' ? 'bg-red-100' : 'bg-red-800/50'
            }`}>
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className={theme === 'light' ? 'text-red-700' : 'text-red-200'}>{error}</div>
          </div>
        </div>
      );
    }

    if (!content) {
      return (
        <div className="p-6">
          <div className={`text-center py-12 ${
            theme === 'light' ? 'text-gray-500' : 'text-gray-400'
          }`}>
            <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Контент не найден
          </div>
        </div>
      );
    }

    switch (item.type) {
      case 'content':
        return (
          <div className="p-6 pb-12">
            <h1 className={`text-2xl font-bold mb-4 ${
              theme === 'light' ? 'text-gray-900' : 'text-white'
            }`}>{item.title}</h1>
            <div className={`prose max-w-none ${
              theme === 'light' ? 'prose-gray' : 'prose-invert'
            }`}>
              <div className={`whitespace-pre-line leading-relaxed ${
                theme === 'light' ? 'text-gray-600' : 'text-gray-300'
              }`}>
                {content.content}
              </div>
            </div>
          </div>
        );
        
      case 'branches':
        return (
          <div className="p-6 pb-12">
            <div className="flex items-center gap-3 mb-5">
              <div className={`p-3 rounded-xl ${
                theme === 'light' 
                  ? 'bg-gradient-to-br from-green-100 to-green-50' 
                  : 'bg-gradient-to-br from-green-500/20 to-green-600/10'
              }`}>
                <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h1 className={`text-2xl font-bold ${
                theme === 'light' ? 'text-gray-900' : 'text-white'
              }`}>Наши филиалы</h1>
            </div>
            {Array.isArray(content) && content.length > 0 ? (
              <div className="space-y-4">
                {content.map((branch) => (
                  <div key={branch.id} className={`rounded-2xl p-5 ${
                    theme === 'light'
                      ? 'bg-white shadow-lg border border-gray-200'
                      : 'bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-700/50'
                  }`}>
                    <h3 className={`font-bold text-lg mb-3 ${
                      theme === 'light' ? 'text-gray-900' : 'text-white'
                    }`}>{branch.name}</h3>
                    <div className="space-y-2">
                      <div className="flex items-start gap-3">
                        <svg className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                          theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                        }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                        <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-300'}>{branch.address}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <svg className={`w-5 h-5 flex-shrink-0 ${
                          theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                        }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-300'}>{branch.phone}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <svg className={`w-5 h-5 flex-shrink-0 ${
                          theme === 'light' ? 'text-gray-400' : 'text-gray-500'
                        }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className={theme === 'light' ? 'text-gray-600' : 'text-gray-300'}>{branch.working_hours}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={`text-center py-12 ${
                theme === 'light' ? 'text-gray-500' : 'text-gray-400'
              }`}>Филиалы не найдены</div>
            )}
          </div>
        );
        
      case 'promotions':
        return (
          <div className="p-6 pb-12">
            <div className="flex items-center gap-3 mb-5">
              <div className={`p-3 rounded-xl ${
                theme === 'light' 
                  ? 'bg-gradient-to-br from-orange-100 to-orange-50' 
                  : 'bg-gradient-to-br from-orange-500/20 to-orange-600/10'
              }`}>
                <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              </div>
              <h1 className={`text-2xl font-bold ${
                theme === 'light' ? 'text-gray-900' : 'text-white'
              }`}>Акции</h1>
            </div>
            {Array.isArray(content) && content.length > 0 ? (
              <div className="space-y-4">
                {content.map((promo) => (
                  <div key={promo.id} className={`rounded-2xl overflow-hidden ${
                    theme === 'light'
                      ? 'bg-white shadow-lg border border-gray-200'
                      : 'bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-700/50'
                  }`}>
                    {promo.image && (
                      <img 
                        src={promo.image} 
                        alt={promo.title} 
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="p-5">
                      <h3 className={`font-bold text-lg mb-2 ${
                        theme === 'light' ? 'text-gray-900' : 'text-white'
                      }`}>{promo.title}</h3>
                      <p className={`mb-3 ${
                        theme === 'light' ? 'text-gray-600' : 'text-gray-300'
                      }`}>{promo.description}</p>
                      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm ${
                        theme === 'light'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-orange-500/20 text-orange-400'
                      }`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {new Date(promo.start_date).toLocaleDateString('ru-RU')} — {new Date(promo.end_date).toLocaleDateString('ru-RU')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={`text-center py-12 ${
                theme === 'light' ? 'text-gray-500' : 'text-gray-400'
              }`}>Акции не найдены</div>
            )}
          </div>
        );
        
      case 'vacancies':
        return (
          <div className="p-6 pb-12">
            <div className="flex items-center gap-3 mb-5">
              <div className={`p-3 rounded-xl ${
                theme === 'light' 
                  ? 'bg-gradient-to-br from-blue-100 to-blue-50' 
                  : 'bg-gradient-to-br from-blue-500/20 to-blue-600/10'
              }`}>
                <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h1 className={`text-2xl font-bold ${
                theme === 'light' ? 'text-gray-900' : 'text-white'
              }`}>Вакансии</h1>
            </div>
            {Array.isArray(content) && content.length > 0 ? (
              <div className="space-y-4">
                {content.map((vacancy) => (
                  <div key={vacancy.id} className={`rounded-2xl p-5 ${
                    theme === 'light'
                      ? 'bg-white shadow-lg border border-gray-200'
                      : 'bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-700/50'
                  }`}>
                    <div className="flex items-start justify-between mb-3">
                      <h3 className={`font-bold text-lg ${
                        theme === 'light' ? 'text-gray-900' : 'text-white'
                      }`}>{vacancy.title}</h3>
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                        theme === 'light'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-green-500/20 text-green-400'
                      }`}>
                        {vacancy.salary}
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <h4 className={`font-semibold mb-1 flex items-center gap-2 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-200'
                        }`}>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Описание
                        </h4>
                        <p className={theme === 'light' ? 'text-gray-600' : 'text-gray-300'}>{vacancy.description}</p>
                      </div>
                      <div>
                        <h4 className={`font-semibold mb-1 flex items-center gap-2 ${
                          theme === 'light' ? 'text-gray-700' : 'text-gray-200'
                        }`}>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Требования
                        </h4>
                        <p className={theme === 'light' ? 'text-gray-600' : 'text-gray-300'}>{vacancy.requirements}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={`text-center py-12 ${
                theme === 'light' ? 'text-gray-500' : 'text-gray-400'
              }`}>Вакансии не найдены</div>
            )}
          </div>
        );
        
      default:
        return (
          <div className="p-6">
            <div className={`text-center py-12 ${
              theme === 'light' ? 'text-gray-500' : 'text-gray-400'
            }`}>Неизвестный тип контента</div>
          </div>
        );
    }
  };

  // Если item null, не отображаем ничего
  if (!item) {
    return null;
  }

  return (
    <div className={`z-50 fixed inset-0 flex flex-col ${
      theme === 'light'
        ? 'bg-gradient-to-b from-gray-50 to-gray-100'
        : 'bg-gradient-to-b from-gray-900 to-black'
    }`}>
      {/* верхний бар */}
      <div className={`flex justify-between items-center px-5 pt-4 pb-3 shadow-lg ${
        theme === 'light'
          ? 'bg-gradient-to-r from-red-500 to-red-600 text-white'
          : 'bg-gradient-to-r from-red-800 to-red-900 text-white'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/20 rounded-xl">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-[15px]">KYOTO SUSHI</span>
            <span className="text-[12px] text-white/80 line-clamp-1">
              {item.title}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex justify-center items-center bg-white/20 hover:bg-white/30 rounded-xl w-10 h-10 transition-all duration-200"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* контент */}
      <style>{`
        .modal-scroll-container::-webkit-scrollbar { 
          display: none !important; 
          width: 0 !important;
          height: 0 !important;
        }
      `}</style>
      <div 
        className="flex-1 overflow-y-auto pb-8 modal-scroll-container"
        style={{ 
          scrollbarWidth: 'none', 
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch'
        }}
      >
        {renderContent()}
      </div>
    </div>
  );
}