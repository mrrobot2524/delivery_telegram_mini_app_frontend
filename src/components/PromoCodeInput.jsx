import { useState } from 'react';
import { promoCodeService } from '../api/services';

export default function PromoCodeInput({ onApply, initData }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // 'success', 'error', null
  const [message, setMessage] = useState('');
  const [discountInfo, setDiscountInfo] = useState(null);

  const handleApply = async () => {
    if (!code.trim()) {
      setStatus('error');
      setMessage('Введите промокод');
      return;
    }

    setLoading(true);
    setStatus(null);
    setMessage('');

    try {
      const result = await promoCodeService.apply(code.toUpperCase(), initData);
      setStatus('success');
      setMessage(result.message || 'Промокод применен успешно!');
      setDiscountInfo({
        code: result.cart.promo_code_info?.code,
        discount: result.cart.discount_amount
      });

      // Вызываем callback для обновления корзины
      if (onApply) {
        onApply(result);
      }
    } catch (error) {
      setStatus('error');
      // Парсим сообщение об ошибке
      const errorText = error.message || 'Ошибка применения промокода';
      if (errorText.includes('не найден')) {
        setMessage('Промокод не найден');
      } else if (errorText.includes('истек')) {
        setMessage('Промокод истек');
      } else if (errorText.includes('Минимальная сумма')) {
        setMessage('Минимальная сумма заказа не достигнута');
      } else if (errorText.includes('лимит')) {
        setMessage('Превышен лимит использований');
      } else {
        setMessage('Промокод недействителен');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleApply();
    }
  };

  return (
    <div className="promo-code-section">
      <div className="promo-input-wrapper">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyPress={handleKeyPress}
          placeholder="Введите промокод"
          className={`promo-input ${status === 'error' ? 'error' : ''} ${status === 'success' ? 'success' : ''}`}
          disabled={loading || status === 'success'}
          maxLength={20}
        />
        <button
          onClick={handleApply}
          disabled={loading || !code.trim() || status === 'success'}
          className="promo-button"
        >
          {loading ? 'Проверка...' : status === 'success' ? '✓ Применен' : 'Применить'}
        </button>
      </div>

      {message && (
        <div className={`promo-message ${status}`}>
          {status === 'success' && '✓ '}
          {status === 'error' && '✗ '}
          {message}
        </div>
      )}

      {discountInfo && status === 'success' && (
        <div className="promo-discount-info">
          <span className="promo-code-badge">{discountInfo.code}</span>
          <span className="promo-discount-amount">
            Скидка: -{discountInfo.discount} сум
          </span>
        </div>
      )}

      <style>{`
        .promo-code-section {
          margin: 0;
        }

        .promo-input-wrapper {
          display: flex;
          gap: 8px;
          flex-wrap: nowrap;
        }

        .promo-input {
          flex: 1;
          min-width: 0;
          padding: 12px 14px;
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 500;
          text-transform: uppercase;
          transition: all 0.2s;
        }

        .promo-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .promo-input.error {
          border-color: #ef4444;
        }

        .promo-input.success {
          border-color: #10b981;
          background-color: #f0fdf4;
        }

        .promo-input:disabled {
          background-color: #f9fafb;
          cursor: not-allowed;
        }

        .promo-button {
          padding: 12px 20px;
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
          flex-shrink: 0;
          min-height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .promo-button:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        .promo-button:active:not(:disabled) {
          transform: translateY(0);
        }

        .promo-button:disabled {
          background: #9ca3af;
          cursor: not-allowed;
          transform: none;
        }

        .promo-message {
          margin-top: 10px;
          padding: 10px 12px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 500;
          line-height: 1.4;
        }

        .promo-message.success {
          background-color: #d1fae5;
          color: #065f46;
        }

        .promo-message.error {
          background-color: #fee2e2;
          color: #991b1b;
        }

        .promo-discount-info {
          margin-top: 12px;
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          padding: 12px;
          background: linear-gradient(135deg, #f0fdf4 0%, #d1fae5 100%);
          border-radius: 12px;
        }

        .promo-code-badge {
          padding: 6px 12px;
          background: white;
          border: 2px solid #10b981;
          border-radius: 8px;
          font-weight: 700;
          font-size: 12px;
          color: #065f46;
          letter-spacing: 0.5px;
        }

        .promo-discount-amount {
          font-weight: 600;
          color: #065f46;
          font-size: 14px;
        }

        /* Mobile optimizations */
        @media (max-width: 640px) {
          .promo-input-wrapper {
            gap: 6px;
          }

          .promo-input {
            padding: 11px 12px;
            font-size: 13px;
          }

          .promo-button {
            padding: 11px 16px;
            font-size: 13px;
            min-width: 90px;
          }

          .promo-message {
            font-size: 12px;
            padding: 9px 10px;
          }

          .promo-discount-info {
            padding: 10px;
            gap: 8px;
          }

          .promo-code-badge {
            font-size: 11px;
            padding: 5px 10px;
          }

          .promo-discount-amount {
            font-size: 13px;
          }
        }

        /* Very small screens */
        @media (max-width: 380px) {
          .promo-input-wrapper {
            flex-direction: column;
            gap: 8px;
          }

          .promo-button {
            width: 100%;
            min-width: auto;
          }

          .promo-discount-info {
            flex-direction: column;
            align-items: flex-start;
          }
        }

        /* Touch device improvements */
        @media (hover: none) and (pointer: coarse) {
          .promo-input {
            font-size: 16px; /* Prevents zoom on iOS */
          }

          .promo-button {
            min-height: 48px; /* Better touch target */
          }
        }
      `}</style>
    </div>
  );
}
