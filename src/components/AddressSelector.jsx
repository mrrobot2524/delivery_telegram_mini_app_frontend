import { useState, useEffect } from 'react';
import { addressService } from '../api/services';
import { FiMapPin, FiPlus, FiCheck, FiEdit2, FiTrash2 } from 'react-icons/fi';

export default function AddressSelector({
  onSelectAddress,
  selectedAddressId,
  initData,
  onAddNew
}) {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initData) {
      loadAddresses();
    }
  }, [initData]);

  const loadAddresses = async () => {
    try {
      setLoading(true);
      const data = await addressService.list(initData);
      setAddresses(data);

      // Автоматически выбрать адрес по умолчанию если ничего не выбрано
      if (!selectedAddressId && data.length > 0) {
        const defaultAddr = data.find(a => a.is_default) || data[0];
        onSelectAddress(defaultAddr);
      }
    } catch (err) {
      setError('Ошибка загрузки адресов');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSetDefault = async (addressId) => {
    try {
      await addressService.setDefault(addressId, initData);
      await loadAddresses();
    } catch (err) {
      console.error('Ошибка установки адреса по умолчанию:', err);
    }
  };

  const handleDelete = async (addressId) => {
    if (!confirm('Удалить этот адрес?')) return;

    try {
      await addressService.delete(addressId, initData);
      await loadAddresses();

      // Если удалили выбранный адрес, сбросить выбор
      if (selectedAddressId === addressId) {
        onSelectAddress(null);
      }
    } catch (err) {
      console.error('Ошибка удаления адреса:', err);
    }
  };

  if (loading) {
    return (
      <div className="address-selector loading">
        <div className="spinner"></div>
        <p>Загрузка адресов...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="address-selector error">
        <p>{error}</p>
        <button onClick={loadAddresses} className="retry-button">
          Попробовать снова
        </button>
      </div>
    );
  }

  return (
    <div className="address-selector">
      <div className="address-header">
        <h3>Выберите адрес доставки</h3>
        <button onClick={onAddNew} className="add-address-button">
          <FiPlus /> Новый адрес
        </button>
      </div>

      {addresses.length === 0 ? (
        <div className="no-addresses">
          <FiMapPin size={48} />
          <p>У вас пока нет сохраненных адресов</p>
          <button onClick={onAddNew} className="add-first-button">
            Добавить адрес
          </button>
        </div>
      ) : (
        <div className="address-list">
          {addresses.map((address) => (
            <div
              key={address.id}
              className={`address-card ${selectedAddressId === address.id ? 'selected' : ''}`}
              onClick={() => onSelectAddress(address)}
            >
              <div className="address-content">
                <div className="address-title-row">
                  <FiMapPin className="address-icon" />
                  <span className="address-title">{address.title}</span>
                  {address.is_default && (
                    <span className="default-badge">По умолчанию</span>
                  )}
                </div>

                <p className="address-text">{address.address_text}</p>

                {(address.entrance || address.floor || address.apartment) && (
                  <div className="address-details">
                    {address.entrance && <span>Подъезд {address.entrance}</span>}
                    {address.floor && <span>Этаж {address.floor}</span>}
                    {address.apartment && <span>Кв. {address.apartment}</span>}
                  </div>
                )}

                {address.comment && (
                  <p className="address-comment">{address.comment}</p>
                )}
              </div>

              <div className="address-actions" onClick={(e) => e.stopPropagation()}>
                {!address.is_default && (
                  <button
                    onClick={() => handleSetDefault(address.id)}
                    className="action-button"
                    title="Сделать основным"
                  >
                    <FiCheck />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(address.id)}
                  className="action-button delete"
                  title="Удалить"
                >
                  <FiTrash2 />
                </button>
              </div>

              {selectedAddressId === address.id && (
                <div className="selected-indicator">
                  <FiCheck size={20} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        .address-selector {
          padding: 16px 0;
        }

        .address-selector.loading,
        .address-selector.error {
          text-align: center;
          padding: 40px 20px;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f3f4f6;
          border-top-color: #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 16px;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .address-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .address-header h3 {
          font-size: 18px;
          font-weight: 600;
          color: #111827;
          margin: 0;
        }

        .add-address-button {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .add-address-button:hover {
          background: #2563eb;
          transform: translateY(-1px);
        }

        .no-addresses {
          text-align: center;
          padding: 40px 20px;
          color: #6b7280;
        }

        .no-addresses svg {
          color: #d1d5db;
          margin-bottom: 16px;
        }

        .add-first-button {
          margin-top: 16px;
          padding: 12px 24px;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .address-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .address-card {
          position: relative;
          padding: 16px;
          background: white;
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .address-card:hover {
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
        }

        .address-card.selected {
          border-color: #3b82f6;
          background: #eff6ff;
        }

        .address-content {
          padding-right: 40px;
        }

        .address-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .address-icon {
          color: #3b82f6;
          flex-shrink: 0;
        }

        .address-title {
          font-weight: 600;
          font-size: 16px;
          color: #111827;
        }

        .default-badge {
          padding: 2px 8px;
          background: #dbeafe;
          color: #1e40af;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
        }

        .address-text {
          color: #374151;
          font-size: 14px;
          margin: 8px 0;
          line-height: 1.5;
        }

        .address-details {
          display: flex;
          gap: 12px;
          margin-top: 8px;
          font-size: 13px;
          color: #6b7280;
        }

        .address-comment {
          margin-top: 8px;
          padding: 8px;
          background: #f9fafb;
          border-radius: 6px;
          font-size: 13px;
          color: #6b7280;
          font-style: italic;
        }

        .address-actions {
          position: absolute;
          top: 16px;
          right: 16px;
          display: flex;
          gap: 4px;
        }

        .action-button {
          padding: 6px;
          background: #f3f4f6;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .action-button:hover {
          background: #e5e7eb;
        }

        .action-button.delete:hover {
          background: #fee2e2;
          color: #dc2626;
        }

        .selected-indicator {
          position: absolute;
          bottom: 16px;
          right: 16px;
          width: 32px;
          height: 32px;
          background: #3b82f6;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .retry-button {
          margin-top: 16px;
          padding: 8px 16px;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
