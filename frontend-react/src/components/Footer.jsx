export function Footer() {
  return (
    <footer className="border-t border-hairline bg-travertine/60">
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-5 py-12 sm:flex-row sm:items-end sm:px-8 lg:px-12">
        <div>
          <p className="font-serif text-2xl font-medium tracking-editorial text-espresso">
            Suguna Beauty Salon
          </p>
          <p className="mt-2 font-sans text-xs leading-relaxedBody text-mutedInk">
            M.M.S Complex, Pudupattinam, Kalpakkam
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="font-sans text-[10px] uppercase tracking-widestLabel text-champagne">
            Curated Product Showcase
          </p>
          <p className="mt-1 font-sans text-xs text-mutedInk">
            &copy; {new Date().getFullYear()} Suguna Beauty Salon. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
