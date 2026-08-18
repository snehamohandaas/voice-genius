import { Check } from 'lucide-react';

import { CURRENT_PRODUCT } from '../constants';
import products from '../data/products';

/** Checkbox grid letting a visitor register interest in other products. */
export default function ProductSelector({ selected, onToggle }) {
  return (
    <div className="flex flex-col w-11/12 max-w-5xl mx-auto">
      <span className="font-bold text-base mb-4">Product interested</span>

      <div className="max-w-5xl w-full flex justify-center">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full">
          {products.map((product) => {
            const isSelected = selected.includes(product.name);
            // The current product is always selected and cannot be cleared.
            const isLocked = product.name === CURRENT_PRODUCT;

            return (
              <label
                key={product.name}
                title={isLocked ? 'Always included' : 'Select your choice'}
                className={`flex items-center gap-4 rounded-xl p-3 transition-all duration-300 border ${
                  isLocked
                    ? 'border-blue-500 bg-blue-100 cursor-default'
                    : isSelected
                      ? 'border-blue-500 bg-blue-100 shadow-md hover:bg-blue-200 cursor-pointer'
                      : 'border-gray-100 bg-blue-50 hover:bg-blue-100 cursor-pointer'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  disabled={isLocked}
                  onChange={(event) => onToggle(product.name, event.target.checked)}
                  className="hidden"
                />

                <div
                  className={`relative flex-shrink-0 w-4 h-4 rounded border-2 transition-all duration-300 ${
                    isSelected
                      ? 'bg-blue-500 border-blue-500'
                      : 'border-gray-300 hover:border-blue-400'
                  }`}
                >
                  {isSelected && (
                    <Check className="absolute -top-0.5 -left-0.5 w-5 h-5 text-white" />
                  )}
                </div>

                <a
                  href={product.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-gray-800 hover:text-blue-500 no-underline"
                  title="Click here to view app"
                >
                  {product.name}
                </a>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
