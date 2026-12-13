import { motion } from 'framer-motion';

export function CategoryFilter({ categories, activeCategory, onSelectCategory, totalVisible }) {
  if (!categories || categories.length <= 1) {
    return null;
  }

  return (
    <div className="sticky top-[73px] z-20 border-b border-hairline bg-alabaster/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <div
          role="tablist"
          aria-label="Product categories"
          className="flex items-center gap-6 overflow-x-auto pb-1 sm:pb-0"
        >
          {categories.map((category) => {
            const isActive = category === activeCategory;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onSelectCategory(category)}
                className={`relative shrink-0 pb-1.5 font-sans text-xs uppercase tracking-widestLabel transition-colors focus:outline-none ${
                  isActive ? 'text-espresso' : 'text-mutedInk hover:text-espresso'
                }`}
              >
                {category}
                {isActive && (
                  <motion.span
                    layoutId="category-active-rule"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-champagne"
                  />
                )}
              </button>
            );
          })}
        </div>

        <p className="shrink-0 font-sans text-[11px] uppercase tracking-widestLabel text-mutedInk">
          Showing {String(totalVisible).padStart(2, '0')}
        </p>
      </div>
    </div>
  );
}
