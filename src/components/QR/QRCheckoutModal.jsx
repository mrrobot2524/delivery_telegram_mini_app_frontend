import React, { useState } from 'react';
import { useCart, useCheckout, useUpdateCartItem } from '../../hooks/useApi';
import { getMediaUrl } from '../../api/client';
import { useParams } from 'react-router-dom';

export default function QRCheckoutModal({ isOpen, onClose }) {
    const { tableUuid } = useParams();
    const { data: cart } = useCart();
    const updateItemMutation = useUpdateCartItem();
    const checkoutMutation = useCheckout();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    if (!isOpen) return null;
    if (!cart || !cart.items || cart.items.length === 0) return null;

    const handleCheckout = async () => {
        setLoading(true);
        try {
            await checkoutMutation.mutateAsync({
                delivery_type: 'dine_in',
                table_uuid: tableUuid,
                payment_method: 'cash' // Default for dine-in usually implies pay at counter
            });
            setSuccess(true);
            setTimeout(() => {
                onClose();
                setSuccess(false);
                // Maybe navigate to a "Thank You" page?
            }, 3000);
        } catch (e) {
            alert('Error: ' + e.message);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl p-8 text-center max-w-sm w-full animate-pop-in">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-black mb-2">Заказ принят!</h2>
                    <p className="text-gray-500">Ваш заказ передан на кухню. Ожидайте.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

            <div className="relative bg-white rounded-t-3xl sm:rounded-3xl p-6 sm:max-w-md sm:mx-auto w-full max-h-[90vh] flex flex-col shadow-2xl animate-slide-up">
                {/* Handle bar for mobile */}
                <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6 sm:hidden" />

                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold">Ваш заказ</h2>
                    <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-400">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Items */}
                <div className="flex-1 overflow-y-auto min-h-0 space-y-4 pr-2 mb-6">
                    {cart.items.map(item => {
                        const product = item.product || item.qr_product;
                        if (!product) return null; // Should not happen

                        return (
                            <div key={item.id} className="flex gap-4">
                                <img
                                    src={getMediaUrl(product.image)}
                                    alt={product.name}
                                    className="w-16 h-16 rounded-xl object-cover bg-gray-50"
                                />
                                <div className="flex-1 flex flex-col justify-between">
                                    <div className="flex justify-between items-start gap-2">
                                        <h4 className="font-bold text-sm line-clamp-2">{product.name}</h4>
                                        <span className="font-bold text-sm whitespace-nowrap">{Number(item.price * item.quantity).toLocaleString('ru-RU')}</span>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => updateItemMutation.mutate({ itemId: item.id, action: 'dec' })}
                                            className="w-6 h-6 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-sm disabled:opacity-50"
                                            disabled={item.quantity <= 0}
                                        >
                                            -
                                        </button>
                                        <span className="font-medium text-sm w-4 text-center">{item.quantity}</span>
                                        <button
                                            onClick={() => updateItemMutation.mutate({ itemId: item.id, action: 'inc' })}
                                            className="w-6 h-6 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-sm"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Footer */}
                <div className="mt-auto border-t pt-4">
                    <div className="flex justify-between items-center mb-6">
                        <span className="text-gray-500 font-medium">Итого</span>
                        <span className="text-2xl font-black">{Number(cart.final_price || cart.total_price).toLocaleString('ru-RU')} сум</span>
                    </div>

                    <button
                        onClick={handleCheckout}
                        disabled={loading}
                        className="w-full bg-black text-white py-4 rounded-2xl font-bold text-lg active:scale-95 transition-transform disabled:opacity-70 disabled:scale-100"
                    >
                        {loading ? 'Оформляем...' : 'Заказать'}
                    </button>
                </div>
            </div>
        </div>
    );
}
