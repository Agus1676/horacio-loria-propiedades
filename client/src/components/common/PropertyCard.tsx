import React from 'react';
import { Link } from 'react-router-dom';
import { Property } from '../../types';

interface PropertyCardProps {
  property: Property;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const mainImage = property.images?.find((img) => img.isMain) || property.images?.[0];
  const imageUrl = mainImage?.url || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80';

  const formatPrice = () => {
    if (property.consultPrice || !property.price) {
      return 'Consultar Valor';
    }
    const formatted = new Intl.NumberFormat('es-AR', {
      maximumFractionDigits: 0,
    }).format(property.price);
    return `${property.currency} ${formatted}`;
  };

  // Armar línea de especificaciones tipográficas limpias (sin íconos ruidosos)
  const specs: string[] = [];
  if (property.totalSurface) specs.push(`${property.totalSurface} m²`);
  if (property.bedrooms) {
    specs.push(`${property.bedrooms} dorm`);
  } else if (property.rooms) {
    specs.push(`${property.rooms} amb`);
  }
  if (property.bathrooms) specs.push(`${property.bathrooms} baños`);
  if (property.garages) specs.push(`cochera`);

  const specsText = specs.length > 0 ? specs.join(' · ') : `${property.propertyType.toLowerCase()}`;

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
            {property.operation}
          </span>
          {property.featured && (
            <span className="bg-bronze text-white text-[9px] font-semibold uppercase tracking-[0.18em] px-2 py-1">
              Destacada
            </span>
          )}
          {property.status === 'RESERVADO' && (
            <span className="bg-amber-800 text-white text-[9px] font-semibold uppercase tracking-[0.18em] px-2 py-1">
              Reservado
            </span>
          )}
          {property.status === 'VENDIDO' && (
            <span className="bg-neutral-800 text-white text-[9px] font-semibold uppercase tracking-[0.18em] px-2 py-1">
              Vendido
            </span>
          )}
        </div>

        {/* Código de referencia en la esquina inferior */}
        <div className="absolute bottom-2.5 right-2.5 z-10">
          <span className="bg-black/70 backdrop-blur-xs text-stone-tag text-[9px] tracking-[0.12em] font-mono px-2 py-0.5">
            REF {property.refCode}
          </span>
        </div>
      </Link>

      {/* Ficha Editorial Limpia */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
        <div>
          {/* Zona / Ciudad en tipografía discreta */}
          <span className="block text-[10px] uppercase tracking-[0.16em] text-bronze font-semibold mb-1 truncate">
            {property.zone} · {property.city}
          </span>

          {/* Título */}
          <Link to={`/propiedades/${property.slug}`} className="block focus:outline-none">
            <h3 className="font-serif text-base sm:text-lg font-semibold text-charcoal group-hover:text-bronze transition-colors line-clamp-2 leading-snug">
              {property.title}
            </h3>
          </Link>
        </div>

        {/* Especificaciones y Precio */}
        <div className="pt-3 border-t border-stone-border/60 flex items-baseline justify-between gap-2">
          {/* Specs limpias sin iconos */}
          <span className="text-[11px] text-stone-secondary capitalize tracking-normal truncate font-light">
            {specsText}
          </span>

          {/* Precio elegante */}
          <span className="font-serif text-lg font-bold text-charcoal tracking-tight shrink-0">
            {formatPrice()}
          </span>
        </div>
      </div>
    </article>
  );
};
