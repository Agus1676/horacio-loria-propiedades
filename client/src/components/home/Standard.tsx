import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, Handshake, MapPinned } from 'lucide-react';
import { EASE } from '../../lib/motion';

const BLOCKS = [
  {
    n: '01',
    icon: ShieldCheck,
    title: 'Propiedades verificadas',
    text: 'Visitamos y relevamos cada alojamiento antes de publicarlo: equipamiento real, ubicación precisa y capacidad confirmada.',
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1400&q=80',
  },
  {
    n: '02',
    icon: Handshake,
    title: 'Reserva directa, sin comisiones ocultas',
    text: 'Trato directo con nuestra inmobiliaria en Necochea. Tarifas claras por día, semana o quincena desde la primera consulta.',
    image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1400&q=80',
  },
  {
    n: '03',
    icon: MapPinned,
    title: 'Oficina y asistencia local real',
    text: 'Atención presencial en Calle 4 N° 3943, entrega de llaves en mano y acompañamiento durante toda tu estadía.',
    image: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1400&q=80',
  },
];

export const Standard: React.FC = () => {
  const [active, setActive] = useState(0);

  return (
    <section className="bg-[#0F1115] text-white py-10 md:py-14 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C8B6A6] mb-1.5">
            Respaldo inmobiliario
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">
            Por qué alquilar con Horacio Loria
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-neutral-900 border border-white/10">
              <AnimatePresence mode="sync">
                <motion.img
                  key={active}
                  src={BLOCKS[active].image}
                  alt={BLOCKS[active].title}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </AnimatePresence>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-3">
            {BLOCKS.map((b, i) => {
              const Icon = b.icon;
              const isSelected = active === i;
              return (
                <button
                  key={b.n}
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => setActive(i)}
                  className={`text-left p-4 sm:p-5 rounded-xl border transition-all duration-200 ${
                    isSelected
                      ? 'bg-white/[0.07] border-[#C8B6A6]/50'
                      : 'bg-white/[0.02] border-white/10 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 text-[#C8B6A6]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#C8B6A6]">{b.n}</span>
                        <h3 className="font-display text-base sm:text-lg font-semibold text-white">
                          {b.title}
                        </h3>
                      </div>
                      <p className="mt-1.5 text-sm text-neutral-400 leading-relaxed">{b.text}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
