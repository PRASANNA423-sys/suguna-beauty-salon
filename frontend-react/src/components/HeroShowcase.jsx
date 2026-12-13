import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export function HeroShowcase({ featuredProduct, onInspectProduct }) {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const frameY = useTransform(scrollYProgress, [0, 1], [0, 44]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const ruleScale = useTransform(scrollYProgress, [0, 0.7], [1, 0.88]);

  return (
    <section
      id="top"
      ref={containerRef}
      className="relative border-b border-hairline bg-alabaster"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
        {/* Left Editorial Column */}
        <motion.div
          style={{ y: copyY }}
          className="flex flex-col justify-between border-b border-hairline px-5 py-14 sm:px-8 sm:py-20 lg:col-span-7 lg:border-b-0 lg:border-r lg:px-12 lg:py-24"
        >
          <div>
            <p className="font-sans text-[11px] uppercase tracking-widestLabel text-champagne">
              Curated Lookbook · Kalpakkam
            </p>
            <h1 className="mt-6 max-w-2xl font-serif text-5xl font-normal leading-[0.98] tracking-editorial text-espresso sm:text-6xl lg:text-[4.5rem]">
              Formulations chosen for quiet, enduring ritual.
            </h1>
            <p className="mt-8 max-w-xl font-sans text-sm font-light leading-relaxedBody text-mutedInk sm:text-base">
              An intimate archive of skincare, haircare, and salon-selected beauty objects curated at{' '}
              <span className="text-espresso">Suguna Beauty Salon</span> in M.M.S Complex, Pudupattinam.
              Inspect each formulation in detail and route your order directly.
            </p>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-hairline pt-8">
            <a
              href="#collection"
              className="group inline-flex items-center gap-3 border border-espresso bg-espresso px-6 py-3.5 font-sans text-xs uppercase tracking-widestLabel text-alabaster transition-colors hover:border-champagne hover:bg-champagne"
            >
              <span>Explore Archive</span>
              <ArrowDownRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                strokeWidth={1.5}
              />
            </a>

            <div className="text-left sm:text-right">
              <p className="font-sans text-[11px] uppercase tracking-widestLabel text-mutedInk">
                Salon Address
              </p>
              <p className="mt-1 font-serif text-lg tracking-editorial text-espresso">
                M.M.S Complex, Pudupattinam, Kalpakkam
              </p>
            </div>
          </div>
        </motion.div>

        {/* Right Sticky / Scroll-Linked Lookbook Frame */}
        <div className="relative flex items-center justify-center bg-travertine/55 px-5 py-12 sm:px-8 sm:py-16 lg:col-span-5 lg:px-10 lg:py-16">
          <motion.div
            style={{ y: frameY, scale: ruleScale }}
            className="w-full max-w-md border border-hairline bg-travertine p-5 sm:p-6"
          >
            {featuredProduct ? (
              <button
                type="button"
                onClick={() => onInspectProduct(featuredProduct)}
                className="group block w-full text-left focus:outline-none"
              >
                <div className="flex items-center justify-between border-b border-hairline pb-3">
                  <span className="font-sans text-[10px] uppercase tracking-widestLabel text-champagne">
                    Featured Plate
                  </span>
                  <span className="font-sans text-[10px] uppercase tracking-widestLabel text-mutedInk">
                    {featuredProduct.category || 'Edition'}
                  </span>
                </div>

                <div className="relative mt-4 aspect-[4/5] w-full overflow-hidden border border-hairline bg-alabaster">
                  {featuredProduct.imageUrl ? (
                    <img
                      src={featuredProduct.imageUrl}
                      alt={featuredProduct.name}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center px-6 text-center">
                      <span className="font-serif text-2xl italic text-mutedInk">
                        {featuredProduct.name}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-4 pt-1">
                  <div>
                    <h2 className="font-serif text-2xl font-medium tracking-editorial text-espresso transition-colors group-hover:text-champagne">
                      {featuredProduct.name}
                    </h2>
                    <p className="mt-1 font-sans text-xs text-mutedInk">
                      Inspect formulation &rarr;
                    </p>
                  </div>
                  <span className="font-sans text-sm font-medium text-espresso">
                    {formatINR(featuredProduct.price)}
                  </span>
                </div>
              </button>
            ) : (
              <div className="flex flex-col justify-between border border-hairline bg-alabaster p-8 sm:min-h-[420px]">
                <div className="flex items-center justify-between border-b border-hairline pb-3">
                  <span className="font-sans text-[10px] uppercase tracking-widestLabel text-champagne">
                    Atelier Index
                  </span>
                  <span className="font-sans text-[10px] uppercase tracking-widestLabel text-mutedInk">
                    Kalpakkam
                  </span>
                </div>

                <div className="my-12 space-y-4">
                  <p className="font-serif text-3xl italic leading-snug tracking-editorial text-espresso">
                    &ldquo;Texture, botanical clarity, and considered daily care.&rdquo;
                  </p>
                  <p className="font-sans text-xs leading-relaxedBody text-mutedInk">
                    Suguna Beauty Salon curates authentic beauty and skincare formulations available
                    for direct order routing.
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-hairline pt-4 font-sans text-[10px] uppercase tracking-widestLabel text-mutedInk">
                  <span>M.M.S Complex</span>
                  <span>Pudupattinam</span>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
