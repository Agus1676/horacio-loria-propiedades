import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { AboutMetric } from '../types';
import { buildWaLink } from '../lib/motion';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';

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
    <div className="bg-white text-neutral-900 pt-20">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] bg-neutral-100 rounded-xl overflow-hidden border border-neutral-200 shadow-sm">
              <img
                src={config?.aboutPhoto || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80'}
                alt={config?.name || 'Horacio Loria'}
                className="w-full h-full object-cover"
              />
            </div>
            {config?.matricula && (
              <p className="inline-flex items-center gap-1.5 text-xs text-neutral-500 mt-3">
                <ShieldCheck className="w-4 h-4 text-[#8C7355]" />
                <span>{config.matricula}</span>
              </p>
            )}
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8C7355] mb-1.5">
                Sobre nosotros
              </p>
              <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-neutral-900">
                {config?.aboutTitle || 'Respaldo, confianza y atención directa en cada estadía'}
              </h1>
            </div>

            <div className="text-sm sm:text-base text-neutral-600 leading-relaxed whitespace-pre-line">
              {config?.aboutText ||
                'En Horacio Loria Propiedades nos especializamos en alquileres temporales en Necochea y Quequén durante la temporada de verano, fines de semana largos y escapadas todo el año.'}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-neutral-200">
              {metrics.map((m, idx) => (
                <div key={idx} className="bg-neutral-50 rounded-lg p-3.5 border border-neutral-100">
                  <p className="font-display text-xl sm:text-2xl font-bold text-neutral-900">{m.value}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">{m.label}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/propiedades"
                className="h-10 px-5 rounded-lg bg-[#0F1115] hover:bg-neutral-800 text-white text-sm font-medium inline-flex items-center transition-colors"
              >
                Ver alojamientos
              </Link>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Consultar por WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
