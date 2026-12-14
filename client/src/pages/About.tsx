import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { buildWaLink } from '../lib/motion';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';

export const About: React.FC = () => {
  const { config } = useSiteConfig();
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);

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
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        {/* Bloque superior: Texto e información real de la oficina */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pb-12 border-b border-neutral-200">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
              Inmobiliaria en Necochea · {config?.matricula || 'Matrícula N° 371'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900 leading-tight">
              Atención presencial, inmuebles verificados y trato directo.
            </h1>
            <div className="text-sm sm:text-base text-neutral-600 leading-relaxed whitespace-pre-line max-w-2xl">
              {config?.aboutText ||
                'En Horacio Loria Propiedades nos especializamos en alquileres temporales en Necochea y Quequén durante la temporada de verano, fines de semana largos y escapadas todo el año.\n\nCada departamento, casa y chalet de nuestra cartera es verificado personalmente para garantizar equipamiento real, ubicación exacta y transparencia en la reserva, con oficina física y atención directa durante toda tu estadía.'}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/propiedades"
                className="h-10 px-5 rounded-lg bg-[#0F1115] hover:bg-neutral-800 text-white text-sm font-medium inline-flex items-center transition-colors"
              >
                Ver estadías disponibles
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

          {/* Ficha limpia de datos reales (sin cajitas de métricas) */}
          <div className="lg:col-span-5 lg:border-l lg:border-neutral-200 lg:pl-10 flex flex-col justify-center">
            <dl className="divide-y divide-neutral-200 text-sm">
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-neutral-500">Oficina</dt>
                <dd className="font-medium text-neutral-900 text-right">
                  {config?.address || 'Calle 4 N° 3943, Necochea'}
                </dd>
              </div>
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-neutral-500">Horarios</dt>
                <dd className="font-medium text-neutral-900 text-right">
                  {config?.hours || 'De 9:00 a 16:00 hs'}
                </dd>
              </div>
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-neutral-500">WhatsApp</dt>
                <dd className="font-medium text-neutral-900 text-right">
                  {config?.whatsappNumber || '2262 61-4161'}
                </dd>
              </div>
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-neutral-500">Email</dt>
                <dd className="font-medium text-neutral-900 text-right break-all">
                  {config?.email || 'naloria400@gmail.com'}
                </dd>
              </div>
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-neutral-500">Habilitación</dt>
                <dd className="font-medium text-neutral-900 text-right">
                  {config?.matricula || 'Matrícula N° 371 · Provincia de Buenos Aires'}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Galería limpia de las 2 fotos reales de la oficina */}
        <div className="pt-10">
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="font-display text-lg font-semibold text-neutral-900">Nuestra oficina en Necochea</h2>
            <span className="text-xs text-neutral-500">Calle 4 N° 3943</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <figure className="group">
              <button
                type="button"
                onClick={() => setZoomSrc(mainPhoto)}
                className="block w-full aspect-[4/3] bg-neutral-100 rounded-xl overflow-hidden border border-neutral-200"
              >
                <img
                  src={mainPhoto}
                  alt="Frente de oficina Horacio Loria Inmobiliaria — Alquileres Temporarios"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </button>
              <figcaption className="mt-2.5 text-xs text-neutral-500">
                Acceso a la oficina — Alquileres temporarios y atención al público
              </figcaption>
            </figure>

            <figure className="group">
              <button
                type="button"
                onClick={() => setZoomSrc(secondPhoto)}
                className="block w-full aspect-[4/3] bg-neutral-100 rounded-xl overflow-hidden border border-neutral-200"
              >
                <img
                  src={secondPhoto}
                  alt="Interior de oficina Horacio Loria Negocios Inmobiliarios"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </button>
              <figcaption className="mt-2.5 text-xs text-neutral-500">
                Recepción, entrega de llaves y asesoramiento presencial
              </figcaption>
            </figure>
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
