import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Users, BedDouble, Car, Wifi, MapPin, Maximize2, Film, Copy, Check, Share2 } from 'lucide-react';
import { Property } from '../../types';
import { buildWaLink, parseAmenities } from '../../lib/motion';
import { maxGuests } from '../../lib/stays';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { useStay } from '../../context/StayContext';
import { WhatsAppIcon } from '../common/WhatsAppIcon';

interface Props {
  property: Property;
  onOpen: (p: Property) => void;
}

export const StayCard: React.FC<Props> = ({ property, onOpen }) => {
  const { config } = useSiteConfig();
  const { checkIn, checkOut, guests } = useStay();
  const photos = (property.images || []).slice(0, 4);
  const [idx, setIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const amenities = parseAmenities(property.amenities);
  const wifi = amenities.some((a) => /wi-?fi/i.test(a));
  const isSale = property.operation === 'VENTA';
  const isTemporal = property.operation === 'TEMPORARIO';

  const go = (e: React.MouseEvent, d: number) => {
    e.stopPropagation();
    setIdx((i) => (i + d + photos.length) % photos.length);
  };

  const formattedPrice =
    property.consultPrice || !property.price
      ? 'Consultar valor'
      : `${property.currency} ${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(property.price)}`;

  const dates = checkIn || checkOut ? ` Fechas: ${checkIn || 'a definir'} al ${checkOut || 'a definir'}.` : '';
  const waMsg = isSale
    ? `Hola Horacio Loria Propiedades, consulto por "${property.title}" en venta (Ref ${property.refCode}).`
    : `Hola Horacio Loria Propiedades, consulto disponibilidad para "${property.title}" (Ref ${property.refCode}).${dates} Huéspedes: ${guests}.`;
  const wa = buildWaLink(config?.whatsappLinkNumber, waMsg);
  const shareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/propiedades/${property.slug}` : '';
  const shareWa = `https://wa.me/?text=${encodeURIComponent(
    `Mirá esta propiedad en Horacio Loria (${property.refCode}): ${property.title} — ${shareUrl}`
  )}`;

  const handleCopyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!shareUrl) return;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article className="group bg-white rounded-xl border border-neutral-200 hover:border-neutral-300 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden h-full">
      <div
        className="relative aspect-[4/3] overflow-hidden bg-neutral-100 cursor-pointer"
        onClick={() => onOpen(property)}
      >
        {photos.map((ph, i) => (
          <img
            key={ph.id || i}
            src={ph.url}
            alt={`${property.title} foto ${i + 1}`}
            loading={i === 0 ? 'eager' : 'lazy'}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-[1.03] ${
              i === idx ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="font-mono text-[11px] font-medium bg-[#0F1115]/85 backdrop-blur-sm text-white px-2.5 py-1 rounded-md">
            {property.refCode}
          </span>
          {property.status === 'RESERVADO' && (
            <span className="text-[11px] font-semibold bg-red-600 text-white px-2.5 py-1 rounded-md uppercase tracking-wide">
              Reservado
            </span>
          )}
          {property.status === 'VENDIDO' && (
            <span className="text-[11px] font-semibold bg-neutral-900 text-white px-2.5 py-1 rounded-md uppercase tracking-wide">
              Vendido
            </span>
          )}
          {isSale && (
            <span className="text-[11px] font-semibold bg-[#0F3D5E] text-white px-2.5 py-1 rounded-md uppercase tracking-wide">
              Venta
            </span>
          )}
          {property.videos && property.videos.length > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-black/75 backdrop-blur-sm text-white px-2 py-1 rounded-md">
              <Film className="w-3 h-3" />
              {property.videos.length === 1 ? 'Video' : `${property.videos.length} videos`}
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          <button
            type="button"
            onClick={handleCopyLink}
            title={copied ? '¡Link copiado!' : 'Copiar link'}
            aria-label="Copiar link de la propiedad"
            className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-neutral-800 shadow-sm flex items-center justify-center transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <a
            href={shareWa}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            title="Compartir por WhatsApp"
            aria-label="Compartir propiedad por WhatsApp"
            className="w-8 h-8 rounded-full bg-white/90 hover:bg-[#25D366] text-neutral-800 hover:text-white shadow-sm flex items-center justify-center transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
          </a>
        </div>
        {photos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Foto anterior"
              onClick={(e) => go(e, -1)}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center bg-white/90 hover:bg-white text-neutral-900 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200 max-md:opacity-100"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Foto siguiente"
              onClick={(e) => go(e, 1)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center bg-white/90 hover:bg-white text-neutral-900 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200 max-md:opacity-100"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5 px-2 py-1 rounded-full bg-black/35 backdrop-blur-xs">
              {photos.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-200 ${i === idx ? 'w-4 bg-white' : 'w-1.5 bg-white/60'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 mb-1.5">
            <span className="inline-flex items-center gap-1 font-medium truncate">
              <MapPin className="w-3.5 h-3.5 text-[#8C7355] shrink-0" />
              {property.zone}, {property.city}
            </span>
          </div>

          <h3
            onClick={() => onOpen(property)}
            className="font-display font-semibold text-base sm:text-lg text-neutral-900 hover:text-[#0F3D5E] cursor-pointer leading-snug line-clamp-2 transition-colors"
          >
            {property.title.split('—')[0].trim()}
          </h3>

          {/* Specs resumidos con íconos chicos */}
          <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-neutral-600">
            {isTemporal && (
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-neutral-400" />
                {maxGuests(property)} pers.
              </span>
            )}
            {property.bedrooms || property.rooms ? (
              <span className="inline-flex items-center gap-1">
                <BedDouble className="w-3.5 h-3.5 text-neutral-400" />
                {property.bedrooms ? `${property.bedrooms} dorm.` : `${property.rooms} amb.`}
              </span>
            ) : null}
            {property.totalSurface ? (
              <span className="inline-flex items-center gap-1">
                <Maximize2 className="w-3.5 h-3.5 text-neutral-400" />
                {property.totalSurface} m²
              </span>
            ) : null}
            {property.garages ? (
              <span className="inline-flex items-center gap-1">
                <Car className="w-3.5 h-3.5 text-neutral-400" />
                Cochera
              </span>
            ) : null}
            {isTemporal && wifi && (
              <span className="inline-flex items-center gap-1">
                <Wifi className="w-3.5 h-3.5 text-neutral-400" />
                Wi-Fi
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-neutral-100">
          <div className="flex items-baseline justify-between mb-3">
            <span className="text-xs text-neutral-500">{isSale ? 'Valor de venta' : 'Tarifa estimada'}</span>
            <div className="text-right">
              <span className="font-display text-lg font-bold text-neutral-900">{formattedPrice}</span>
              {isTemporal && !property.consultPrice && property.price ? (
                <span className="text-xs text-neutral-500 ml-1">/ noche</span>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onOpen(property)}
              className="h-10 px-3 rounded-lg bg-[#0F1115] hover:bg-[#1E232B] text-white text-sm font-medium transition-colors"
            >
              Ver ficha
            </button>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-3 rounded-lg border border-neutral-200 hover:border-[#25D366] hover:bg-[#25D366]/10 text-neutral-800 hover:text-neutral-900 text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#16A34A]" />
              <span>Consultar</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
};
