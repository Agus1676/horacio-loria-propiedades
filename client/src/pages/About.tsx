import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, X, MapPin } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { AboutMetric } from '../types';
import { buildWaLink } from '../lib/motion';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';

export const About: React.FC = () => {
  const { config } = useSiteConfig();
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);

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

  const mainPhoto =
    config?.aboutPhoto && !config.aboutPhoto.includes('photo-1560518883-ce09059eeffa')
      ? config.aboutPhoto
      : '/images/oficina-frente.jpg';
  const secondPhoto = '/images/oficina-interior.webp';

  const wa = buildWaLink(
    config?.whatsappLinkNumber,
    'Hola Horacio Loria Propiedades, quiero consultar desde la sección Nosotros.'
  );

  return (
    <div className="bg-white text-neutral-900 pt-20">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Galería real de la oficina (Frente + Interior) */}
          <div className="lg:col-span-5 space-y-3">
            <button
              type="button"
              onClick={() => setZoomSrc(mainPhoto)}
              className="group relative block w-full aspect-[4/3] bg-neutral-100 rounded-xl overflow-hidden border border-neutral-200 shadow-sm text-left"
            >
              <img
                src={mainPhoto}
                alt="Oficina Horacio Loria Inmobiliaria - Alquileres Temporarios"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </button>

            <button
              type="button"
              onClick={() => setZoomSrc(secondPhoto)}
              className="group relative block w-full aspect-[16/10] bg-neutral-100 rounded-xl overflow-hidden border border-neutral-200 shadow-sm text-left"
            >
              <img
                src={secondPhoto}
                alt="Interior de oficina Horacio Loria Negocios Inmobiliarios"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium bg-[#0F1115]/80 backdrop-blur-xs text-white px-2.5 py-1 rounded-md">
                <MapPin className="w-3 h-3 text-[#C8B6A6]" />
                Oficina en Calle 4 N° 3943, Necochea
              </span>
            </button>

            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 pt-0.5">
              <ShieldCheck className="w-4 h-4 text-[#8C7355]" />
              <span>{config?.matricula || 'Matrícula N° 371'} · Colegio de Martilleros de Necochea</span>
            </p>
          </div>

          <div className="lg:col-span-7 space-y-5 lg:pt-2">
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
                className="h-10 px-5 rounded-lg border border-neutral-300 bg-white hover:border-neutral-900 text-neutral-900 text-sm font-medium inline-flex items-center gap-2 transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#16A34A]" />
                <span>Consultar por WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {zoomSrc && (
        <div
          className="fixed inset-0 z-[120] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setZoomSrc(null)}
        >
          <button
            type="button"
            aria-label="Cerrar imagen"
            onClick={() => setZoomSrc(null)}
            className="absolute top-4 right-4 text-white p-2 rounded-lg bg-white/10 hover:bg-white/20"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={zoomSrc}
            alt="Oficina Horacio Loria"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[86vh] max-w-[92vw] object-contain rounded-xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
