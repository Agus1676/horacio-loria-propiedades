import React from 'react';
import { Link } from 'react-router-dom';
import { Property } from '../../types';
import { MapPin, Maximize2, Bed, Bath, Car } from 'lucide-react';

interface PropertyCardProps {
  property: Property;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const mainImage = property.images?.find((img) => img.isMain) || property.images?.[0];
  const imageUrl = mainImage?.url || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80';

  const formatPrice = () => {
    if (property.consultPrice || !property.price) {
      return 'Consultar Precio';
    }
    const formatted = new Intl.NumberFormat('es-AR', {
      maximumFractionDigits: 0,
    }).format(property.price);
    return `${property.currency} ${formatted}`;
  };

  return (
    <article className="group bg-surface border border-stone-border hover:border-bronze/60 transition-all duration-300 flex flex-col h-full shadow-subtle hover:shadow-card">
      {/* Contenedor de Imagen con ratio editorial 4:3 */}
      <Link to={`/propiedades/${property.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-stone-tag">
        <img
          src={imageUrl}
          alt={property.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />

        {/* Badges superiores */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span className="bg-charcoal/90 backdrop-blur-sm text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-2.5 py-1">
            {property.operation}
          </span>
          {property.featured && (
            <span className="bg-bronze text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-2 py-1">
              Destacada
            </span>
          )}
          {property.status === 'RESERVADO' && (
            <span className="bg-amber-700 text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-2 py-1">
              Reservado
            </span>
          )}
          {property.status === 'VENDIDO' && (
            <span className="bg-neutral-800 text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-2 py-1">
              Vendido
            </span>
          )}
        </div>

        {/* Ref Code inferior derecho */}
        <div className="absolute bottom-3 right-3 z-10">
          <span className="bg-black/60 backdrop-blur-xs text-stone-tag text-[10px] tracking-[0.14em] font-mono px-2 py-0.5">
            {property.refCode}
          </span>
        </div>
      </Link>

      {/* Contenido / Ficha */}
      <div className="p-5 flex flex-col flex-1 justify-between">
        <div>
          {/* Zona / Ubicación */}
          <div className="flex items-center gap-1.5 text-stone-secondary text-xs uppercase tracking-[0.12em] font-medium mb-1.5">
            <MapPin className="w-3.5 h-3.5 text-bronze shrink-0" strokeWidth={1.5} />
            <span className="truncate">{property.zone}, {property.city}</span>
          </div>

          {/* Título */}
          <Link to={`/propiedades/${property.slug}`} className="block focus:outline-none">
            <h3 className="font-serif text-lg font-semibold text-charcoal group-hover:text-bronze transition-colors line-clamp-2 leading-snug">
              {property.title}
            </h3>
          </Link>
        </div>

        {/* Specs & Precio */}
        <div className="mt-4 pt-3.5 border-t border-stone-border">
          {/* Especificaciones técnicas rápidas */}
          <div className="flex items-center gap-4 text-xs text-stone-secondary mb-3">
            {property.totalSurface ? (
              <span className="flex items-center gap-1" title="Superficie Total">
                <Maximize2 className="w-3.5 h-3.5 text-charcoal" strokeWidth={1.5} />
                <span>{property.totalSurface} m²</span>
              </span>
            ) : null}
            {property.bedrooms ? (
              <span className="flex items-center gap-1" title="Dormitorios">
                <Bed className="w-3.5 h-3.5 text-charcoal" strokeWidth={1.5} />
                <span>{property.bedrooms} dorm.</span>
              </span>
            ) : property.rooms ? (
              <span className="flex items-center gap-1" title="Ambientes">
                <Bed className="w-3.5 h-3.5 text-charcoal" strokeWidth={1.5} />
                <span>{property.rooms} amb.</span>
              </span>
            ) : null}
            {property.bathrooms ? (
              <span className="flex items-center gap-1" title="Baños">
                <Bath className="w-3.5 h-3.5 text-charcoal" strokeWidth={1.5} />
                <span>{property.bathrooms} bñ.</span>
              </span>
            ) : null}
            {property.garages ? (
              <span className="flex items-center gap-1" title="Cocheras">
                <Car className="w-3.5 h-3.5 text-charcoal" strokeWidth={1.5} />
                <span>{property.garages} coch.</span>
              </span>
            ) : null}
          </div>

          {/* Precio */}
          <div className="flex items-baseline justify-between">
            <span className="text-xs uppercase tracking-[0.14em] text-stone-secondary font-medium">
              Valor
            </span>
            <span className="font-serif text-xl font-bold text-charcoal tracking-tight">
              {formatPrice()}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};
