// src/pages/MenuPage.jsx
import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import Header from "../components/Header";
import CategoryTabs from "../components/CategoryTabs";
import ProductGrid from "../components/ProductGrid";
import Cart from "../components/Cart";
import AddressMapModal from "../components/AddressMapModal";
import OrderTypeModal from "../components/OrderTypeModal";
import PickupPointModal from "../components/PickupPointModal";
import SideMenu from "../components/SideMenu";
import ProductModal from "../components/ProductModal";
import CheckoutModal from "../components/CheckoutModal";
import ModalContent from "../components/ModalContent";
import NotificationsModal from "../components/NotificationsModal";
import { useTelegram } from "../hooks/useTelegram";
import { useTheme } from "../contexts/ThemeContext";

export default function MenuPage({ initData }) {
  const { tg } = useTelegram();
  const { theme } = useTheme();

  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [cart, setCart] = useState(null);
  const [loadingCart, setLoadingCart] = useState(false);

  const [deliveryType, setDeliveryType] = useState("pickup");
  const [addressText, setAddressText] = useState("");
  const [coords, setCoords] = useState(null);
  const [locLoading, setLocLoading] = useState(false);

  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isOrderTypeModalOpen, setIsOrderTypeModalOpen] = useState(false);
  const [isPickupModalOpen, setIsPickupModalOpen] = useState(false);
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [checkoutProduct, setCheckoutProduct] = useState(null);
  const [selectedMenuItem, setSelectedMenuItem] = useState(null);
  
  // Уведомления
  const [isNotificationsModalOpen, setIsNotificationsModalOpen] = useState(false);
  const [notificationsCount, setNotificationsCount] = useState(0);

  useEffect(() => {
    loadCategories();
    loadNotificationsCount();
    if (initData) {
      loadCart(initData);
    }
  }, [initData]);

  useEffect(() => {
    if (selectedCategoryId) {
      loadProducts(selectedCategoryId);
    }
  }, [selectedCategoryId]);

  async function loadCategories() {
    try {
      const data = await apiFetch("/api/menu/categories/");
      setCategories(data);
      if (data.length > 0) {
        setSelectedCategoryId(data[0].id);
      }
    } catch (e) {
      console.error("loadCategories error", e);
    }
  }

  async function loadNotificationsCount() {
    try {
      const data = await apiFetch("/api/content/notifications/");
      setNotificationsCount(Array.isArray(data) ? data.length : 0);
    } catch (e) {
      console.error("loadNotificationsCount error", e);
    }
  }

  async function loadProducts(categoryId) {
    try {
      setLoadingProducts(true);
      const data = await apiFetch(
        `/api/menu/products/?category_id=${categoryId}`
      );
      setProducts(data);
    } catch (e) {
      console.error("loadProducts error", e);
    } finally {
      setLoadingProducts(false);
    }
  }

  async function loadCart(currentInitData = initData) {
    if (!currentInitData) return;
    try {
      setLoadingCart(true);
      const data = await apiFetch("/api/orders/cart/", {
        initData: currentInitData,
      });
      console.log("MenuPage loadCart response:", data);
      
      // Обработка нового формата {cart, active_order}
      if (data && data.cart !== undefined) {
        setCart(data.cart || null);
        if (data.cart?.delivery_type) {
          setDeliveryType(data.cart.delivery_type);
        }
        if (data.cart?.address_text) {
          setAddressText(data.cart.address_text);
        }
        if (data.cart?.latitude && data.cart?.longitude) {
          setCoords({ lat: data.cart.latitude, lng: data.cart.longitude });
        }
      } else {
        // Старый формат - прямо корзина
        setCart(data || null);
        if (data?.delivery_type) {
          setDeliveryType(data.delivery_type);
        }
        if (data?.address_text) {
          setAddressText(data.address_text);
        }
        if (data?.latitude && data?.longitude) {
          setCoords({ lat: data.latitude, lng: data.longitude });
        }
      }
    } catch (e) {
      console.error("loadCart error", e);
    } finally {
      setLoadingCart(false);
    }
  }

  async function handleAddToCart(productId) {
    if (!initData) {
      console.warn("Add to cart only from Telegram Mini App");
      return;
    }
    try {
      const response = await apiFetch("/api/orders/cart/", {
        initData,
        method: "POST",
        body: { product_id: productId, quantity: 1 },
      });
      console.log('MenuPage: handleAddToCart response:', response);
      
      // Обновляем корзину из ответа напрямую
      if (response && response.cart !== undefined) {
        setCart(response.cart || null);
        if (response.cart?.delivery_type) {
          setDeliveryType(response.cart.delivery_type);
        }
        if (response.cart?.address_text) {
          setAddressText(response.cart.address_text);
        }
      } else {
        setCart(response || null);
      }
    } catch (e) {
      console.error("handleAddToCart error", e);
    }
  }

  function handleAddOnce(productId) {
    handleAddToCart(productId);
  }

  async function handleChangeItemQuantity(itemId, action) {
    if (!initData) return;
    try {
      await apiFetch("/api/orders/cart/item/", {
        initData,
        method: "PATCH",
        body: { item_id: itemId, action },
      });
      loadCart();
    } catch (e) {
      console.error("handleChangeItemQuantity error", e);
    }
  }

  async function handleChangeDeliveryType(type) {
    setDeliveryType(type);
    if (!initData) return;
    try {
      await apiFetch("/api/orders/cart/", {
        initData,
        method: "PATCH",
        body: { delivery_type: type },
      });
      loadCart();
    } catch (e) {
      console.error("handleChangeDeliveryType error", e);
    }
  }

  async function handleDetectLocation() {
    if (!navigator.geolocation || !initData) return;
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setCoords({ lat, lng });
        try {
          await apiFetch("/api/orders/cart/", {
            initData,
            method: "PATCH",
            body: { latitude: lat, longitude: lng },
          });
          loadCart();
        } catch (e) {
          console.error("handleDetectLocation error", e);
        } finally {
          setLocLoading(false);
        }
      },
      (err) => {
        console.error("geolocation error", err);
        setLocLoading(false);
      }
    );
  }

  async function handleCheckout() {
    if (!initData) return;

    const body = {
      delivery_type: deliveryType,
      address_text: addressText,
      latitude: coords?.lat,
      longitude: coords?.lng,
    };

    try {
      await apiFetch("/api/orders/checkout/", {
        initData,
        method: "POST",
        body,
      });
      loadCart();
    } catch (e) {
      console.error("handleCheckout error", e);
    }
  }

  function handleOpenAddressModal() {
    setIsAddressModalOpen(true);
  }

  function handleCloseAddressModal() {
    setIsAddressModalOpen(false);
  }

  async function handleConfirmAddress(newCoords) {
    if (!newCoords) {
      setIsAddressModalOpen(false);
      return;
    }

    setCoords(newCoords);
    setIsAddressModalOpen(false);
    if (!initData) return;

    try {
      await apiFetch("/api/orders/cart/", {
        initData,
        method: "PATCH",
        body: {
          address_text: addressText,
          latitude: newCoords.lat,
          longitude: newCoords.lng,
        },
      });
      loadCart();
    } catch (e) {
      console.error("handleConfirmAddress error", e);
    }
  }

  function handleOpenProduct(product) {
    setSelectedProduct(product);
  }

  function handleCloseProduct() {
    setSelectedProduct(null);
  }

  function handleOpenCheckout(product) {
    console.log('MenuPage: handleOpenCheckout called with product:', product);
    setCheckoutProduct(product);
    setIsCheckoutModalOpen(true);
  }

  function handleCloseCheckout() {
    setIsCheckoutModalOpen(false);
    setCheckoutProduct(null);
  }

  function handleOpenMenu() {
    setIsSideMenuOpen(true);
  }

  // Обработчик клика по пункту меню
  function handleMenuItemClick(item) {
    console.log("Clicked menu item:", item);
    
    // Если это пункт "Меню", переходим на главную страницу
    if (item.id === 'menu') {
      // Просто закрываем меню, так как мы уже на главной странице
      setIsSideMenuOpen(false);
      // Сбрасываем выбранную категорию на первую, если нужно
      if (categories.length > 0) {
        setSelectedCategoryId(categories[0].id);
      }
      return;
    }
    
    // Открываем модальное окно с контентом для других пунктов
    setSelectedMenuItem(item);
    // Закрываем боковое меню
    setIsSideMenuOpen(false);
  }

  function handleCloseMenuItem() {
    setSelectedMenuItem(null);
  }

  // Telegram Main Button скрываем, так как в CheckoutModal есть своя кнопка
  useEffect(() => {
    if (tg) {
      tg.MainButton.hide();
    }
  }, [tg]);

  // Японские декоративные элементы
  const cherryBlossom = (
    <div className="absolute top-4 right-4 opacity-20">
      <svg width="40" height="40" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="8" fill="#ff6b9d" />
        <circle cx="40" cy="45" r="6" fill="#ff6b9d" />
        <circle cx="60" cy="45" r="6" fill="#ff6b9d" />
        <circle cx="45" cy="60" r="6" fill="#ff6b9d" />
        <circle cx="55" cy="60" r="6" fill="#ff6b9d" />
      </svg>
    </div>
  );

  const japanesePattern = (
    <div className="absolute bottom-20 left-0 right-0 opacity-10 pointer-events-none">
      <div className="flex justify-center space-x-6">
        {/* Sushi Roll */}
        <svg className="w-8 h-8 text-red-400" viewBox="0 0 64 64" fill="currentColor">
          <circle cx="32" cy="32" r="28" fill="currentColor" opacity="0.3"/>
          <circle cx="32" cy="32" r="20" fill="currentColor" opacity="0.5"/>
          <circle cx="32" cy="32" r="10" fill="currentColor"/>
        </svg>
        {/* Chopsticks */}
        <svg className="w-8 h-8 text-red-400" viewBox="0 0 64 64" fill="currentColor">
          <rect x="20" y="8" width="4" height="48" rx="2" transform="rotate(-10 22 32)"/>
          <rect x="40" y="8" width="4" height="48" rx="2" transform="rotate(10 42 32)"/>
        </svg>
        {/* Nigiri */}
        <svg className="w-8 h-8 text-red-400" viewBox="0 0 64 64" fill="currentColor">
          <ellipse cx="32" cy="40" rx="24" ry="12" fill="currentColor" opacity="0.5"/>
          <ellipse cx="32" cy="28" rx="18" ry="8" fill="currentColor"/>
        </svg>
        {/* Bowl */}
        <svg className="w-8 h-8 text-red-400" viewBox="0 0 64 64" fill="currentColor">
          <path d="M8 28 Q8 48 32 52 Q56 48 56 28 L8 28Z" fill="currentColor" opacity="0.5"/>
          <ellipse cx="32" cy="28" rx="24" ry="8" fill="currentColor"/>
        </svg>
        {/* Sake bottle */}
        <svg className="w-8 h-8 text-red-400" viewBox="0 0 64 64" fill="currentColor">
          <rect x="24" y="8" width="16" height="8" rx="2" fill="currentColor"/>
          <path d="M20 16 L20 56 Q20 60 32 60 Q44 60 44 56 L44 16 Z" fill="currentColor" opacity="0.7"/>
        </svg>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen relative overflow-hidden transition-colors duration-300 ${
      theme === 'light' 
        ? 'bg-gray-100 text-gray-900' 
        : 'bg-black text-white'
    }`}>
      {cherryBlossom}
      {japanesePattern}
      <div className="mx-auto px-3 pt-3 pb-24 max-w-md relative z-10">
        <Header
          deliveryType={deliveryType}
          addressText={addressText}
          onOpenOrderTypeModal={() => setIsOrderTypeModalOpen(true)}
          onOpenMenu={handleOpenMenu}
          onOpenNotifications={() => setIsNotificationsModalOpen(true)}
          notificationsCount={notificationsCount}
        />

        <CategoryTabs
          categories={categories}
          selectedCategoryId={selectedCategoryId}
          onSelect={(cat) => setSelectedCategoryId(cat.id)}
        />

        <ProductGrid
          products={products}
          loading={loadingProducts}
          onOpenProduct={handleOpenProduct}
          onAddToCart={handleAddToCart}
          onOpenCheckout={handleOpenCheckout}
          initData={initData}
        />



        {/* модалка адреса доставки */}
        <AddressMapModal
          isOpen={isAddressModalOpen}
          initialCoords={coords}
          addressText={addressText}
          onAddressTextChange={setAddressText}
          onConfirm={handleConfirmAddress}
          onClose={handleCloseAddressModal}
        />

        {/* выбор типа заказа */}
        <OrderTypeModal
          isOpen={isOrderTypeModalOpen}
          currentType={deliveryType}
          onSelect={handleChangeDeliveryType}
          onSelectDelivery={() => {
            handleChangeDeliveryType("delivery");
            setIsOrderTypeModalOpen(false);
            setIsAddressModalOpen(true);
          }}
          onSelectPickup={() => {
            handleChangeDeliveryType("pickup");
            setIsOrderTypeModalOpen(false);
            setIsPickupModalOpen(true);
          }}
          onClose={() => setIsOrderTypeModalOpen(false)}
        />

        {/* пункт выдачи для самовывоза */}
        <PickupPointModal
          isOpen={isPickupModalOpen}
          onClose={() => setIsPickupModalOpen(false)}
          onConfirm={async ({ address, coords: pointCoords }) => {
            setIsPickupModalOpen(false);
            setAddressText(address);
            setCoords(pointCoords);
            if (!initData) return;
            try {
              await apiFetch("/api/orders/cart/", {
                initData,
                method: "PATCH",
                body: {
                  delivery_type: "pickup",
                  address_text: address,
                  latitude: pointCoords.lat,
                  longitude: pointCoords.lng,
                },
              });
              loadCart();
            } catch (e) {
              console.error("pickup confirm error", e);
            }
          }}
        />

        {/* бургер-меню */}
        <SideMenu
          isOpen={isSideMenuOpen}
          onClose={() => setIsSideMenuOpen(false)}
          onMenuItemClick={handleMenuItemClick}
        />

        {/* модалка пункта меню */}
        {selectedMenuItem && (
          <ModalContent
            item={selectedMenuItem}
            onClose={handleCloseMenuItem}
          />
        )}

        {/* модалка оформления заказа */}
        {/* новый компактный Cart внизу */}
        <Cart
          cart={cart}
          loadingCart={loadingCart}
          onCheckout={handleOpenCheckout}
        />
      </div>

      {/* Модальные окна вынесены за пределы контейнера для правильного z-index */}
      <ProductModal
        isOpen={Boolean(selectedProduct)}
        product={selectedProduct}
        cartItem={
          selectedProduct && cart
            ? cart.items.find(
                (i) => i.product.id === selectedProduct.id
              )
            : null
        }
        onAddOnce={handleAddOnce}
        onChangeQuantity={handleChangeItemQuantity}
        onClose={handleCloseProduct}
        onOpenCheckout={(product) => {
          handleCloseProduct();
          handleOpenCheckout(product);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        product={checkoutProduct}
        cart={cart}
        initData={initData}
        onConfirm={() => loadCart()}
        onClose={handleCloseCheckout}
        onCartUpdated={loadCart}
      />

      <NotificationsModal
        isOpen={isNotificationsModalOpen}
        onClose={() => setIsNotificationsModalOpen(false)}
      />
    </div>
  );
}