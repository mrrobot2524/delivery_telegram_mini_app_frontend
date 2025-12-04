// src/components/CategoryTabs.jsx
import React from "react";
import { useTheme } from "../contexts/ThemeContext";

export default function CategoryTabs({
  categories,
  selectedCategoryId,
  onSelect,
}) {
  const { theme } = useTheme();
  
  return (
    <div className={`flex gap-2 pb-3 overflow-x-auto scrollbar-hide border-b transition-colors duration-300 ${
      theme === 'light' ? 'border-gray-200' : 'border-gray-800'
    }`}>
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat)}
          className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
            selectedCategoryId === cat.id
              ? "bg-red-600 text-white shadow-md"
              : theme === 'light'
                ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
}