import { MapPin } from 'lucide-react';

export function Header({ productCount, loading }) {
  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-alabaster/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
        <div className="flex flex-col">
          <a
            href="#top"
            className="font-serif text-2xl font-medium tracking-editorial text-espresso transition-colors hover:text-champagne sm:text-[1.75rem]"
          >
            Suguna Beauty Salon
          </a>
          <p className="mt-0.5 flex items-center gap-1.5 font-sans text-[11px] font-normal uppercase tracking-widestLabel text-mutedInk">
            <MapPin className="h-3 w-3 shrink-0 text-champagne" strokeWidth={1.5} />
            <span>M.M.S Complex, Pudupattinam, Kalpakkam</span>
          </p>
        </div>

        <nav aria-label="Primary" className="flex items-center gap-6">
          <a
            href="#collection"
            className="hidden font-sans text-xs uppercase tracking-widestLabel text-espresso transition-colors hover:text-champagne sm:inline-block"
          >
            Collection
          </a>
          <span className="border border-hairline bg-travertine px-3 py-1.5 font-sans text-[11px] uppercase tracking-widestLabel text-espresso">
            {loading
              ? 'Syncing'
              : `${String(productCount).padStart(2, '0')} ${productCount === 1 ? 'Formulation' : 'Formulations'}`}
          </span>
        </nav>
      </div>
    </header>
  );
}
