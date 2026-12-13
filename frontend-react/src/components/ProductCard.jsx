import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export function ProductCard({ product, index, layoutVariant = 'standard', onSelect }) {
  const [imageError, setImageError] = useState(false);

  const isWideFeature = layoutVariant === 'wide';
  const aspectClass = isWideFeature ? 'aspect-[5/4] lg:aspect-[16/11]' : 'aspect-[4/5]';

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay: Math.min((index % 5) * 0.06, 0.24), ease: [0.22, 1, 0.36, 1] }}
      className={
        isWideFeature
          ? 'md:col-span-7'
          : layoutVariant === 'tallPair'
            ? 'md:col-span-5'
            : 'md:col-span-4'
      }
    >
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="group flex h-full w-full flex-col border border-hairline bg-travertine text-left transition-colors duration-300 hover:border-champagne focus:outline-none focus-visible:border-espresso"
      >
        {/* Top Meta Strip */}
        <div className="flex w-full items-center justify-between gap-2 border-b border-hairline px-5 py-3.5">
          <span className="truncate font-sans text-[10px] uppercase tracking-widestLabel text-mutedInk">
            {product.category || 'Formulation'}
          </span>
          <span
            className={`shrink-0 font-sans text-[10px] uppercase tracking-widestLabel ${
              product.inStock ? 'text-champagne' : 'text-mutedInk/70'
            }`}
          >
            {product.inStock ? 'Available' : 'Out of Stock'}
          </span>
        </div>

        {/* Photographic Plate */}
        <div className={`relative w-full overflow-hidden border-b border-hairline bg-alabaster ${aspectClass}`}>
          {product.imageUrl && !imageError ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              onError={() => setImageError(true)}
              className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] ${
                product.inStock ? '' : 'opacity-70 grayscale-[35%]'
              }`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
              <span className="font-sans text-[10px] uppercase tracking-widestLabel text-champagne">
                Suguna Archive
              </span>
              <span className="mt-2 font-serif text-2xl italic tracking-editorial text-mutedInk">
                {product.name}
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1 border border-hairline bg-alabaster/90 px-2.5 py-1 font-sans text-[10px] uppercase tracking-widestLabel text-espresso opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <span>Inspect</span>
            <ArrowUpRight className="h-3 w-3 text-champagne" strokeWidth={1.5} />
          </div>
        </div>

        {/* Editorial Body */}
        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            {product.brand && (
              <p className="font-sans text-[10px] uppercase tracking-widestLabel text-champagne">
                {product.brand}
              </p>
            )}
            <h3 className="mt-1 font-serif text-2xl font-medium leading-tight tracking-editorial text-espresso transition-colors group-hover:text-champagne sm:text-[1.65rem]">
              {product.name}
            </h3>
            {product.description && (
              <p className="mt-3 line-clamp-2 font-sans text-xs font-light leading-relaxedBody text-mutedInk sm:text-[13px]">
                {product.description}
              </p>
            )}
          </div>

          <div className="mt-6 flex items-baseline justify-between border-t border-hairline pt-4">
            <span className="font-sans text-sm font-medium text-espresso">
              {formatINR(product.price)}
            </span>
            <span className="font-sans text-[10px] uppercase tracking-widestLabel text-mutedInk transition-colors group-hover:text-espresso">
              Quick View &rarr;
            </span>
          </div>
        </div>
      </button>
    </motion.article>
  );
}
