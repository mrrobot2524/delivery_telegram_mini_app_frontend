import { useState } from 'react';
import { getMediaUrl } from '../api/client';
import CancelItemModal from './CancelItemModal';

export default function OrderItemCard({
    item,
    orderStatus,
    initData,
    onCancelRequest
}) {
    const [showCancelModal, setShowCancelModal] = useState(false);

    const canCancel = ['new', 'preparing'].includes(orderStatus) &&
        !item.is_canceled &&
        !item.cancellation_request;

    const hasPendingRequest = item.cancellation_request?.status === 'pending';

    return (
        <>
            <div className={`order-item-card ${item.is_canceled ? 'canceled' : ''}`}>
                {item.product?.image && (
                    <img
                        src={getMediaUrl(item.product.image)}
                        alt={item.product.name}
                        className="item-image"
                    />
                )}

                <div className="item-details">
                    <h4 className="item-name">{item.product?.name}</h4>
                    <p className="item-quantity">{item.quantity} шт. × {item.price} сум</p>

                    {/* Статусы */}
                    {hasPendingRequest && (
                        <div className="status-badge pending">
                            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Ожидает подтверждения отмены
                        </div>
                    )}

                    {item.is_canceled && (
                        <div className="status-badge canceled">
                            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Отменен
                        </div>
                    )}
                </div>

                <div className="item-price-section">
                    <span className={`item-price ${item.is_canceled ? 'strikethrough' : ''}`}>
                        {item.total_price} сум
                    </span>

                    {canCancel && (
                        <button
                            onClick={() => setShowCancelModal(true)}
                            className="cancel-button"
                        >
                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Отменить
                        </button>
                    )}
                </div>
            </div>

            <CancelItemModal
                isOpen={showCancelModal}
                onClose={() => setShowCancelModal(false)}
                orderItem={item}
                initData={initData}
                onSuccess={() => {
                    if (onCancelRequest) onCancelRequest();
                }}
            />

            <style jsx>{`
        .order-item-card {
          display: flex;
          gap: 12px;
          padding: 12px;
          border-radius: 12px;
          background: #f9fafb;
          transition: all 0.2s;
        }

        .order-item-card.canceled {
          opacity: 0.6;
          background: #f3f4f6;
        }

        .item-image {
          width: 60px;
          height: 60px;
          object-fit: cover;
          border-radius: 8px;
          flex-shrink: 0;
        }

        .item-details {
          flex: 1;
          min-width: 0;
        }

        .item-name {
          margin: 0 0 4px 0;
          font-size: 14px;
          font-weight: 600;
          color: #111827;
        }

        .item-quantity {
          margin: 0;
          font-size: 13px;
          color: #6b7280;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          margin-top: 6px;
          padding: 4px 8px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 600;
        }

        .status-badge.pending {
          background: #fef3c7;
          color: #92400e;
        }

        .status-badge.canceled {
          background: #fee2e2;
          color: #991b1b;
        }

        .item-price-section {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 8px;
        }

        .item-price {
          font-weight: 600;
          color: #111827;
          font-size: 14px;
          white-space: nowrap;
        }

        .item-price.strikethrough {
          text-decoration: line-through;
          color: #9ca3af;
        }

        .cancel-button {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 6px 10px;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 500;
          color: #ef4444;
          cursor: pointer;
          transition: all 0.2s;
        }

        .cancel-button:hover {
          background: #fef2f2;
          border-color: #ef4444;
        }

        @media (max-width: 640px) {
          .order-item-card {
            padding: 10px;
            gap: 10px;
          }

          .item-image {
            width: 50px;
            height: 50px;
          }

          .item-name {
            font-size: 13px;
          }

          .item-quantity {
            font-size: 12px;
          }

          .item-price {
            font-size: 13px;
          }

          .cancel-button {
            font-size: 11px;
            padding: 5px 8px;
          }
        }
      `}</style>
        </>
    );
}
