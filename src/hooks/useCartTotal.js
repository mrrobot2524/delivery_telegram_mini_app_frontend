import { useMemo } from "react";

export function useCartTotal(cart) {
  return useMemo(() => {
    if (!cart) {
      return { itemsTotal: 0, deliveryPrice: 0, totalPrice: 0 };
    }
    
    const itemsTotal = cart?.items_total_price || cart?.total_price || 0;
    const deliveryPrice = cart?.delivery_price > 0 ? cart?.delivery_price : 0;
    const totalPrice = itemsTotal + deliveryPrice;
    
    return { itemsTotal, deliveryPrice, totalPrice };
  }, [cart]);
}