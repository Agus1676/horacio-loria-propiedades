import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSiteConfig } from '../context/SiteConfigContext';
import { propertiesApi } from '../services/api';
import { Property, AboutMetric } from '../types';
import { PropertyCard } from '../components/common/PropertyCard';
import { Search, ArrowRight, ShieldCheck, MessageCircle, Building2, Home as HomeIcon, Map, Store } from 'lucide-react';

export const Home: React.FC = () => {
  const { config } = useSiteConfig();
  const navigate = useNavigate();

  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([]);
  const [zones, setZones] = useState<string[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState<boolean>(true);

  // Estados del Buscador Rápido del Hero
  const [searchOperation, setSearchOperation] = useState<string>('VENTA');
  const [searchType, setSearchType] = useState<string>('');
  const [searchZone, setSearchZone] = useState<string>('');

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [featRes, zonesRes] = await Promise.all([
          propertiesApi.getAll({ featured: 'true', limit: 6 }),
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

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchOperation) params.set('operation', searchOperation);
    if (searchType) params.set('propertyType', searchType);
    if (searchZone) params.set('zone', searchZone);
    navigate(`/propiedades?${params.toString()}`);
  };

  // Parsear métricas de SiteConfig
  let metricsList: AboutMetric[] = [];
  try {
    if (config?.aboutMetrics) {
      metricsList = JSON.parse(config.aboutMetrics);
    }
  } catch {
    metricsList = [
      { label: 'Años de Trayectoria', value: '+25' },
      { label: 'Propiedades Gestionadas', value: '+1.400' },
      { label: 'Clientes Satisfechos', value: '99%' },
      { label: 'Zonas de Cobertura', value: 'Necochea & Quequén' },
    ];
  }

  const waLink = `https://wa.me/${config?.whatsappLinkNumber || '5492262614161'}?text=${encodeURIComponent(
    'Hola Horacio Loria Propiedades, quiero hacer una consulta desde la web.'
  )}`;

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO INMERSIVO (75vh) */}
      <section className="relative h-[75vh] min-h-[500px] max-h-[720px] w-full flex items-center justify-center overflow-hidden">
        {/* Imagen de Fondo Arquitectónica */}
        <div className="absolute inset-0 z-0">
          <img
            src={config?.heroImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80'}
            alt="Arquitectura y Bienes Raíces Horacio Loria"
            className="w-full h-full object-cover object-center transform scale-105 animate-fade-in"
          />
          {/* Overlay sutil para legibilidad editorial */}
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/45 to-charcoal/30" />
        </div>

        {/* Contenido Central del Hero */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center flex flex-col items-center pt-12">
          <span className="text-white/80 text-[10px] sm:text-xs uppercase tracking-[0.3em] font-medium mb-2.5">
            Necochea & Costa Atlántica
          </span>
          <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl text-white font-medium tracking-tight max-w-4xl leading-tight">
            {config?.heroTitle || 'Bienes Raíces de Distinción en Necochea y Costa Atlántica'}
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-stone-tag/90 font-light max-w-2xl leading-relaxed">
            {config?.heroSubtitle || 'Asesoramiento inmobiliario con visión arquitectónica, transparencia y dedicación absoluta.'}
          </p>

          {/* Buscador Rápido Integrado */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-8 sm:mt-10 w-full max-w-3xl bg-surface/95 backdrop-blur-md p-2 sm:p-3 shadow-elevated border border-stone-border/80 flex flex-col sm:flex-row gap-2"
          >
            {/* Selector de Operación */}
            <div className="flex-1 min-w-[120px]">
              <label className="block text-[10px] uppercase tracking-[0.14em] text-stone-secondary font-medium px-2 pt-1 text-left">
                Operación
              </label>
              <select
                value={searchOperation}
                onChange={(e) => setSearchOperation(e.target.value)}
                className="w-full bg-transparent text-xs text-charcoal font-medium px-2 py-1.5 focus:outline-none"
              >
                <option value="VENTA">Venta</option>
                <option value="ALQUILER">Alquiler</option>
                <option value="TEMPORARIO">Alquiler Temporario</option>
              </select>
            </div>

            <div className="hidden sm:block w-px bg-stone-border my-1" />

            {/* Selector de Tipo */}
            <div className="flex-1 min-w-[140px]">
              <label className="block text-[10px] uppercase tracking-[0.14em] text-stone-secondary font-medium px-2 pt-1 text-left">
                Tipo de Inmueble
              </label>
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
                className="w-full bg-transparent text-xs text-charcoal font-medium px-2 py-1.5 focus:outline-none"
              >
                <option value="">Todos los tipos</option>
                <option value="DEPARTAMENTO">Departamento</option>
                <option value="CASA">Casa / Residencia</option>
                <option value="CHALET">Chalet</option>
                <option value="LOTE">Lote / Terreno</option>
                <option value="LOCAL">Local Comercial</option>
              </select>
            </div>

            <div className="hidden sm:block w-px bg-stone-border my-1" />

            {/* Selector de Ubicación / Barrio */}
            <div className="flex-1 min-w-[140px]">
              <label className="block text-[10px] uppercase tracking-[0.14em] text-stone-secondary font-medium px-2 pt-1 text-left">
                Ubicación / Barrio
              </label>
              <select
                value={searchZone}
                onChange={(e) => setSearchZone(e.target.value)}
                className="w-full bg-transparent text-xs text-charcoal font-medium px-2 py-1.5 focus:outline-none"
              >
                <option value="">Todas las zonas</option>
                {zones.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>

            {/* Botón Buscar */}
            <button
              type="submit"
              className="bg-charcoal hover:bg-bronze text-white px-6 py-3 sm:py-0 text-xs uppercase tracking-[0.18em] font-medium transition-colors flex items-center justify-center gap-2 shrink-0"
            >
              <Search className="w-4 h-4" strokeWidth={1.5} />
              <span>Buscar</span>
            </button>
          </form>
        </div>
      </section>

      {/* 2. PROPIEDADES DESTACADAS */}
      <section className="py-14 sm:py-16 bg-alabaster border-b border-stone-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
            <div>
              <span className="text-xs uppercase tracking-[0.24em] text-bronze font-semibold">
                Selección Curada
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-charcoal font-semibold mt-1">
                Propiedades Destacadas
              </h2>
            </div>
            <Link
              to="/propiedades"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-charcoal hover:text-bronze font-medium transition-colors group"
            >
              <span>Ver catálogo completo</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-surface border border-stone-border h-96 animate-pulse" />
              ))}
            </div>
          ) : featuredProperties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProperties.map((prop) => (
                <PropertyCard key={prop.id} property={prop} />
              ))}
            </div>
          ) : (
            <p className="text-xs text-stone-secondary text-center py-12">
              No hay propiedades destacadas en este momento.
            </p>
          )}
        </div>
      </section>

      {/* 3. COLECCIONES / ACCESOS RÁPIDOS */}
      <section className="py-14 sm:py-16 bg-surface border-b border-stone-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <span className="text-xs uppercase tracking-[0.24em] text-bronze font-semibold">
              Tipologías
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-charcoal font-semibold mt-1">
              Colecciones Inmobiliarias
            </h2>
            <p className="text-xs sm:text-sm text-stone-secondary font-light mt-2">
              Filtre rápidamente por la tipología y estilo de propiedad de su preferencia.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Link
              to="/propiedades?propertyType=DEPARTAMENTO"
              className="group p-6 bg-alabaster border border-stone-border hover:border-bronze transition-all duration-300 flex flex-col justify-between"
            >
              <Building2 className="w-8 h-8 text-charcoal group-hover:text-bronze transition-colors mb-6" strokeWidth={1.5} />
              <div>
                <h3 className="font-serif text-xl font-semibold text-charcoal group-hover:text-bronze transition-colors">
                  Departamentos
                </h3>
                <p className="text-xs text-stone-secondary mt-1">Frente al mar y en el centro cívico</p>
              </div>
            </Link>

            <Link
              to="/propiedades?propertyType=CASA"
              className="group p-6 bg-alabaster border border-stone-border hover:border-bronze transition-all duration-300 flex flex-col justify-between"
            >
              <HomeIcon className="w-8 h-8 text-charcoal group-hover:text-bronze transition-colors mb-6" strokeWidth={1.5} />
              <div>
                <h3 className="font-serif text-xl font-semibold text-charcoal group-hover:text-bronze transition-colors">
                  Casas & Chalets
                </h3>
                <p className="text-xs text-stone-secondary mt-1">En el Parque Miguel Lillo y Barrio Norte</p>
              </div>
            </Link>

            <Link
              to="/propiedades?propertyType=LOTE"
              className="group p-6 bg-alabaster border border-stone-border hover:border-bronze transition-all duration-300 flex flex-col justify-between"
            >
              <Map className="w-8 h-8 text-charcoal group-hover:text-bronze transition-colors mb-6" strokeWidth={1.5} />
              <div>
                <h3 className="font-serif text-xl font-semibold text-charcoal group-hover:text-bronze transition-colors">
                  Lotes & Campos
                </h3>
                <p className="text-xs text-stone-secondary mt-1">Fracciones en Quequén y zonas costeras</p>
              </div>
            </Link>

            <Link
              to="/propiedades?propertyType=LOCAL"
              className="group p-6 bg-alabaster border border-stone-border hover:border-bronze transition-all duration-300 flex flex-col justify-between"
            >
              <Store className="w-8 h-8 text-charcoal group-hover:text-bronze transition-colors mb-6" strokeWidth={1.5} />
              <div>
                <h3 className="font-serif text-xl font-semibold text-charcoal group-hover:text-bronze transition-colors">
                  Locales Comerciales
                </h3>
                <p className="text-xs text-stone-secondary mt-1">Puntos clave en peatonal y avenidas</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. BLOQUE DE TASACIONES PROFESIONALES */}
      <section className="py-14 sm:py-16 bg-charcoal text-white relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <span className="text-xs uppercase tracking-[0.24em] text-bronze-light font-semibold">
            Valoración Inmobiliaria
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-semibold mt-2.5 max-w-3xl mx-auto leading-tight">
            {config?.valuationCtaTitle || '¿Desea conocer el valor real de su inmueble?'}
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-stone-light max-w-2xl mx-auto font-light leading-relaxed">
            {config?.valuationCtaText ||
              'Realizamos tasaciones profesionales fundamentadas en el mercado actual, garantizando confidencialidad y el mejor posicionamiento para su propiedad.'}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/tasaciones"
              className="w-full sm:w-auto bg-bronze hover:bg-bronze-dark text-white px-7 py-3 text-xs uppercase tracking-[0.16em] font-medium transition-colors"
            >
              Solicitar Tasación Online
            </Link>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto border border-white/30 hover:border-white text-white px-7 py-3 text-xs uppercase tracking-[0.16em] font-medium transition-colors flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-bronze-light" strokeWidth={1.5} />
              <span>Consultar por WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* 5. SECCIÓN INSTITUCIONAL (NOSOTROS / TRAYECTORIA) */}
      <section className="py-16 sm:py-18 bg-alabaster">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Foto Institucional */}
            <div className="lg:col-span-5 relative">
              <div className="relative aspect-[4/5] bg-stone-tag overflow-hidden border border-stone-border shadow-card max-w-sm mx-auto lg:max-w-none">
                <img
                  src={config?.aboutPhoto || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80'}
                  alt="Horacio Loria Propiedades - Trayectoria"
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Badge de Matrícula */}
              {config?.matricula && (
                <div className="absolute -bottom-4 right-2 sm:right-4 bg-surface p-3 border border-stone-border shadow-elevated max-w-xs">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-bronze shrink-0" strokeWidth={1.5} />
                    <span className="text-[9px] uppercase tracking-[0.16em] text-stone-secondary font-medium">
                      Matrícula Oficial
                    </span>
                  </div>
                  <p className="text-[11px] font-serif font-bold text-charcoal mt-0.5">
                    {config.matricula}
                  </p>
                </div>
              )}
            </div>

            {/* Texto y Métricas */}
            <div className="lg:col-span-7 flex flex-col">
              <span className="text-xs uppercase tracking-[0.24em] text-bronze font-semibold">
                Sobre la Inmobiliaria
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-charcoal font-semibold mt-1.5 leading-tight">
                {config?.aboutTitle || 'Trayectoria, Rigor Profesional y Compromiso'}
              </h2>
              <p className="mt-4 text-xs sm:text-sm text-stone-secondary font-light leading-relaxed whitespace-pre-line">
                {config?.aboutText ||
                  'Con una profunda vocación por el desarrollo urbano y el patrimonio arquitectónico de Necochea y Quequén, Horacio Loria Propiedades ofrece un servicio integral para la comercialización de residencias de alto nivel, departamentos con vista al mar y fracciones estratégicas.'}
              </p>

              {/* Grilla de Métricas Dinámicas */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-stone-border">
                {metricsList.map((metric, idx) => (
                  <div key={idx} className="flex flex-col">
                    <span className="font-serif text-2xl sm:text-3xl font-bold text-charcoal tracking-tight">
                      {metric.value}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.14em] text-stone-secondary mt-0.5">
                      {metric.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <Link
                  to="/nosotros"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-medium text-charcoal hover:text-bronze border-b border-charcoal hover:border-bronze pb-0.5 transition-colors"
                >
                  <span>Conocer más sobre nuestra trayectoria</span>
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
