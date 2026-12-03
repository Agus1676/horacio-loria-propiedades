import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Property } from '../../types';
import { COLLECTIONS } from '../../lib/stays';
import { useStay } from '../../context/StayContext';
import { useLenis } from 'lenis/react';
import { EASE } from '../../lib/motion';

const SPAN = [
  'md:col-span-7 h-[300px] sm:h-[360px] md:h-[390px]',
  'md:col-span-5 h-[300px] sm:h-[360px] md:h-[390px]',
  'md:col-span-5 h-[300px] sm:h-[360px] md:h-[370px]',
  'md:col-span-7 h-[300px] sm:h-[360px] md:h-[370px]',
];

export const Collections: React.FC<{ stays: Property[] }> = ({ stays }) => {
  const { setStay } = useStay();
  const lenis = useLenis();

  const pick = (id: string) => {
    setStay({ collection: id, filter: 'ALL', zone: '', type: '' });
    const el = document.getElementById('catalogo');
    if (el) {
      if (lenis) lenis.scrollTo(el, { offset: -40, duration: 1.5 });
      else el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-obsidian text-ivory border-t border-white/12">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <p className="mono-label text-sand mb-4">Colecciones curadas</p>
            <h2 className="display display-lg !font-light max-w-2xl">Elegí cómo querés vivir la costa.</h2>
          </div>
          <p className="max-w-xs text-sm text-ivory/55">Cuatro formas de recorrer nuestra cartera. Cada colección filtra el catálogo al instante.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          {COLLECTIONS.map((c, i) => {
            const count = stays.filter(c.match).length;
            return (
              <motion.button
                key={c.id}
                onClick={() => pick(c.id)}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.9, ease: EASE, delay: i * 0.08 }}
                className={`group relative overflow-hidden bg-graphite text-left border border-white/10 ${SPAN[i]}`}
                aria-label={`${c.title}, ${count} estadías`}
              >
                <img src={c.image} alt={c.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.05]" />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex items-end justify-between gap-4">
                  <div>
                    <p className="mono-label text-[0.65rem] text-sand mb-2.5">{c.kicker}</p>
                    <h3 className="display display-md !font-normal">{c.title}</h3>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-xs text-ivory/85 hidden sm:inline">{String(count).padStart(2, '0')} propiedades</span>
                    <span className="w-10 h-10 border border-white/30 flex items-center justify-center group-hover:bg-ivory group-hover:text-obsidian transition-colors duration-500">
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.5} />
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
