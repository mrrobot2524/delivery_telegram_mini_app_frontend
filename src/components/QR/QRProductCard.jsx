import React from 'react';
import { getMediaUrl } from '../../api/client';
import { useAddToCart } from '../../hooks/useApi';

export default function QRProductCard({ product }) {
    const addToCartMutation = useAddToCart();

    const handleAdd = (e) => {
        e.stopPropagation();
        // Add feedback/vibration?
        addToCartMutation.mutate({ qrProductId: product.id, quantity: 1 });
    };

    return (
        <div className="flex flex-col rounded-2xl bg-white shadow-md overflow-hidden h-full relative border border-gray-100 active:scale-95 transition-all duration-200">
            {/* Discount Badge */}
            {product.has_promotion && product.promotion_info?.discount_type === 'percentage' && (
                <div className="absolute top-2 left-2 z-10 bg-black text-white text-[10px] font-bold px-2 py-1 rounded-md">
                    -{product.promotion_info.discount_value}%
                </div>
            )}

            {/* Image */}
            <div className="aspect-[4/3] bg-gray-50 relative overflow-hidden">
                <img
                    src={getMediaUrl(product.image)}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                />
            </div>

            {/* Content */}
            <div className="p-3 flex flex-col flex-1">
                <h3 className="font-bold text-sm leading-tight mb-1 text-gray-900 line-clamp-2">
                    {product.name}
                </h3>

                <p className="text-[10px] text-gray-400 line-clamp-2 mb-3 flex-1 leading-relaxed">
                    {product.description}
                </p>

                {/* Price & Add Button */}
                <div className="mt-auto flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-gray-900">
                        {product.has_promotion
                            ? Number(product.discounted_price).toLocaleString('ru-RU')
                            : Number(product.price).toLocaleString('ru-RU')}
                        <span className="text-[10px] text-gray-400 ml-1 font-normal">сум</span>
                    </span>

                    <button
                        onClick={handleAdd}
                        className="w-8 h-8 flex items-center justify-center bg-black text-white rounded-full shadow-md active:bg-gray-800 transition-colors"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 5v14m-7-7h14" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}
