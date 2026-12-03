import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { ArrowDown } from 'lucide-react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { useStay } from '../../context/StayContext';
import { EASE, maskLine } from '../../lib/motion';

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
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-10%']);

  const explore = (e: React.FormEvent) => {
    e.preventDefault();
    const el = document.getElementById('catalogo');
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -40, duration: 1.5 });
    else el.scrollIntoView({ behavior: 'smooth' });
  };

  const title = config?.heroTitle || 'Alquileres temporales en Necochea y Quequén';
  const words = title.split(' ');
  const mid = Math.ceil(words.length / 2);
  const lines = [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];

  const label = 'mono-label text-[0.58rem] text-ivory/55 block mb-1';
  const input = 'w-full bg-transparent text-ivory text-xs sm:text-sm py-0.5 focus:outline-none [color-scheme:dark] [&>option]:text-obsidian';

  return (
    <section ref={ref} className="relative min-h-[100svh] bg-obsidian text-ivory overflow-hidden flex flex-col justify-between pt-28 sm:pt-32 pb-6 sm:pb-10">
      <motion.div style={{ y, scale }} className="absolute inset-0 pointer-events-none">
        <motion.img
          initial={{ scale: 1.14, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.9, ease: EASE }}
          src={config?.heroImage || 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=2200&q=80'}
          alt="Arquitectura costera en Necochea"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-obsidian/50" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-obsidian via-obsidian/65 to-transparent" />
      </motion.div>

      <motion.div style={{ y: textY }} className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 my-auto py-8 sm:py-12">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.25 }} className="mono-label text-sand mb-5">
          Necochea · Quequén — Alquileres temporales
        </motion.p>
        <h1 className="display display-xl !font-light max-w-5xl">
          {lines.map((l, i) => (
            <span key={i} className="block overflow-hidden pb-[0.08em]">
              <motion.span className="block" variants={maskLine} custom={i} initial="hidden" animate="show">
                {l}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.75 }}
          className="mt-6 sm:mt-8 max-w-md text-sm sm:text-base text-ivory/75 leading-relaxed"
        >
          {config?.heroSubtitle || 'Departamentos frente al mar, chalets junto al parque y casas equipadas, verificados por nosotros.'}
        </motion.p>
      </motion.div>

      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-5 sm:px-8">
        <motion.form
          onSubmit={explore}
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.95 }}
          className="w-full max-w-[1160px] mx-auto bg-black/65 backdrop-blur-xl border border-white/15"
        >
          <div className="grid grid-cols-2 lg:grid-cols-[1fr_1fr_0.75fr_1.1fr_1.05fr_auto] divide-x divide-white/12 max-lg:[&>*:nth-child(n+3)]:border-t max-lg:[&>*:nth-child(n+3)]:border-white/12">
            <label className="px-4 sm:px-5 py-3 sm:py-4 block min-w-0">
              <span className={label}>Check-in</span>
              <input type="date" value={stay.checkIn} onChange={(e) => stay.setStay({ checkIn: e.target.value })} className={input} />
            </label>
            <label className="px-4 sm:px-5 py-3 sm:py-4 block min-w-0">
              <span className={label}>Check-out</span>
              <input type="date" value={stay.checkOut} min={stay.checkIn} onChange={(e) => stay.setStay({ checkOut: e.target.value })} className={input} />
            </label>
            <label className="px-4 sm:px-5 py-3 sm:py-4 block min-w-0">
              <span className={label}>Huéspedes</span>
              <select value={stay.guests} onChange={(e) => stay.setStay({ guests: e.target.value })} className={input}>
                {['1', '2', '3', '4', '5', '6', '7', '8+'].map((n) => (
                  <option key={n} value={n}>{n} {n === '1' ? 'pers.' : 'pers.'}</option>
                ))}
              </select>
            </label>
            <label className="px-4 sm:px-5 py-3 sm:py-4 block min-w-0">
              <span className={label}>Zona</span>
              <select value={stay.zone} onChange={(e) => stay.setStay({ zone: e.target.value })} className={input}>
                <option value="">Todas las zonas</option>
                {zones.map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
            </label>
            <label className="col-span-2 lg:col-span-1 px-4 sm:px-5 py-3 sm:py-4 block min-w-0">
              <span className={label}>Tipología</span>
              <select value={stay.type} onChange={(e) => stay.setStay({ type: e.target.value })} className={input}>
                {TYPES.map((t) => (
                  <option key={t.v} value={t.v}>{t.l}</option>
                ))}
              </select>
            </label>
            <button type="submit" className="col-span-2 lg:col-span-1 bg-ivory text-obsidian hover:bg-sand transition-colors duration-300 px-7 py-4 sm:py-5 mono-label flex items-center justify-center gap-3 shrink-0">
              Explorar estadías <ArrowDown className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </motion.form>
      </div>
    </section>
  );
};
