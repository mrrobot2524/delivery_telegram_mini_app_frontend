import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export default function QRLandingPage() {
    const { tableUuid } = useParams();
    const navigate = useNavigate();

    // Preload menu data here if needed using React Query prefetch
    // but for now just visual.

    return (
        <div
            className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8 cursor-pointer relative overflow-hidden select-none"
            onClick={() => navigate(`/menu/${tableUuid}/catalog`)}
        >
            {/* Pattern Background (Seigaiha-ish) */}
            <div
                className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }}
            />

            {/* Content Container */}
            <div className="z-10 flex flex-col items-center gap-12 w-full max-w-sm mx-auto animate-fade-in">

                {/* Logo Section */}
                <div className="text-center">
                    <h1 className="text-4xl font-black tracking-[0.2em] uppercase mb-1 text-gray-900">Kyoto</h1>
                    <h2 className="text-3xl font-bold tracking-[0.2em] uppercase text-gray-800">Sushi</h2>
                    {/* Torii Gate SVG Icon */}
                    <div className="mt-6 flex justify-center">
                        <svg width="80" height="80" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M15 30H85" /> {/* Top bar */}
                            <path d="M10 20H90" /> {/* Topmost bar */}
                            <path d="M30 30V85" /> {/* Left pillar */}
                            <path d="M70 30V85" /> {/* Right pillar */}
                            <path d="M25 85H35" /> {/* Left base */}
                            <path d="M65 85H75" /> {/* Right base */}
                            <path d="M30 45H70" /> {/* Middle crossbar */}
                            <path d="M50 45V60" /> {/* Center drop */}
                            <circle cx="50" cy="65" r="4" fill="none" /> {/* Bell/Center circle */}
                        </svg>
                    </div>
                </div>

                {/* Hero Image (Chopsticks + Roll) */}
                <div className="relative h-72 w-72 flex items-center justify-center my-4">
                    {/* Chopsticks holding something */}
                    <div className="absolute h-[110%] w-3 bg-[#8B4513] rounded-full transform -rotate-[15deg] -translate-x-16 -translate-y-4 origin-bottom shadow-md z-20" style={{ backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.2) 0%, transparent 50%)' }}></div>
                    <div className="absolute h-[110%] w-3 bg-[#8B4513] rounded-full transform rotate-[15deg] translate-x-16 -translate-y-4 origin-bottom shadow-md z-20" style={{ backgroundImage: 'linear-gradient(-90deg, rgba(255,255,255,0.2) 0%, transparent 50%)' }}></div>

                    {/* Sushi Rolls */}
                    <div className="flex flex-col gap-6 items-center">
                        {/* Top Roll */}
                        <div className="w-32 h-32 rounded-full bg-white border-4 border-gray-900 flex items-center justify-center shadow-xl relative z-10 overflow-hidden">
                            {/* Rice texture */}
                            <div className="absolute inset-0 bg-gray-100 opactiy-50" style={{ backgroundImage: 'radial-gradient(#ccc 1px, transparent 1px)', backgroundSize: '4px 4px' }}></div>
                            {/* Filling */}
                            <div className="w-20 h-20 bg-white rounded-full border-2 border-gray-200 flex items-center justify-center relative z-20 overflow-hidden">
                                {/* Cucumber */}
                                <div className="absolute top-2 left-4 w-4 h-12 bg-green-500 rounded-full transform -rotate-45"></div>
                                {/* Salmon */}
                                <div className="absolute bottom-4 right-4 w-8 h-8 bg-orange-400 rounded-full"></div>
                                {/* Cream cheese */}
                                <div className="absolute top-4 right-4 w-6 h-6 bg-yellow-50 rounded-full"></div>
                            </div>
                            {/* Nori wrapping edge */}
                            <div className="absolute inset-0 border-[6px] border-gray-900 rounded-full pointer-events-none"></div>
                        </div>

                        {/* Bottom Roll */}
                        <div className="w-24 h-24 rounded-full bg-white border-4 border-gray-900 flex items-center justify-center shadow-lg relative z-0 opacity-90 transform scale-90">
                            <div className="absolute inset-0 bg-gray-100" style={{ backgroundImage: 'radial-gradient(#ccc 1px, transparent 1px)', backgroundSize: '4px 4px' }}></div>
                            <div className="w-14 h-14 bg-white rounded-full border border-gray-200 flex items-center justify-center relative z-20 overflow-hidden">
                                <div className="absolute w-full h-full bg-orange-100"></div>
                                <div className="absolute w-6 h-6 bg-red-400 rounded-full"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* MENU Text */}
                <div className="mt-8">
                    <h3 className="text-7xl font-black tracking-tighter uppercase text-black">МЕНЮ</h3>
                    <p className="text-center text-gray-400 text-sm tracking-widest mt-4 uppercase">Нажмите, чтобы заказать</p>
                </div>
            </div>
        </div>
    );
}
