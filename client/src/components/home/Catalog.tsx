import React, { useEffect, useMemo, useState } from 'react';
import { LayoutGroup, motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Property } from '../../types';
import { FILTERS, COLLECTIONS, applyFilters } from '../../lib/stays';
import { useStay } from '../../context/StayContext';
import { EASE } from '../../lib/motion';
import { StayCard } from './StayCard';
import { PropertyDrawer } from './PropertyView';

interface Props {
  stays: Property[];
  loading: boolean;
  title?: string;
  fixedOperation?: 'VENTA' | 'TEMPORARIO';
}

const PAGE_SIZE = 9;

export const Catalog: React.FC<Props> = ({ stays, loading, title = 'Alojamientos y propiedades', fixedOperation }) => {
  const { filter, collection, guests, zone, type, setStay } = useStay();
  const [open, setOpen] = useState<Property | null>(null);
  const [page, setPage] = useState(1);

  const visibleFilters = fixedOperation === 'VENTA'
    ? FILTERS.filter((f) => f.id === 'ALL' || f.id === 'PARKING')
    : FILTERS;

  const list = useMemo(
    () => applyFilters(stays, { filter, collection, guests, zone, type, fixedOperation }),
    [stays, filter, collection, guests, zone, type, fixedOperation]
  );

  useEffect(() => {
    setPage(1);
  }, [filter, collection, guests, zone, type, fixedOperation]);

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(
    () => list.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [list, safePage]
  );

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const activeCol = COLLECTIONS.find((c) => c.id === collection);
  const hasExtra = Boolean(collection || zone || type);

  return (
    <section id="catalogo" className="bg-[#F8F8F6] text-neutral-900 py-10 md:py-14 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 pb-6 border-b border-neutral-200">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8C7355] mb-1">
              Catálogo · {list.length} {list.length === 1 ? 'propiedad' : 'propiedades'}
              {totalPages > 1 ? ` · Página ${safePage} de ${totalPages}` : ''}
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-neutral-900">
              {title}
            </h2>
          </div>

          <LayoutGroup id={`stay-filters-${fixedOperation || 'home'}`}>
            <div
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-neutral-200/70 overflow-x-auto no-scrollbar max-w-full"
              role="tablist"
              aria-label="Filtros de propiedades"
            >
              {visibleFilters.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStay({ filter: f.id })}
                    className={`relative shrink-0 h-9 px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-200 ${
                      active ? 'text-white' : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`pill-${fixedOperation || 'home'}`}
                        transition={{ duration: 0.35, ease: EASE }}
                        className="absolute inset-0 rounded-lg bg-[#0F1115] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{f.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        {hasExtra && (
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <span className="text-xs text-neutral-500">Filtros activos:</span>
            {[activeCol?.title, zone, type && type.toLowerCase()].filter(Boolean).map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 text-xs font-medium bg-white border border-neutral-200 text-neutral-700 px-2.5 py-1 rounded-md"
              >
                {t}
              </span>
            ))}
            <button
              type="button"
              onClick={() => setStay({ collection: '', zone: '', type: '' })}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F3D5E] hover:underline ml-1"
            >
              <X className="w-3.5 h-3.5" /> Limpiar filtros
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="aspect-[4/3] rounded-xl bg-neutral-200 animate-pulse" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="py-14 text-center bg-white rounded-xl border border-neutral-200 mt-8 px-4">
            <p className="font-display text-lg font-semibold text-neutral-900">
              No encontramos propiedades con esa combinación.
            </p>
            <p className="text-sm text-neutral-500 mt-1">
              Probá ampliando la búsqueda o consultanos directo por WhatsApp.
            </p>
            <button
              type="button"
              onClick={() => setStay({ filter: 'ALL', collection: '', zone: '', type: '', guests: '2' })}
              className="mt-4 h-10 px-5 rounded-lg bg-[#0F1115] text-white text-sm font-medium hover:bg-neutral-800 transition-colors"
            >
              Ver todas las propiedades
            </button>
          </div>
        ) : (
          <>
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              <AnimatePresence mode="popLayout">
                {paginated.map((p) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <StayCard property={p} onOpen={setOpen} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>

            {totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => goToPage(safePage - 1)}
                  disabled={safePage === 1}
                  className="h-9 px-3 rounded-lg border border-neutral-200 bg-white text-xs sm:text-sm font-medium text-neutral-700 hover:border-neutral-900 disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Anterior</span>
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => goToPage(n)}
                      className={`w-9 h-9 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                        n === safePage
                          ? 'bg-[#0F1115] text-white'
                          : 'bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-900'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => goToPage(safePage + 1)}
                  disabled={safePage === totalPages}
                  className="h-9 px-3 rounded-lg border border-neutral-200 bg-white text-xs sm:text-sm font-medium text-neutral-700 hover:border-neutral-900 disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1 transition-colors"
                >
                  <span>Siguiente</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <PropertyDrawer property={open} onClose={() => setOpen(null)} />
    </section>
  );
};
