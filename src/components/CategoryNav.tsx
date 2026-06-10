import { Category } from '../types';
import * as Icons from 'lucide-react';
import { motion } from 'motion/react';

interface CategoryNavProps {
  categories: Category[];
  selectedCategory: string | null;
  onSelectCategory: (id: string | null) => void;
}

export function CategoryNav({ categories, selectedCategory, onSelectCategory }: CategoryNavProps) {
  // Safe helper to grab icons dynamically
  const renderIcon = (iconName: string | undefined, colorClass: string) => {
    if (!iconName) return <Icons.Leaf className={colorClass} size={24} />;
    const IconComponent = (Icons as any)[iconName];
    if (IconComponent) {
      return <IconComponent className={colorClass} size={24} />;
    }
    return <Icons.Leaf className={colorClass} size={24} />;
  };

  return (
    <div id="category-navigation" className="py-6 border-b border-gray-100 bg-white sticky top-0 z-10 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <span className="w-1.5 h-6 bg-red-600 rounded-full inline-block"></span>
            Shop by Category <span className="font-mono text-xs text-gray-400">ক্যাটাগরি</span>
          </h2>
          {selectedCategory && (
            <button
              id="clear-category-filter"
              onClick={() => onSelectCategory(null)}
              className="text-xs font-semibold text-blue-600 hover:text-red-600 transition-colors flex items-center gap-1 cursor-pointer"
            >
              Show All Products <Icons.X size={14} />
            </button>
          )}
        </div>

        {/* Scrollable container on mobile, flex wrap on desktop */}
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none snap-x md:flex-wrap md:justify-center">
          {/* All Categories Item */}
          <button
            id="category-item-all"
            onClick={() => onSelectCategory(null)}
            className={`cursor-pointer snap-start flex-none flex flex-col items-center justify-center p-3 rounded-2xl w-24 h-24 transition-all duration-300 border-2 select-none ${
              selectedCategory === null
                ? 'border-red-600 bg-red-50/50 shadow-md transform scale-105'
                : 'border-transparent bg-gray-50 hover:bg-gray-100 hover:border-gray-200'
            }`}
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${selectedCategory === null ? 'bg-red-600 text-white' : 'bg-white text-gray-700 shadow-sm'}`}>
              <Icons.LayoutGrid size={22} />
            </div>
            <span className="text-[11px] font-bold mt-2 text-gray-800 text-center leading-tight">All Items</span>
          </button>

          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                id={`category-item-${cat.id}`}
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`cursor-pointer snap-start flex-none flex flex-col items-center justify-center p-3 rounded-2xl w-24 h-24 transition-all duration-300 border-2 select-none ${
                  isSelected
                    ? 'border-red-600 bg-red-50/50 shadow-md transform scale-105'
                    : 'border-transparent bg-gray-50 hover:bg-gray-100 hover:border-gray-200'
                }`}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${isSelected ? 'bg-red-600 text-white' : 'bg-white text-gray-700 shadow-sm'}`}>
                  {renderIcon(cat.icon, isSelected ? 'text-white' : 'text-blue-900')}
                </div>
                <span className="text-[11px] font-bold mt-2 text-gray-800 text-center line-clamp-1 w-full leading-tight">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
