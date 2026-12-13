import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { HeroShowcase } from './components/HeroShowcase';
import { CategoryFilter } from './components/CategoryFilter';
import { ProductGrid } from './components/ProductGrid';
import { EmptyCollectionState } from './components/EmptyCollectionState';
import { ProductQuickViewDrawer } from './components/ProductQuickViewDrawer';
import { Footer } from './components/Footer';
import { useProducts } from './hooks/useProducts';

export default function App() {
  const { products, categories, loading, error, isConfigured } = useProducts();
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProductId, setSelectedProductId] = useState(null);

  useEffect(() => {
    if (!categories.includes(activeCategory)) {
      setActiveCategory('All');
    }
  }, [categories, activeCategory]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'All') {
      return products;
    }
    return products.filter((item) => item.category === activeCategory);
  }, [products, activeCategory]);

  const featuredProduct = useMemo(() => {
    if (products.length === 0) return null;
    return products.find((item) => item.inStock) || products[0];
  }, [products]);

  const selectedProduct = useMemo(() => {
    if (!selectedProductId) return null;
    return products.find((item) => item.id === selectedProductId) || null;
  }, [products, selectedProductId]);

  return (
    <div className="relative flex min-h-screen flex-col bg-alabaster text-espresso">
      {/* Subtle 2% fine-paper grain overlay */}
      <div className="paper-grain" aria-hidden="true" />

      <Header productCount={products.length} loading={loading} />

      <main className="flex-1">
        <HeroShowcase
          featuredProduct={featuredProduct}
          onInspectProduct={(product) => setSelectedProductId(product.id)}
        />

        {loading ? (
          <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              {['md:col-span-7', 'md:col-span-5', 'md:col-span-4', 'md:col-span-4', 'md:col-span-4'].map(
                (colClass, idx) => (
                  <div
                    key={idx}
                    className={`${colClass} border border-hairline bg-travertine p-6`}
                  >
                  <div className="aspect-[4/5] w-full animate-pulse bg-alabaster" />
                  <div className="mt-5 h-5 w-2/3 animate-pulse bg-alabaster" />
                  <div className="mt-3 h-4 w-1/3 animate-pulse bg-alabaster" />
                </div>
              ))}
            </div>
          </section>
        ) : products.length === 0 ? (
          <EmptyCollectionState error={error} isConfigured={isConfigured} />
        ) : (
          <>
            <CategoryFilter
              categories={categories}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              totalVisible={filteredProducts.length}
            />
            <ProductGrid
              products={filteredProducts}
              activeCategory={activeCategory}
              onSelectProduct={(product) => setSelectedProductId(product.id)}
            />
          </>
        )}
      </main>

      <Footer />

      <ProductQuickViewDrawer
        product={selectedProduct}
        onClose={() => setSelectedProductId(null)}
      />
    </div>
  );
}
