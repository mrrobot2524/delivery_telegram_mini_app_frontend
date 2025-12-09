import React from 'react';
import { useCart } from '../../hooks/useApi';

export default function QRCartButton({ onClick }) {
    const { data: cart } = useCart(true, 5000); // Poll every 5s

    if (!cart || !cart.items || cart.items.length === 0) return null;

    return (
        <div className="fixed bottom-6 inset-x-0 mx-auto w-full max-w-sm px-6 z-40 animate-slide-up">
            <button
                onClick={onClick}
                className="w-full bg-black/90 backdrop-blur-md text-white rounded-2xl py-4 px-6 shadow-[0_10px_30px_rgba(0,0,0,0.3)] flex items-center justify-between active:scale-95 transition-transform border border-white/10"
            >
                <div className="flex items-center gap-4">
                    <span className="bg-white/20 px-3 py-1.5 rounded-lg text-sm font-bold min-w-[2rem] text-center">
                        {cart.items.reduce((acc, i) => acc + i.quantity, 0)}
                    </span>
                    <span className="font-extrabold tracking-wide">Мой заказ</span>
                </div>
                <span className="font-black tracking-wide bg-white/10 px-3 py-1 rounded-lg">
                    {Number(cart.final_price || cart.total_price).toLocaleString('ru-RU')}
                </span>
            </button>
        </div>
    );
}
