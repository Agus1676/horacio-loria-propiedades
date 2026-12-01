import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSiteConfig } from '../context/SiteConfigContext';
import { propertiesApi } from '../services/api';
import { Property, AboutMetric } from '../types';
import { PropertyCard } from '../components/common/PropertyCard';
import { Search, ArrowRight, ArrowUpRight, MessageCircle, ShieldCheck } from 'lucide-react';

export const Home: React.FC = () => {
  const { config } = useSiteConfig();
  const navigate = useNavigate();

  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([]);
  const [zones, setZones] = useState<string[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState<boolean>(true);

  // Filtros rápidos orientados a alquiler temporal
  const [searchType, setSearchType] = useState<string>('');
  const [searchZone, setSearchZone] = useState<string>('');
  const [searchBedrooms, setSearchBedrooms] = useState<string>('');

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [featRes, zonesRes] = await Promise.all([
          propertiesApi.getAll({ featured: 'true', limit: 7 }),
          propertiesApi.getZones(),
        ]);
        setFeaturedProperties(featRes.properties || []);
        setZones(zonesRes || []);
      } catch (err) {
        console.error('Error al cargar datos en Home:', err);
      } finally {
        setLoadingFeatured(false);
      }
    };
    loadHomeData();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchType) params.set('propertyType', searchType);
    if (searchZone) params.set('zone', searchZone);
    if (searchBedrooms) params.set('bedrooms', searchBedrooms);
    navigate(`/propiedades?${params.toString()}`);
  };

  const spotlightProperty = featuredProperties.length > 0 ? featuredProperties[0] : null;
  const secondaryProperties = featuredProperties.length > 1 ? featuredProperties.slice(1, 7) : [];

  let metricsList: AboutMetric[] = [];
  try {
    if (config?.aboutMetrics) {
      metricsList = JSON.parse(config.aboutMetrics);
    }
  } catch {
    metricsList = [
      { label: 'Años en Necochea', value: '+25' },
      { label: 'Estadías Gestionadas', value: '+3.500' },
      { label: 'Propiedades Verificadas', value: '100%' },
      { label: 'Cobertura', value: 'Necochea & Quequén' },
    ];
  }

  const waLink = `https://wa.me/${config?.whatsappLinkNumber || '5492262614161'}?text=${encodeURIComponent(
    'Hola Horacio Loria Propiedades, quiero consultar disponibilidad de alquiler temporal en Necochea.'
  )}`;

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO EDITORIAL ARQUITECTÓNICO PARA ALQUILERES TEMPORALES */}
      <section className="relative min-h-[560px] sm:min-h-[620px] w-full flex items-center justify-center overflow-hidden bg-charcoal text-white pt-20 pb-16">
        <div className="absolute inset-0 z-0">
          <img
            src={config?.heroImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85'}
            alt="Alquileres Temporales en Necochea y Quequén - Horacio Loria"
            className="w-full h-full object-cover object-center filter brightness-[0.72]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/55 to-charcoal/35" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/20 bg-black/30 backdrop-blur-md text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#E5E2DC] mb-5">
            <span>Necochea</span>
            <span className="text-white/40">&bull;</span>
            <span>Quequén</span>
            <span className="text-white/40">&bull;</span>
            <span>Temporada & Escapadas</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal text-white tracking-tight leading-[1.15] max-w-3xl">
            {config?.heroTitle || 'Alquileres Temporales en Necochea y Quequén'}
          </h1>

          <p className="mt-4 text-xs sm:text-sm text-[#D5D2CC] font-light max-w-xl leading-relaxed">
            {config?.heroSubtitle || 'Departamentos frente al mar, chalets junto al Parque Miguel Lillo y casas equipadas para disfrutar tus vacaciones con respaldo local.'}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <Link
              to="/propiedades"
              className="w-full sm:w-auto bg-[#8C7355] hover:bg-[#725C43] text-white px-7 py-3 text-xs uppercase tracking-[0.16em] font-semibold transition-all duration-300 shadow-sm flex items-center justify-center gap-2"
            >
              <span>Ver Alojamientos</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>

            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto bg-white/10 hover:bg-white/20 border border-white/30 text-white px-6 py-3 text-xs uppercase tracking-[0.14em] font-medium transition-all duration-300 backdrop-blur-xs flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-[#C5A880]" strokeWidth={1.5} />
              <span>Consultar por WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. BARRA DE FILTRO RÁPIDO PARA ALQUILER TEMPORAL */}
      <section className="bg-white border-b border-stone-border/80 py-4 shadow-subtle relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            {/* Tabs de Tipo de Alojamiento */}
            <div className="flex items-center gap-1 overflow-x-auto border-b md:border-b-0 pb-2 md:pb-0 border-stone-border">
              <button
                type="button"
                onClick={() => setSearchType('')}
                className={`px-3 py-1.5 uppercase tracking-[0.12em] font-medium transition-colors shrink-0 ${
                  searchType === ''
                    ? 'bg-charcoal text-white font-semibold'
                    : 'text-stone-secondary hover:text-charcoal bg-alabaster'
                }`}
              >
                Todos
              </button>
              <button
                type="button"
                onClick={() => setSearchType('DEPARTAMENTO')}
                className={`px-3 py-1.5 uppercase tracking-[0.12em] font-medium transition-colors shrink-0 ${
                  searchType === 'DEPARTAMENTO'
                    ? 'bg-charcoal text-white font-semibold'
                    : 'text-stone-secondary hover:text-charcoal bg-alabaster'
                }`}
              >
                Departamentos
              </button>
              <button
                type="button"
                onClick={() => setSearchType('CASA')}
                className={`px-3 py-1.5 uppercase tracking-[0.12em] font-medium transition-colors shrink-0 ${
                  searchType === 'CASA'
                    ? 'bg-charcoal text-white font-semibold'
                    : 'text-stone-secondary hover:text-charcoal bg-alabaster'
                }`}
              >
                Casas
              </button>
              <button
                type="button"
                onClick={() => setSearchType('CHALET')}
                className={`px-3 py-1.5 uppercase tracking-[0.12em] font-medium transition-colors shrink-0 ${
                  searchType === 'CHALET'
                    ? 'bg-charcoal text-white font-semibold'
                    : 'text-stone-secondary hover:text-charcoal bg-alabaster'
                }`}
              >
                Chalets
              </button>
            </div>

            {/* Selects de Zona y Dormitorios + Botón Buscar */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <select
                value={searchZone}
                onChange={(e) => setSearchZone(e.target.value)}
                className="bg-alabaster border border-stone-border text-charcoal px-3 py-1.5 text-xs focus:outline-none focus:border-bronze flex-1 sm:flex-none sm:min-w-[165px]"
              >
                <option value="">Todas las zonas</option>
                {zones.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>

              <select
                value={searchBedrooms}
                onChange={(e) => setSearchBedrooms(e.target.value)}
                className="bg-alabaster border border-stone-border text-charcoal px-3 py-1.5 text-xs focus:outline-none focus:border-bronze flex-1 sm:flex-none sm:min-w-[140px]"
              >
                <option value="">Dormitorios</option>
                <option value="1">1+ dormitorio</option>
                <option value="2">2+ dormitorios</option>
                <option value="3">3+ dormitorios</option>
                <option value="4">4+ dormitorios</option>
              </select>

              <button
                type="submit"
                className="bg-charcoal hover:bg-[#8C7355] text-white px-4 py-1.5 uppercase tracking-[0.14em] font-semibold transition-colors flex items-center justify-center gap-1.5 shrink-0"
              >
                <Search className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Buscar</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 3. DESTACADO EDITORIAL ASIMÉTRICO (ALOJAMIENTO INSIGNIA) */}
      {spotlightProperty && (
        <section className="py-12 sm:py-16 bg-alabaster border-b border-stone-border/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-stone-border/70">
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.24em] text-bronze font-semibold">
                Alojamiento Destacado
              </span>
              <span className="text-[11px] text-stone-secondary font-mono">
                REF {spotlightProperty.refCode}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white border border-stone-border/80 p-5 sm:p-8 shadow-card">
              <div className="lg:col-span-7 overflow-hidden aspect-[16/10] bg-stone-tag relative group">
                <Link to={`/propiedades/${spotlightProperty.slug}`} className="block w-full h-full">
                  <img
                    src={spotlightProperty.images?.[0]?.url || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'}
                    alt={spotlightProperty.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                  <div className="absolute top-3 left-3 bg-charcoal text-white text-[9px] uppercase tracking-[0.18em] px-2.5 py-1 font-semibold">
                    Alquiler Temporal
                  </div>
                </Link>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between h-full space-y-4">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-bronze font-semibold">
                    {spotlightProperty.zone} · {spotlightProperty.disposition || spotlightProperty.city}
                  </span>
                  <Link to={`/propiedades/${spotlightProperty.slug}`}>
                    <h2 className="font-serif text-2xl sm:text-3xl text-charcoal font-semibold mt-1 hover:text-bronze transition-colors leading-snug">
                      {spotlightProperty.title}
                    </h2>
                  </Link>
                  <p className="mt-3 text-xs sm:text-sm text-stone-secondary font-light leading-relaxed line-clamp-3">
                    {spotlightProperty.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-stone-border/70">
                  <div className="grid grid-cols-3 gap-2 text-center py-2 bg-alabaster border border-stone-border/60 mb-4">
                    <div className="p-1">
                      <span className="block font-serif text-lg font-bold text-charcoal">
                        {spotlightProperty.bedrooms || spotlightProperty.rooms || '—'}
                      </span>
                      <span className="text-[9px] uppercase tracking-wider text-stone-secondary">
                        {spotlightProperty.bedrooms ? 'Dormitorios' : 'Ambientes'}
                      </span>
                    </div>
                    <div className="p-1">
                      <span className="block font-serif text-lg font-bold text-charcoal">{spotlightProperty.bathrooms || '1'}</span>
                      <span className="text-[9px] uppercase tracking-wider text-stone-secondary">Baños</span>
                    </div>
                    <div className="p-1">
                      <span className="block font-serif text-lg font-bold text-charcoal">
                        {spotlightProperty.garages ? 'Sí' : '—'}
                      </span>
                      <span className="text-[9px] uppercase tracking-wider text-stone-secondary">Cochera</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-stone-secondary block">Tarifa de Referencia</span>
                      <div className="flex items-baseline gap-1">
                        <span className="font-serif text-2xl font-bold text-charcoal">
                          {spotlightProperty.consultPrice || !spotlightProperty.price
                            ? 'Consultar Tarifa'
                            : `${spotlightProperty.currency} ${new Intl.NumberFormat('es-AR').format(spotlightProperty.price)}`}
                        </span>
                        {!spotlightProperty.consultPrice && spotlightProperty.price && (
                          <span className="text-xs text-stone-secondary">/ noche</span>
                        )}
                      </div>
                    </div>
                    <Link
                      to={`/propiedades/${spotlightProperty.slug}`}
                      className="bg-charcoal hover:bg-[#8C7355] text-white px-5 py-2.5 text-xs uppercase tracking-[0.14em] font-semibold transition-colors flex items-center gap-1.5"
                    >
                      <span>Ver Detalle</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. SELECCIÓN DE ALOJAMIENTOS DESTACADOS */}
      <section className="py-12 sm:py-16 bg-white border-b border-stone-border/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3 border-b border-stone-border/60 pb-4">
            <div>
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.24em] text-bronze font-semibold">
                Cartera Verificada
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-charcoal font-semibold mt-1">
                Alojamientos Destacados
              </h2>
            </div>
            <Link
              to="/propiedades"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-charcoal hover:text-bronze font-semibold transition-colors group"
            >
              <span>Ver Todos los Alojamientos</span>
              <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-alabaster border border-stone-border h-80 animate-pulse" />
              ))}
            </div>
          ) : secondaryProperties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {secondaryProperties.map((prop) => (
                <PropertyCard key={prop.id} property={prop} />
              ))}
            </div>
          ) : (
            <p className="text-xs text-stone-secondary text-center py-8">
              No hay más alojamientos destacados en este momento.
            </p>
          )}
        </div>
      </section>

      {/* 5. ZONAS EMBLEMÁTICAS PARA TU ESTADÍA */}
      <section className="py-14 sm:py-16 bg-alabaster border-b border-stone-border/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.24em] text-bronze font-semibold">
              Elegí tu Ubicación
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-charcoal font-semibold mt-1">
              Dónde Alojarse en Necochea & Quequén
            </h2>
            <p className="text-xs text-stone-secondary font-light mt-2">
              Encontrá el departamento o chalet ideal según tu cercanía al mar, el parque o la zona comercial.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Link
              to="/propiedades?zone=Villa+Balnearia"
              className="group relative h-72 overflow-hidden bg-charcoal border border-stone-border/80 flex flex-col justify-end p-5 transition-all shadow-subtle hover:shadow-card"
            >
              <img
                src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80"
                alt="Villa Balnearia Necochea"
                className="absolute inset-0 w-full h-full object-cover filter brightness-[0.7] group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-transparent" />
              <div className="relative z-10">
                <span className="text-[9px] uppercase tracking-[0.2em] text-[#C5A880] font-semibold">Playa & Peatonal</span>
                <h3 className="font-serif text-xl font-semibold text-white mt-0.5 flex items-center justify-between">
                  <span>Villa Balnearia</span>
                  <ArrowUpRight className="w-4 h-4 text-[#C5A880] transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </h3>
                <p className="text-[11px] text-white/80 mt-1 font-light">Departamentos a pasos del mar y la gastronomía de verano.</p>
              </div>
            </Link>

            <Link
              to="/propiedades?zone=Parque+Miguel+Lillo"
              className="group relative h-72 overflow-hidden bg-charcoal border border-stone-border/80 flex flex-col justify-end p-5 transition-all shadow-subtle hover:shadow-card"
            >
              <img
                src="https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80"
                alt="Parque Miguel Lillo Necochea"
                className="absolute inset-0 w-full h-full object-cover filter brightness-[0.7] group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-transparent" />
              <div className="relative z-10">
                <span className="text-[9px] uppercase tracking-[0.2em] text-[#C5A880] font-semibold">Bosque & Descanso</span>
                <h3 className="font-serif text-xl font-semibold text-white mt-0.5 flex items-center justify-between">
                  <span>Parque Miguel Lillo</span>
                  <ArrowUpRight className="w-4 h-4 text-[#C5A880] transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </h3>
                <p className="text-[11px] text-white/80 mt-1 font-light">Casas y chalets con parque y parrilla rodeados de pinos.</p>
              </div>
            </Link>

            <Link
              to="/propiedades?zone=Quequ%C3%A9n"
              className="group relative h-72 overflow-hidden bg-charcoal border border-stone-border/80 flex flex-col justify-end p-5 transition-all shadow-subtle hover:shadow-card"
            >
              <img
                src="https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80"
                alt="Quequén Costa y Olas"
                className="absolute inset-0 w-full h-full object-cover filter brightness-[0.7] group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-transparent" />
              <div className="relative z-10">
                <span className="text-[9px] uppercase tracking-[0.2em] text-[#C5A880] font-semibold">Surf & Tranquilidad</span>
                <h3 className="font-serif text-xl font-semibold text-white mt-0.5 flex items-center justify-between">
                  <span>Quequén</span>
                  <ArrowUpRight className="w-4 h-4 text-[#C5A880] transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </h3>
                <p className="text-[11px] text-white/80 mt-1 font-light">Chalets frente a la barranca y casas de playa junto a las olas.</p>
              </div>
            </Link>

            <Link
              to="/propiedades?zone=Centro"
              className="group relative h-72 overflow-hidden bg-charcoal border border-stone-border/80 flex flex-col justify-end p-5 transition-all shadow-subtle hover:shadow-card"
            >
              <img
                src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80"
                alt="Centro de Necochea"
                className="absolute inset-0 w-full h-full object-cover filter brightness-[0.7] group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-transparent" />
              <div className="relative z-10">
                <span className="text-[9px] uppercase tracking-[0.2em] text-[#C5A880] font-semibold">Todo el Año</span>
                <h3 className="font-serif text-xl font-semibold text-white mt-0.5 flex items-center justify-between">
                  <span>Centro Necochea</span>
                  <ArrowUpRight className="w-4 h-4 text-[#C5A880] transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </h3>
                <p className="text-[11px] text-white/80 mt-1 font-light">Departamentos equipados para escapadas y estadías laborales.</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. BLOQUE PARA PROPIETARIOS (SUMAR PROPIEDAD A ALQUILER TEMPORAL) */}
      <section className="py-12 sm:py-16 bg-[#161616] text-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <span className="text-[10px] sm:text-xs uppercase tracking-[0.24em] text-[#C5A880] font-semibold">
            Para Propietarios
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-normal mt-2 max-w-2xl mx-auto leading-tight">
            {config?.valuationCtaTitle || '¿Tenés una casa o departamento para alquilar en temporada?'}
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-[#A8A8A2] max-w-xl mx-auto font-light leading-relaxed">
            {config?.valuationCtaText ||
              'Sumá tu propiedad a nuestra cartera de alquileres temporales. Nos encargamos de la difusión, reserva segura, entrega de llaves y seguimiento durante toda la estadía.'}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/tasaciones"
              className="w-full sm:w-auto bg-[#8C7355] hover:bg-[#725C43] text-white px-7 py-2.5 text-xs uppercase tracking-[0.16em] font-semibold transition-colors"
            >
              Sumar mi Propiedad
            </Link>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto border border-white/20 hover:border-white text-white px-6 py-2.5 text-xs uppercase tracking-[0.14em] font-medium transition-colors flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#C5A880]" strokeWidth={1.5} />
              <span>Hablar por WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* 7. SECCIÓN INSTITUCIONAL (CONFIANZA Y RESPALDO LOCAL) */}
      <section className="py-14 sm:py-18 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 relative">
              <div className="relative aspect-[4/5] bg-stone-tag overflow-hidden border border-stone-border/80 shadow-card max-w-sm mx-auto lg:max-w-none">
                <img
                  src={config?.aboutPhoto || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80'}
                  alt="Horacio Loria Alquileres Temporales"
                  className="w-full h-full object-cover"
                />
              </div>
              {config?.matricula && (
                <div className="absolute -bottom-3 right-2 sm:right-4 bg-white p-2.5 border border-stone-border shadow-elevated max-w-xs">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#8C7355] shrink-0" strokeWidth={1.5} />
                    <span className="text-[9px] uppercase tracking-[0.16em] text-stone-secondary font-semibold">
                      Inmobiliaria Habilitada
                    </span>
                  </div>
                  <p className="text-[10px] font-mono font-medium text-charcoal mt-0.5">
                    {config.matricula}
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 flex flex-col">
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.24em] text-bronze font-semibold">
                Reserva Segura en Necochea
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-charcoal font-semibold mt-1 leading-snug">
                {config?.aboutTitle || 'Respaldo, Confianza y Atención Directa en cada Estadía'}
              </h2>
              <p className="mt-3 text-xs sm:text-sm text-stone-secondary font-light leading-relaxed whitespace-pre-line">
                {config?.aboutText ||
                  'En Horacio Loria Propiedades nos especializamos en alquileres temporales en Necochea y Quequén. Verificamos personalmente cada departamento y casa para garantizar transparencia en la reserva y acompañamiento local durante tus vacaciones.'}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-stone-border/80">
                {metricsList.map((metric, idx) => (
                  <div key={idx} className="flex flex-col">
                    <span className="font-serif text-xl sm:text-2xl font-bold text-charcoal tracking-tight">
                      {metric.value}
                    </span>
                    <span className="text-[9px] uppercase tracking-[0.14em] text-stone-secondary mt-0.5">
                      {metric.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <Link
                  to="/nosotros"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] font-semibold text-charcoal hover:text-bronze border-b border-charcoal hover:border-bronze pb-0.5 transition-colors"
                >
                  <span>Conocer más sobre nosotros</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
