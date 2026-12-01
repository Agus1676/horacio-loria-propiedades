import React from 'react';
import { Link } from 'react-router-dom';
import { Property } from '../../types';

interface PropertyCardProps {
  property: Property;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const mainImage = property.images?.find((img) => img.isMain) || property.images?.[0];
  const imageUrl = mainImage?.url || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80';

  const isTemporal = property.operation === 'TEMPORARIO';

  const formatPrice = () => {
    if (property.consultPrice || !property.price) {
      return 'Consultar Tarifa';
    }
    const formatted = new Intl.NumberFormat('es-AR', {
      maximumFractionDigits: 0,
    }).format(property.price);
    return `${property.currency} ${formatted}`;
  };

  // Especificaciones tipográficas limpias (sin íconos ruidosos)
  const specs: string[] = [];
  if (property.bedrooms) {
    specs.push(`${property.bedrooms} dorm`);
  } else if (property.rooms) {
    specs.push(`${property.rooms} amb`);
  }
  if (property.bathrooms) specs.push(`${property.bathrooms} ${property.bathrooms === 1 ? 'baño' : 'baños'}`);
  if (property.garages) specs.push('cochera');
  if (property.totalSurface) specs.push(`${property.totalSurface} m²`);

  const specsText = specs.length > 0 ? specs.join(' · ') : property.propertyType.toLowerCase();

  return (
    <article className="group bg-white border border-stone-border/80 hover:border-bronze/70 transition-all duration-300 flex flex-col h-full shadow-subtle hover:shadow-card">
      {/* Contenedor de Imagen con ratio editorial 16:10 */}
      <Link to={`/propiedades/${property.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-stone-tag">
        <img
          src={imageUrl}
          alt={property.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />

        {/* Badges superiores minimalistas */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span className="bg-charcoal/90 text-white text-[9px] font-semibold uppercase tracking-[0.18em] px-2.5 py-1">
            {isTemporal ? 'Temporal' : property.operation}
          </span>
          {property.status === 'RESERVADO' && (
            <span className="bg-amber-800 text-white text-[9px] font-semibold uppercase tracking-[0.18em] px-2 py-1">
              Reservado
            </span>
          )}
          {property.status === 'VENDIDO' && (
            <span className="bg-neutral-800 text-white text-[9px] font-semibold uppercase tracking-[0.18em] px-2 py-1">
              No Disponible
            </span>
          )}
        </div>

        {/* Código de referencia en la esquina inferior */}
        <div className="absolute bottom-2.5 right-2.5 z-10">
          <span className="bg-black/70 backdrop-blur-xs text-stone-tag text-[9px] tracking-[0.12em] font-mono px-2 py-0.5">
            {property.refCode}
          </span>
        </div>
      </Link>

      {/* Ficha Editorial Limpia */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
        <div>
          {/* Zona / Ubicación destacada */}
          <span className="block text-[10px] uppercase tracking-[0.16em] text-bronze font-semibold mb-1 truncate">
            {property.zone} · {property.disposition || property.city}
          </span>

          {/* Título */}
          <Link to={`/propiedades/${property.slug}`} className="block focus:outline-none">
            <h3 className="font-serif text-base sm:text-lg font-semibold text-charcoal group-hover:text-bronze transition-colors line-clamp-2 leading-snug">
              {property.title}
            </h3>
          </Link>
        </div>

        {/* Especificaciones y Tarifa */}
        <div className="pt-3 border-t border-stone-border/60 flex items-baseline justify-between gap-2">
          <span className="text-[11px] text-stone-secondary tracking-normal truncate font-light">
            {specsText}
          </span>

          <div className="text-right shrink-0">
            <span className="font-serif text-lg font-bold text-charcoal tracking-tight">
              {formatPrice()}
            </span>
            {isTemporal && !property.consultPrice && property.price ? (
              <span className="text-[10px] text-stone-secondary font-sans ml-1">/ noche</span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
};
