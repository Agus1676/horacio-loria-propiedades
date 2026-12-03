import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSiteConfig } from '../context/SiteConfigContext';
import { AboutMetric } from '../types';
import { EASE, buildWaLink } from '../lib/motion';

export const About: React.FC = () => {
  const { config } = useSiteConfig();

  let metrics: AboutMetric[] = [];
  try {
    if (config?.aboutMetrics) metrics = JSON.parse(config.aboutMetrics);
  } catch {
    metrics = [
      { label: 'Años en Necochea', value: '+25' },
      { label: 'Estadías Gestionadas', value: '+3.500' },
      { label: 'Propiedades Verificadas', value: '100%' },
      { label: 'Cobertura', value: 'Necochea & Quequén' },
    ];
  }

  const wa = buildWaLink(
    config?.whatsappLinkNumber,
    'Hola Horacio Loria Propiedades, quiero consultar desde la sección Nosotros.'
  );

  return (
    <div className="bg-white text-obsidian pt-28">
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16 sm:py-24 border-b border-hairline">
        <p className="mono-label text-obsidian/50 mb-5">Estudio & Trayectoria</p>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="display display-xl !font-light max-w-4xl"
        >
          {config?.aboutTitle || 'Respaldo, confianza y atención directa en cada estadía.'}
        </motion.h1>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 sm:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">
        <div className="lg:col-span-5">
          <div className="aspect-[4/5] bg-paper overflow-hidden border border-hairline">
            <img
              src={config?.aboutPhoto || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80'}
              alt={config?.name || 'Horacio Loria'}
              className="w-full h-full object-cover"
            />
          </div>
          {config?.matricula && (
            <p className="mono-label text-obsidian/55 mt-4">Matrícula · {config.matricula}</p>
          )}
        </div>

        <div className="lg:col-span-7 space-y-10">
          <div className="text-base sm:text-lg text-obsidian/75 leading-relaxed whitespace-pre-line max-w-2xl">
            {config?.aboutText ||
              'En Horacio Loria Propiedades nos especializamos en alquileres temporales en Necochea y Quequén durante la temporada de verano, fines de semana largos y escapadas todo el año.'}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 pt-10 border-t border-hairline">
            {metrics.map((m, idx) => (
              <div key={idx}>
                <p className="display display-md !font-light">{m.value}</p>
                <p className="mono-label text-obsidian/50 mt-2">{m.label}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 pt-4">
            <Link to="/propiedades" className="bg-obsidian text-ivory px-7 py-4 mono-label hover:bg-coast transition-colors">
              Explorar estadías
            </Link>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="border border-obsidian/25 px-7 py-4 mono-label hover:border-obsidian transition-colors">
              Hablar por WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
