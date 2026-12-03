import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Property } from '../../types';
import { COLLECTIONS } from '../../lib/stays';
import { useStay } from '../../context/StayContext';
import { useLenis } from 'lenis/react';
import { EASE } from '../../lib/motion';

const SPAN = [
  'md:col-span-7 h-52 sm:h-60',
  'md:col-span-5 h-52 sm:h-60',
  'md:col-span-5 h-52 sm:h-60',
  'md:col-span-7 h-52 sm:h-60',
];

export const Collections: React.FC<{ stays: Property[] }> = ({ stays }) => {
  const { setStay } = useStay();
  const lenis = useLenis();

  const pick = (id: string) => {
    setStay({ collection: id, filter: 'ALL', zone: '', type: '' });
    const el = document.getElementById('catalogo');
    if (el) {
      if (lenis) lenis.scrollTo(el, { offset: -64, duration: 1.2 });
      else el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-[#0F1115] text-white py-10 md:py-14 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C8B6A6] mb-1.5">
              Colecciones
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">
              Elegí cómo querés vivir la costa
            </h2>
          </div>
          <p className="text-sm text-neutral-400 max-w-sm">
            Seleccioná una colección para filtrar los alojamientos disponibles al instante.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {COLLECTIONS.map((c, i) => {
            const count = stays.filter(c.match).length;
            return (
              <motion.button
                key={c.id}
                onClick={() => pick(c.id)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, ease: EASE, delay: i * 0.06 }}
                className={`group relative overflow-hidden rounded-xl bg-neutral-900 text-left border border-white/10 ${SPAN[i]}`}
                aria-label={`${c.title}, ${count} propiedades`}
              >
                <img
                  src={c.image}
                  alt={c.title}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#C8B6A6] mb-1">{c.kicker}</p>
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-white leading-snug">
                      {c.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-xs font-medium text-white/85 bg-black/45 backdrop-blur-sm px-2.5 py-1 rounded-md border border-white/15">
                      {count} {count === 1 ? 'opción' : 'opciones'}
                    </span>
                    <span className="w-8 h-8 rounded-lg bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center group-hover:bg-white group-hover:text-[#0F1115] transition-colors">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
