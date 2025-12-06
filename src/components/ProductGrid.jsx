import React, { useState } from "react";
import ProductCard from "./ProductCard";

export default function ProductGrid({ products, loading, onOpenProduct, onAddToCart, onOpenCheckout, initData }) {
  const [likedIds, setLikedIds] = useState(new Set());

  if (loading) {
    return (
      <div className="mt-4 text-slate-400 text-sm">
        Загрузка меню...
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="mt-4 text-slate-400 text-sm">
        В этой категории пока нет товаров.
      </div>
    );
  }

  return (
    <div className="gap-3 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 mt-4">
      {products.map((product, index) => {
        const liked = likedIds.has(product.id);

        return (
          <div
            key={product.id}
            className="animate-fadeIn"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <ProductCard
              product={product}
              initData={initData}
              onOpenProduct={onOpenProduct}
              onAddToCart={onAddToCart}
              onOpenCheckout={onOpenCheckout}
              showLikeButton={true}
            />
          </div>
        );
      })}
    </div>
  );
}