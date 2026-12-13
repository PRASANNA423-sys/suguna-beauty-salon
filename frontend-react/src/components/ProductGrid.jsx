import { ProductCard } from './ProductCard';

function getLayoutVariant(index, totalCount) {
  if (totalCount <= 2) {
    return index === 0 ? 'wide' : 'tallPair';
  }
  const slot = index % 5;
  if (slot === 0) return 'wide';
  if (slot === 1) return 'tallPair';
  return 'standard';
}

export function ProductGrid({ products, activeCategory, onSelectProduct }) {
  return (
    <section id="collection" className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
      <div className="mb-10 flex flex-col justify-between gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-sans text-[11px] uppercase tracking-widestLabel text-champagne">
            Curated Catalogue
          </p>
          <h2 className="mt-2 font-serif text-3xl font-normal tracking-editorial text-espresso sm:text-4xl">
            {activeCategory === 'All' ? 'All Formulations' : activeCategory}
          </h2>
        </div>
        <p className="max-w-sm font-sans text-xs leading-relaxedBody text-mutedInk">
          Select any piece to inspect high-resolution details, formulation notes, and direct order
          routing.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12 lg:gap-8">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            index={index}
            layoutVariant={getLayoutVariant(index, products.length)}
            onSelect={onSelectProduct}
          />
        ))}
      </div>
    </section>
  );
}
