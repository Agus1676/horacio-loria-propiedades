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
    return <div className="bg-white min-h-screen pt-40 text-center mono-label text-obsidian/50">Cargando…</div>;
  }
  if (!property) {
    return (
      <div className="bg-white min-h-screen pt-40 text-center">
        <p className="display display-md !font-light">Esta estadía no está disponible.</p>
        <Link to="/propiedades" className="inline-block mt-8 mono-label border border-obsidian/25 px-6 py-3 hover:border-obsidian">
          Ver todas las estadías
        </Link>
      </div>
    );
  }
  return <PropertyView property={property} mode="page" />;
};
