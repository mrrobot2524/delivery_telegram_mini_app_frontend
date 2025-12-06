import { useState } from 'react';
import { cancellationService } from '../api/services';

export default function CancelItemModal({
    isOpen,
    onClose,
    orderItem,
    initData,
    onSuccess
}) {
    const [reason, setReason] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen || !orderItem) return null;

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            await cancellationService.requestCancel(
                orderItem.id,
                reason,
                initData
            );

            if (onSuccess) {
                onSuccess();
            }
            onClose();
        } catch (err) {
            setError(err.message || 'Ошибка отправки запроса');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>Отмена товара</h3>
                    <button onClick={onClose} className="close-button">
                        <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="modal-body">
                    <div className="item-info">
                        <p className="item-name">{orderItem.product?.name}</p>
                        <p className="item-details">
                            {orderItem.quantity} шт. × {orderItem.price} сум
                        </p>
                    </div>

                    <div className="form-group">
                        <label htmlFor="reason">Причина отмены (необязательно):</label>
                        <textarea
                            id="reason"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Например: передумал, заказал по ошибке..."
                            rows={4}
                            maxLength={500}
                        />
                        <span className="char-count">{reason.length}/500</span>
                    </div>

                    {error && (
                        <div className="error-message">
                            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {error}
                        </div>
                    )}

                    <p className="info-text">
                        Ваш запрос будет отправлен оператору для подтверждения.
                    </p>
                </div>

                <div className="modal-footer">
                    <button onClick={onClose} className="button button-secondary">
                        Отмена
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="button button-primary"
                    >
                        {loading ? 'Отправка...' : 'Отправить запрос'}
                    </button>
                </div>
            </div>

            <style jsx>{`
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 16px;
        }

        .modal-content {
          background: white;
          border-radius: 16px;
          max-width: 480px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #e5e7eb;
        }

        .modal-header h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
          color: #111827;
        }

        .close-button {
          background: none;
          border: none;
          padding: 4px;
          cursor: pointer;
          color: #6b7280;
          transition: color 0.2s;
          border-radius: 6px;
        }

        .close-button:hover {
          color: #111827;
          background: #f3f4f6;
        }

        .modal-body {
          padding: 20px;
        }

        .item-info {
          padding: 12px;
          background: #f9fafb;
          border-radius: 12px;
          margin-bottom: 20px;
        }

        .item-name {
          font-weight: 600;
          color: #111827;
          margin: 0 0 4px 0;
        }

        .item-details {
          color: #6b7280;
          font-size: 14px;
          margin: 0;
        }

        .form-group {
          margin-bottom: 16px;
          position: relative;
        }

        .form-group label {
          display: block;
          margin-bottom: 8px;
          font-weight: 500;
          color: #374151;
          font-size: 14px;
        }

        .form-group textarea {
          width: 100%;
          padding: 12px;
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          font-size: 14px;
          font-family: inherit;
          resize: vertical;
          transition: border-color 0.2s;
        }

        .form-group textarea:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .char-count {
          position: absolute;
          bottom: -20px;
          right: 0;
          font-size: 12px;
          color: #9ca3af;
        }

        .error-message {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px;
          background: #fee2e2;
          color: #991b1b;
          border-radius: 8px;
          margin-bottom: 16px;
          font-size: 14px;
        }

        .info-text {
          color: #6b7280;
          font-size: 13px;
          margin: 20px 0 0 0;
          line-height: 1.5;
        }

        .modal-footer {
          display: flex;
          gap: 12px;
          padding: 16px 20px;
          border-top: 1px solid #e5e7eb;
        }

        .button {
          flex: 1;
          padding: 12px 20px;
          border-radius: 12px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
          min-height: 44px;
        }

        .button-secondary {
          background: #f3f4f6;
          color: #374151;
        }

        .button-secondary:hover {
          background: #e5e7eb;
        }

        .button-primary {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
        }

        .button-primary:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
        }

        .button-primary:disabled {
          background: #9ca3af;
          cursor: not-allowed;
          transform: none;
        }

        @media (max-width: 640px) {
          .modal-content {
            margin: 0;
            border-radius: 16px 16px 0 0;
            max-height: 95vh;
          }

          .modal-header h3 {
            font-size: 16px;
          }

          .modal-body {
            padding: 16px;
          }

          .modal-footer {
            padding: 12px 16px;
          }
        }
      `}</style>
        </div>
    );
}
