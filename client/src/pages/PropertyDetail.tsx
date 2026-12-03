import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { propertiesApi } from '../services/api';
import { Property } from '../types';
import { PropertyView } from '../components/home/PropertyView';

export const PropertyDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    propertiesApi
      .getBySlugOrId(slug)
      .then(setProperty)
      .catch(() => setProperty(null))
      .finally(() => setLoading(false));
    window.scrollTo(0, 0);
  }, [slug]);

  if (loading) {
    return <div className="bg-white min-h-[60vh] pt-32 text-center text-sm text-neutral-500">Cargando propiedad...</div>;
  }
  if (!property) {
    return (
      <div className="bg-white min-h-[60vh] pt-32 text-center px-4">
        <p className="font-display text-2xl font-semibold text-neutral-900">Esta propiedad no está disponible.</p>
        <Link to="/propiedades" className="inline-flex items-center h-10 mt-5 px-5 rounded-lg bg-[#0F1115] text-white text-sm font-medium hover:bg-neutral-800">
          Ver todos los alojamientos
        </Link>
      </div>
    );
  }
  return <PropertyView property={property} mode="page" />;
};
