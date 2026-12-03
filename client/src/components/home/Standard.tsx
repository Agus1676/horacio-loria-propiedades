import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { EASE } from '../../lib/motion';

const BLOCKS = [
  {
    n: '01',
    title: 'Propiedades verificadas',
    text: 'Visitamos y fotografiamos cada alojamiento. Lo que ves es lo que encontrás: equipamiento real, ubicación exacta y capacidad confirmada.',
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1600&q=80',
  },
  {
    n: '02',
    title: 'Reserva directa, sin comisiones ocultas',
    text: 'Hablás con la inmobiliaria, no con una plataforma. La tarifa que te pasamos es la que pagás, con condiciones claras desde el primer mensaje.',
    image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=80',
  },
  {
    n: '03',
    title: 'Asistencia local real',
    text: 'Oficina propia en Calle 4 N° 3943, Necochea. Entrega de llaves en mano y respuesta durante toda tu estadía, no solo antes de reservar.',
    image: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1600&q=80',
  },
];

export const Standard: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 60%', 'end 70%'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setActive(Math.min(BLOCKS.length - 1, Math.max(0, Math.floor(v * BLOCKS.length))));
  });

  return (
    <section ref={ref} className="bg-obsidian text-ivory border-t border-white/12">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
        <p className="mono-label text-sand mb-4">Estándar de estadía</p>
        <h2 className="display display-lg !font-light max-w-3xl mb-16 sm:mb-24">Tres compromisos antes de cada llegada.</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          <div className="hidden lg:block">
            <div className="sticky top-24 aspect-[4/5] max-h-[78vh] w-full overflow-hidden bg-graphite">
              <AnimatePresence mode="sync">
                <motion.img
                  key={active}
                  src={BLOCKS[active].image}
                  alt={BLOCKS[active].title}
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.1, ease: EASE }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </AnimatePresence>
            </div>
          </div>

          <div>
            {BLOCKS.map((b, i) => (
              <motion.div
                key={b.n}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.9, ease: EASE }}
                className="lg:min-h-[78vh] py-12 lg:py-0 flex flex-col justify-center border-t border-white/12 lg:first:border-t-0"
              >
                <img src={b.image} alt={b.title} loading="lazy" className="lg:hidden w-full aspect-[16/10] object-cover mb-8" />
                <span className={`font-mono text-sm transition-colors duration-500 ${active === i ? 'text-sand' : 'text-ivory/35'}`}>{b.n}</span>
                <h3 className="display display-md !font-normal mt-5 max-w-md">{b.title}</h3>
                <p className="mt-6 max-w-md text-ivory/60 leading-relaxed">{b.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
