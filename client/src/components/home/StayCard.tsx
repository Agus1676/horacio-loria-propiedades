import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Property } from '../../types';
import { buildWaLink, formatRate, parseAmenities } from '../../lib/motion';
import { maxGuests } from '../../lib/stays';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { useStay } from '../../context/StayContext';

interface Props {
  property: Property;
  onOpen: (p: Property) => void;
}

export const StayCard: React.FC<Props> = ({ property, onOpen }) => {
  const { config } = useSiteConfig();
  const { checkIn, checkOut, guests } = useStay();
  const photos = (property.images || []).slice(0, 4);
  const [idx, setIdx] = useState(0);
  const amenities = parseAmenities(property.amenities);
  const wifi = amenities.some((a) => /wi-?fi/i.test(a));

  const go = (e: React.MouseEvent, d: number) => {
    e.stopPropagation();
    setIdx((i) => (i + d + photos.length) % photos.length);
  };

  const spec = [
    `${maxGuests(property)} Huéspedes`,
    property.bedrooms ? `${property.bedrooms} Dorm` : property.rooms ? `${property.rooms} Amb` : null,
    property.garages ? 'Cochera' : null,
    wifi ? 'Wi-Fi' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const dates = checkIn || checkOut ? ` Fechas: ${checkIn || 'a definir'} al ${checkOut || 'a definir'}.` : '';
  const wa = buildWaLink(
    config?.whatsappLinkNumber,
    `Hola Horacio Loria Propiedades, consulto disponibilidad para "${property.title}" (Ref ${property.refCode}).${dates} Huéspedes: ${guests}.`
  );

  return (
    <article className="group">
      <div
        className="relative aspect-[16/10] overflow-hidden bg-paper cursor-pointer"
        onClick={() => onOpen(property)}
      >
        {photos.map((ph, i) => (
          <img
            key={ph.id || i}
            src={ph.url}
            alt={`${property.title} foto ${i + 1}`}
            loading={i === 0 ? 'eager' : 'lazy'}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-[900ms] ease-out group-hover:scale-[1.03] ${
              i === idx ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <span className="absolute top-4 left-4 mono-label text-[0.65rem] bg-obsidian/80 text-ivory px-3 py-1.5">
          {property.refCode}
        </span>
        {photos.length > 1 && (
          <>
            <button
              aria-label="Foto anterior"
              onClick={(e) => go(e, -1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center bg-white/90 text-obsidian opacity-0 group-hover:opacity-100 transition-opacity duration-300 max-md:opacity-100"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              aria-label="Foto siguiente"
              onClick={(e) => go(e, 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center bg-white/90 text-obsidian opacity-0 group-hover:opacity-100 transition-opacity duration-300 max-md:opacity-100"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
              {photos.map((_, i) => (
                <span
                  key={i}
                  className={`h-[3px] transition-all duration-300 ${i === idx ? 'w-6 bg-white' : 'w-3 bg-white/50'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="pt-5">
        <div className="flex items-start justify-between gap-6">
          <div className="min-w-0">
            <p className="mono-label text-[0.65rem] text-obsidian/50">
              {property.zone} · {property.city}
            </p>
            <h3 className="font-display font-normal text-xl sm:text-2xl tracking-[-0.03em] text-obsidian mt-2 leading-tight">
              {property.title.split('—')[0].trim()}
            </h3>
          </div>
          <div className="text-right shrink-0">
            <p className="font-mono text-sm sm:text-base text-obsidian">
              {formatRate(property.price, property.currency, property.consultPrice)}
            </p>
            {!property.consultPrice && property.price ? (
              <p className="mono-label text-[0.6rem] text-obsidian/45 mt-1">/ noche</p>
            ) : null}
          </div>
        </div>
        <p className="mt-4 text-[13px] text-obsidian/60">{spec}</p>
        <div className="mt-5 flex gap-3">
          <button
            onClick={() => onOpen(property)}
            className="flex-1 bg-obsidian text-ivory py-3.5 mono-label hover:bg-coast transition-colors duration-300"
          >
            Ver ficha
          </button>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center border border-obsidian/20 text-obsidian py-3.5 mono-label hover:border-obsidian transition-colors duration-300"
          >
            Consultar
          </a>
        </div>
      </div>
    </article>
  );
};
