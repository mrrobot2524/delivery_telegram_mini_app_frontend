import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { HiOutlineCheckCircle, HiOutlineExclamationCircle, HiX } from 'react-icons/hi';
import { useTheme } from '../contexts/ThemeContext';

export default function NotificationToast({ message, type = 'info', onClose, duration = 5000 }) {
    const { theme } = useTheme();
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Анимация появления
        requestAnimationFrame(() => setIsVisible(true));

        if (duration) {
            const timer = setTimeout(() => {
                setIsVisible(false);
                setTimeout(onClose, 300); // Ждем завершения анимации исчезновения
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [duration, onClose]);

    const handleClose = () => {
        setIsVisible(false);
        setTimeout(onClose, 300);
    };

    const bgColor = theme === 'light' ? 'bg-white' : 'bg-gray-800';
    const textColor = theme === 'light' ? 'text-gray-900' : 'text-white';
    const borderColor = theme === 'light' ? 'border-gray-200' : 'border-gray-700';

    let icon = null;
    let iconColor = '';

    switch (type) {
        case 'success':
            icon = <HiOutlineCheckCircle className="w-6 h-6" />;
            iconColor = 'text-green-500';
            break;
        case 'error':
            icon = <HiOutlineExclamationCircle className="w-6 h-6" />;
            iconColor = 'text-red-500';
            break;
        default:
            icon = <HiOutlineExclamationCircle className="w-6 h-6" />;
            iconColor = 'text-blue-500';
    }

    return createPortal(
        <div
            className={`fixed top-4 left-4 right-4 z-50 mx-auto max-w-sm transform transition-all duration-300 ease-in-out ${isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
                }`}
        >
            <div className={`${bgColor} ${borderColor} border shadow-lg rounded-2xl p-4 flex items-start gap-3`}>
                <div className={`flex-shrink-0 ${iconColor}`}>
                    {icon}
                </div>
                <div className={`flex-1 pt-0.5 ${textColor} font-medium text-sm`}>
                    {message}
                </div>
                <button
                    onClick={handleClose}
                    className={`p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${theme === 'light' ? 'text-gray-400' : 'text-gray-500'}`}
                >
                    <HiX className="w-5 h-5" />
                </button>
            </div>
        </div>,
        document.body
    );
}
