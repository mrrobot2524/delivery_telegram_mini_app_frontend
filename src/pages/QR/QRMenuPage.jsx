import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTableMenu, useCart } from '../../hooks/useApi';
import QRProductCard from '../../components/QR/QRProductCard';
import QRCartButton from '../../components/QR/QRCartButton';
import QRCheckoutModal from '../../components/QR/QRCheckoutModal';
import { getMediaUrl } from '../../api/client'; // Import helper for images if needed

// Helper to generate guest ID
function ensureGuestId() {
    let id = localStorage.getItem('guest_id');
    if (!id) {
        // Generate a random negative ID between -1 and -2147483648
        id = '-' + Math.floor(Math.random() * 2000000000 + 1);
        localStorage.setItem('guest_id', id);
    }
    return id;
}

export default function QRMenuPage() {
    const { tableUuid } = useParams();
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [isCartOpen, setIsCartOpen] = useState(false);

    // Ensure ID start
    useEffect(() => {
        ensureGuestId();
    }, []);

    const { data: menuData, isLoading } = useTableMenu(tableUuid);
    const categories = menuData?.categories || [];

    // Default to first category
    useEffect(() => {
        if (categories && categories.length > 0 && !selectedCategory) {
            setSelectedCategory(categories[0].id);
        }
    }, [categories]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <div className="w-12 h-12 border-4 border-gray-200 border-t-black rounded-full animate-spin mb-4"></div>
                <p className="text-gray-400 font-medium">Загрузка меню...</p>
            </div>
        );
    }

    // Error state or empty
    if (!menuData && !isLoading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6 text-center">
                <h2 className="text-2xl font-bold mb-2">Не удалось загрузить меню</h2>
                <p className="text-gray-500 mb-6">Возможно, ссылка устарела или нет подключения.</p>
                <button onClick={() => window.location.reload()} className="px-6 py-3 bg-black text-white rounded-xl">Обновить</button>
            </div>
        );
    }

    // Find products for selected category
    const currentCategory = categories.find(c => c.id === selectedCategory);
    const currentProducts = currentCategory?.products || [];

    // Get current category name
    const currentCategoryName = currentCategory?.name || "Меню";
    const tableNumber = menuData?.table_number || "";

    return (
        <div className="min-h-screen bg-[#F8F9FA] pb-32 font-sans text-gray-900">
            {/* Header */}
            <div className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-gray-100">
                <div className="flex items-center justify-between px-6 py-4">
                    <div>
                        <h1 className="text-xl font-black uppercase tracking-wider text-gray-900">Kyoto Sushi</h1>
                        <p className="text-[10px] text-gray-400 font-medium tracking-widest uppercase">Japanese Cuisine</p>
                    </div>
                    {tableNumber && (
                        <div className="flex flex-col items-end">
                            <span className="text-[10px] text-gray-400 uppercase font-bold text-right">Ваш столик</span>
                            <span className="text-lg font-black leading-none">{tableNumber}</span>
                        </div>
                    )}
                </div>

                {/* Categories Scroll */}
                <div className="flex overflow-x-auto px-4 pb-3 pt-1 gap-2 scrollbar-hide">
                    {categories?.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all duration-300 ${selectedCategory === cat.id
                                ? 'bg-black text-white shadow-md transform scale-105'
                                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                }`}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Category Title */}
            <div className="px-6 mt-6 mb-4 flex items-center gap-2">
                <h2 className="text-3xl font-black">{currentCategoryName}</h2>
                {/* Decorative Arrow (Orange) as in screenshot */}
                <svg className="w-8 h-8 text-orange-400 transform rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
            </div>

            {/* Products Grid */}
            <div className="px-4">
                {/* No border container, clean grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {currentProducts.length > 0 ? (
                        currentProducts.map(p => (
                            <QRProductCard key={p.id} product={p} />
                        ))
                    ) : (
                        <div className="col-span-full flex flex-col items-center justify-center py-20 text-center opacity-50">
                            <div className="w-16 h-16 bg-gray-200 rounded-full mb-4"></div>
                            <p className="font-bold text-gray-400">В этой категории пока пусто</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Cart Button */}
            <QRCartButton onClick={() => setIsCartOpen(true)} />

            {/* Checkout Modal */}
            <QRCheckoutModal
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
            />
        </div>
    );
}


