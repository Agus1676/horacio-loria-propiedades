import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { Search } from 'lucide-react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { useStay } from '../../context/StayContext';
import { EASE } from '../../lib/motion';

const TYPES = [
  { v: '', l: 'Todos los tipos' },
  { v: 'DEPARTAMENTO', l: 'Departamento' },
  { v: 'CASA', l: 'Casa' },
  { v: 'CHALET', l: 'Chalet' },
];

interface Props {
  zones: string[];
}

export const Hero: React.FC<Props> = ({ zones }) => {
  const { config } = useSiteConfig();
  const stay = useStay();
  const lenis = useLenis();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);

  const explore = (e: React.FormEvent) => {
    e.preventDefault();
    const el = document.getElementById('catalogo');
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -64, duration: 1.2 });
    else el.scrollIntoView({ behavior: 'smooth' });
  };

  const title = config?.heroTitle || 'Alquileres Temporales en Necochea y Quequén';

  const label = 'text-[11px] font-medium text-white/65 block mb-1';
  const dateInput = 'w-full bg-transparent text-white text-sm py-0.5 focus:outline-none [color-scheme:dark]';
  const selectInput = 'w-full bg-transparent text-white text-sm py-0.5 focus:outline-none cursor-pointer [color-scheme:dark] [&>option]:bg-[#161922] [&>option]:text-white';

  return (
    <section
      ref={ref}
      className="relative min-h-[75svh] md:min-h-[80svh] bg-[#0F1115] text-white overflow-hidden flex flex-col justify-between pt-24 sm:pt-28 pb-6 sm:pb-8"
    >
      <motion.div style={{ y }} className="absolute inset-0 pointer-events-none">
        <motion.img
          initial={{ scale: 1.06, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.4, ease: EASE }}
          src={
            config?.heroImage &&
            !config.heroImage.includes('unsplash.com') &&
            config.heroImage !== '/catalog/HL-106/01.webp'
              ? config.heroImage
              : '/images/hero-house.webp'
          }
          alt="Alquileres temporales en Necochea"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#0F1115]/55" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0F1115] via-[#0F1115]/60 to-transparent" />
      </motion.div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-auto py-6">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-medium text-[#C8B6A6] mb-4"
        >
          Necochea · Quequén · {config?.matricula || 'Matrícula N° 371'}
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: EASE, delay: 0.1 }}
          className="font-display text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-[1.15] max-w-3xl text-white"
        >
          {title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: EASE, delay: 0.2 }}
          className="mt-3.5 max-w-xl text-sm sm:text-base text-white/80 leading-relaxed"
        >
          {config?.heroSubtitle || 'Departamentos frente al mar, chalets junto al Parque Miguel Lillo y casas equipadas con atención directa.'}
        </motion.p>
      </div>

      <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.form
          onSubmit={explore}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: EASE, delay: 0.3 }}
          className="w-full bg-[#0F1115]/80 backdrop-blur-xl border border-white/15 rounded-xl p-2 shadow-xl"
        >
          <div className="grid grid-cols-2 lg:grid-cols-[1fr_1fr_0.85fr_1.1fr_1.05fr_auto] gap-2 items-center">
            <label className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/[0.08] transition-colors block min-w-0">
              <span className={label}>Check-in</span>
              <input type="date" value={stay.checkIn} onChange={(e) => stay.setStay({ checkIn: e.target.value })} className={dateInput} />
            </label>
            <label className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/[0.08] transition-colors block min-w-0">
              <span className={label}>Check-out</span>
              <input type="date" value={stay.checkOut} min={stay.checkIn} onChange={(e) => stay.setStay({ checkOut: e.target.value })} className={dateInput} />
            </label>
            <label className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/[0.08] transition-colors block min-w-0">
              <span className={label}>Huéspedes</span>
              <select value={stay.guests} onChange={(e) => stay.setStay({ guests: e.target.value })} className={selectInput}>
                {['1', '2', '3', '4', '5', '6', '7', '8+'].map((n) => (
                  <option key={n} value={n}>{n} {n === '1' ? 'persona' : 'personas'}</option>
                ))}
              </select>
            </label>
            <label className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/[0.08] transition-colors block min-w-0">
              <span className={label}>Zona</span>
              <select value={stay.zone} onChange={(e) => stay.setStay({ zone: e.target.value })} className={selectInput}>
                <option value="">Todas las zonas</option>
                {zones.map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
            </label>
            <label className="col-span-2 lg:col-span-1 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/[0.08] transition-colors block min-w-0">
              <span className={label}>Tipología</span>
              <select value={stay.type} onChange={(e) => stay.setStay({ type: e.target.value })} className={selectInput}>
                {TYPES.map((t) => (
                  <option key={t.v} value={t.v}>{t.l}</option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="col-span-2 lg:col-span-1 h-11 px-6 rounded-lg bg-white hover:bg-[#C8B6A6] text-[#0F1115] text-sm font-semibold transition-colors duration-200 flex items-center justify-center gap-2 shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>Explorar estadías</span>
            </button>
          </div>
        </motion.form>
      </div>
    </section>
  );
};
