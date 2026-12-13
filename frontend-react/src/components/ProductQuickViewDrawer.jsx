import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { formatINR, getSafeExternalUrl } from '../utils/formatters';

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.8;
const ZOOM_STEP = 0.6;

export function ProductQuickViewDrawer({ product, onClose }) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [imageError, setImageError] = useState(false);

  const viewportRef = useRef(null);
  const dragStartRef = useRef({ clientX: 0, clientY: 0, startX: 0, startY: 0, moved: false });

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setImageError(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  const clampPan = (nextX, nextY, targetZoom) => {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect || targetZoom <= 1) {
      return { x: 0, y: 0 };
    }
    const maxOffsetX = ((targetZoom - 1) * rect.width) / 2;
    const maxOffsetY = ((targetZoom - 1) * rect.height) / 2;
    return {
      x: Math.max(-maxOffsetX, Math.min(maxOffsetX, nextX)),
      y: Math.max(-maxOffsetY, Math.min(maxOffsetY, nextY)),
    };
  };

  const applyZoom = (nextZoom) => {
    const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(nextZoom.toFixed(2))));
    setZoom(clamped);
    setPan((prev) => clampPan(prev.x, prev.y, clamped));
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (event) => {
    if (!product?.imageUrl || imageError) return;
    dragStartRef.current = {
      clientX: event.clientX,
      clientY: event.clientY,
      startX: pan.x,
      startY: pan.y,
      moved: false,
    };
    if (zoom > 1) {
      setIsDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };

  const handlePointerMove = (event) => {
    if (!isDragging || zoom <= 1) return;
    const dx = event.clientX - dragStartRef.current.clientX;
    const dy = event.clientY - dragStartRef.current.clientY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      dragStartRef.current.moved = true;
    }
    setPan(clampPan(dragStartRef.current.startX + dx, dragStartRef.current.startY + dy, zoom));
  };

  const handlePointerUp = (event) => {
    if (isDragging) {
      setIsDragging(false);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    }
    if (!dragStartRef.current.moved) {
      if (zoom === 1) {
        applyZoom(2.2);
      } else {
        handleResetView();
      }
    }
  };

  const safeOrderUrl = product ? getSafeExternalUrl(product.orderUrl) : null;

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-40 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={product.name}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={onClose}
            className="fixed inset-0 bg-espresso/30 backdrop-blur-[2px]"
          />

          {/* Slide-over Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-hairline bg-alabaster lg:max-w-3xl"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-hairline px-6 py-4 sm:px-8">
              <div className="flex items-center gap-3">
                <span className="font-sans text-[10px] uppercase tracking-widestLabel text-champagne">
                  {product.category || 'Formulation'}
                </span>
                <span className="text-hairline">/</span>
                <span className="font-sans text-[10px] uppercase tracking-widestLabel text-mutedInk">
                  {product.inStock ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close product viewer"
                className="inline-flex h-9 w-9 items-center justify-center border border-hairline bg-travertine text-espresso transition-colors hover:border-espresso"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
              {/* High-Resolution Zoom & Pan Inspection Viewport */}
              <div className="border border-hairline bg-travertine p-3 sm:p-4">
                <div
                  ref={viewportRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={() => setIsDragging(false)}
                  className={`relative aspect-[4/3] w-full select-none overflow-hidden border border-hairline bg-alabaster sm:aspect-[16/11] ${
                    zoom > 1
                      ? isDragging
                        ? 'cursor-grabbing'
                        : 'cursor-grab'
                      : product.imageUrl && !imageError
                        ? 'cursor-zoom-in'
                        : 'cursor-default'
                  }`}
                >
                  {product.imageUrl && !imageError ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      draggable={false}
                      onError={() => setImageError(true)}
                      style={{
                        transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                      }}
                      className={`h-full w-full object-contain transition-transform ${
                        isDragging ? 'duration-0' : 'duration-200 ease-out'
                      }`}
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                      <span className="font-sans text-[10px] uppercase tracking-widestLabel text-champagne">
                        Suguna Beauty Salon
                      </span>
                      <span className="mt-2 font-serif text-3xl italic text-mutedInk">
                        {product.name}
                      </span>
                    </div>
                  )}
                </div>

                {/* Inspection Controls */}
                {product.imageUrl && !imageError && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3">
                    <p className="font-sans text-[10px] uppercase tracking-widestLabel text-mutedInk">
                      {zoom > 1 ? 'Drag to pan · Click to reset' : 'Click image to inspect'}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => applyZoom(zoom - ZOOM_STEP)}
                        disabled={zoom <= MIN_ZOOM}
                        aria-label="Zoom out"
                        className="inline-flex h-8 w-8 items-center justify-center border border-hairline bg-alabaster text-espresso transition-colors hover:border-espresso disabled:opacity-40"
                      >
                        <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                      <span className="min-w-[3.5rem] text-center font-sans text-[11px] uppercase tracking-widestLabel text-espresso">
                        {Math.round(zoom * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => applyZoom(zoom + ZOOM_STEP)}
                        disabled={zoom >= MAX_ZOOM}
                        aria-label="Zoom in"
                        className="inline-flex h-8 w-8 items-center justify-center border border-hairline bg-alabaster text-espresso transition-colors hover:border-espresso disabled:opacity-40"
                      >
                        <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={handleResetView}
                        disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
                        aria-label="Reset zoom"
                        className="inline-flex h-8 w-8 items-center justify-center border border-hairline bg-alabaster text-espresso transition-colors hover:border-espresso disabled:opacity-40"
                      >
                        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Product Title & Price */}
              <div className="mt-8 border-b border-hairline pb-6">
                {product.brand && (
                  <p className="font-sans text-[11px] uppercase tracking-widestLabel text-champagne">
                    {product.brand}
                  </p>
                )}
                <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-baseline">
                  <h2 className="font-serif text-3xl font-medium leading-tight tracking-editorial text-espresso sm:text-4xl">
                    {product.name}
                  </h2>
                  <p className="shrink-0 font-sans text-xl font-medium text-espresso">
                    {formatINR(product.price)}
                  </p>
                </div>
                {product.volume && (
                  <p className="mt-2 font-sans text-xs uppercase tracking-widestLabel text-mutedInk">
                    Edition / Size: {product.volume}
                  </p>
                )}
              </div>

              {/* Editorial Formulation Specs */}
              <div className="mt-6 space-y-6">
                {product.description && (
                  <div>
                    <h3 className="font-sans text-[11px] uppercase tracking-widestLabel text-mutedInk">
                      Editorial Note
                    </h3>
                    <p className="mt-2 font-sans text-sm font-light leading-relaxedBody text-espresso">
                      {product.description}
                    </p>
                  </div>
                )}

                {product.ingredients && (
                  <div className="border-t border-hairline pt-6">
                    <h3 className="font-sans text-[11px] uppercase tracking-widestLabel text-mutedInk">
                      Key Ingredients &amp; Composition
                    </h3>
                    <p className="mt-2 font-sans text-sm font-light leading-relaxedBody text-espresso">
                      {product.ingredients}
                    </p>
                  </div>
                )}

                {product.usage && (
                  <div className="border-t border-hairline pt-6">
                    <h3 className="font-sans text-[11px] uppercase tracking-widestLabel text-mutedInk">
                      Application &amp; Ritual
                    </h3>
                    <p className="mt-2 font-sans text-sm font-light leading-relaxedBody text-espresso">
                      {product.usage}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Footer Order Routing CTA */}
            <div className="border-t border-hairline bg-travertine px-6 py-5 sm:px-8">
              {!product.inStock ? (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <span className="font-sans text-xs uppercase tracking-widestLabel text-mutedInk">
                    Currently Out of Stock
                  </span>
                  <span className="font-sans text-xs text-mutedInk">
                    Inquire at M.M.S Complex, Pudupattinam, Kalpakkam
                  </span>
                </div>
              ) : safeOrderUrl ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-sans text-[10px] uppercase tracking-widestLabel text-mutedInk">
                      Direct Order Routing
                    </p>
                    <p className="mt-0.5 font-sans text-xs text-espresso">
                      Redirects to our designated order channel
                    </p>
                  </div>
                  <a
                    href={safeOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 border border-espresso bg-espresso px-7 py-3.5 font-sans text-xs uppercase tracking-widestLabel text-alabaster transition-colors hover:border-champagne hover:bg-champagne"
                  >
                    <span>Order Product</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                  </a>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <span className="font-sans text-xs uppercase tracking-widestLabel text-espresso">
                    Available In-Salon Only
                  </span>
                  <span className="font-sans text-xs text-mutedInk">
                    M.M.S Complex, Pudupattinam
                  </span>
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
