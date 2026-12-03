import React, { useMemo, useState } from 'react';
import { LayoutGroup, motion, AnimatePresence } from 'framer-motion';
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
}

export const Catalog: React.FC<Props> = ({ stays, loading, title = 'Estadías disponibles' }) => {
  const { filter, collection, guests, zone, type, setStay } = useStay();
  const [open, setOpen] = useState<Property | null>(null);

  const list = useMemo(
    () => applyFilters(stays, { filter, collection, guests, zone, type }),
    [stays, filter, collection, guests, zone, type]
  );
  const activeCol = COLLECTIONS.find((c) => c.id === collection);
  const hasExtra = collection || zone || type;

  return (
    <section id="catalogo" className="bg-white text-obsidian scroll-mt-16">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 pb-8 border-b border-hairline">
          <div>
            <p className="mono-label text-obsidian/50 mb-4">Catálogo · {list.length} {list.length === 1 ? 'estadía' : 'estadías'}</p>
            <h2 className="display display-lg !font-light">{title}</h2>
          </div>

          <LayoutGroup id="stay-filters">
            <div className="flex gap-1 overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0" role="tablist" aria-label="Filtros de estadías">
              {FILTERS.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStay({ filter: f.id })}
                    className={`relative shrink-0 px-5 py-3 mono-label transition-colors duration-300 ${active ? 'text-ivory' : 'text-obsidian/60 hover:text-obsidian'}`}
                  >
                    {active && (
                      <motion.span
                        layoutId="pill"
                        transition={{ duration: 0.55, ease: EASE }}
                        className="absolute inset-0 bg-obsidian"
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
          <div className="flex flex-wrap items-center gap-3 mt-6">
            <span className="mono-label text-obsidian/45 text-[0.65rem]">Filtrando por</span>
            {[activeCol?.title, zone, type && type.toLowerCase()].filter(Boolean).map((t) => (
              <span key={t} className="mono-label text-[0.65rem] bg-paper px-3 py-1.5">{t}</span>
            ))}
            <button onClick={() => setStay({ collection: '', zone: '', type: '' })} className="mono-label text-[0.65rem] text-coast underline underline-offset-4">
              Limpiar
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-16 mt-12">
            {[1, 2].map((n) => (
              <div key={n} className="aspect-[16/10] bg-paper animate-pulse" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="py-24 text-center">
            <p className="display display-md !font-light">Sin resultados para esta combinación.</p>
            <button
              onClick={() => setStay({ filter: 'ALL', collection: '', zone: '', type: '', guests: '2' })}
              className="mt-6 mono-label border border-obsidian/25 px-6 py-3 hover:border-obsidian transition-colors"
            >
              Ver todas las estadías
            </button>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-16 mt-12">
            <AnimatePresence mode="popLayout">
              {list.map((p) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: EASE }}
                >
                  <StayCard property={p} onOpen={setOpen} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <PropertyDrawer property={open} onClose={() => setOpen(null)} />
    </section>
  );
};
