import { MapPin } from 'lucide-react';

export function EmptyCollectionState({ error, isConfigured }) {
  return (
    <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
      <div className="border border-hairline bg-travertine p-8 sm:p-14 lg:p-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-sans text-[11px] uppercase tracking-widestLabel text-champagne">
            Suguna Beauty Salon · Archive
          </p>
          <h2 className="mt-6 font-serif text-3xl font-normal leading-snug tracking-editorial text-espresso sm:text-4xl">
            Our curated collection is currently being updated. Visit us at M.M.S Complex,
            Pudupattinam, Kalpakkam.
          </h2>
          {error && (
            <p className="mt-5 font-sans text-xs leading-relaxedBody text-mutedInk">
              {error}
            </p>
          )}
          {!isConfigured && !error && (
            <p className="mt-5 font-sans text-xs leading-relaxedBody text-mutedInk">
              Live catalog connection is awaiting Firebase environment configuration.
            </p>
          )}
          <div className="mt-10 inline-flex items-center gap-2 border-t border-hairline pt-6 font-sans text-[11px] uppercase tracking-widestLabel text-mutedInk">
            <MapPin className="h-3.5 w-3.5 text-champagne" strokeWidth={1.5} />
            <span>M.M.S Complex, Pudupattinam, Kalpakkam</span>
          </div>
        </div>
      </div>
    </div>
  );
}
