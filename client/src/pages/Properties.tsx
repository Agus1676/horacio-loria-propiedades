import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { propertiesApi } from '../services/api';
import { Property, Pagination } from '../types';
import { PropertyCard } from '../components/common/PropertyCard';
import { Filter, X, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

export const Properties: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [properties, setProperties] = useState<Property[]>([]);
  const [zones, setZones] = useState<string[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  // Filtros sincronizados con la URL
  const operation = searchParams.get('operation') || '';
  const propertyType = searchParams.get('propertyType') || '';
  const zone = searchParams.get('zone') || '';
  const currency = searchParams.get('currency') || 'USD';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const bedrooms = searchParams.get('bedrooms') || '';
  const bathrooms = searchParams.get('bathrooms') || '';
  const garages = searchParams.get('garages') || '';
  const sortBy = searchParams.get('sortBy') || 'newest';
  const page = parseInt(searchParams.get('page') || '1', 10);

  // Actualizar un parámetro en la URL
  const updateFilter = (key: string, value: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    // Si se modifica cualquier filtro excepto 'page', volvemos a la página 1
    if (key !== 'page') {
      nextParams.set('page', '1');
    }
    setSearchParams(nextParams);
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  // Cargar lista de zonas una vez
  useEffect(() => {
    propertiesApi.getZones().then(setZones).catch(console.error);
  }, []);

  // Cargar propiedades al cambiar los parámetros
  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      try {
        const query: Record<string, string> = {};
        searchParams.forEach((val, key) => {
          if (val) query[key] = val;
        });

        const data = await propertiesApi.getAll(query);
        setProperties(data.properties || []);
        setPagination(data.pagination);
      } catch (err) {
        console.error('Error al obtener propiedades:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [searchParams]);

  return (
    <div className="pt-24 pb-20 bg-alabaster min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Encabezado Editorial */}
        <div className="border-b border-stone-border pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.24em] text-bronze font-semibold">
              Alquileres Temporales en Necochea & Quequén
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-charcoal font-semibold mt-1">
              Alojamientos Disponibles
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Botón Filtros Mobile */}
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="md:hidden flex items-center gap-2 bg-surface border border-stone-border px-4 py-2 text-xs uppercase tracking-[0.14em] text-charcoal font-medium shadow-subtle"
            >
              <Filter className="w-4 h-4 text-bronze" strokeWidth={1.5} />
              <span>Filtros</span>
            </button>

            {/* Selector de Orden */}
            <div className="flex items-center gap-2 bg-surface border border-stone-border px-3 py-1.5 shadow-subtle">
              <ArrowUpDown className="w-3.5 h-3.5 text-stone-secondary" strokeWidth={1.5} />
              <label htmlFor="sortBy-select" className="sr-only">Ordenar propiedades</label>
              <select
                id="sortBy-select"
                value={sortBy}
                onChange={(e) => updateFilter('sortBy', e.target.value)}
                className="bg-transparent text-xs text-charcoal font-medium focus:outline-none cursor-pointer"
              >
                <option value="newest">Más recientes</option>
                <option value="price_asc">Menor precio</option>
                <option value="price_desc">Mayor precio</option>
                <option value="oldest">Más antiguas</option>
              </select>
            </div>
          </div>
        </div>

        {/* Layout Principal: Sidebar de Filtros (Desktop) + Grilla de Resultados */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* BARRA LATERAL DE FILTROS (DESKTOP) */}
          <aside className="hidden md:block md:col-span-3 bg-surface p-6 border border-stone-border self-start sticky top-28 shadow-subtle">
            <div className="flex items-center justify-between pb-4 border-b border-stone-border mb-6">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-bronze" strokeWidth={1.5} />
                <span className="text-xs uppercase tracking-[0.18em] font-semibold text-charcoal">
                  Filtrar Inmuebles
                </span>
              </div>
              <button
                onClick={clearFilters}
                className="text-[11px] text-stone-secondary hover:text-bronze transition-colors"
              >
                Limpiar
              </button>
            </div>

            <div className="flex flex-col gap-5">
              {/* Operación */}
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-stone-secondary font-medium mb-1.5">
                  Operación
                </label>
                <select
                  value={operation}
                  onChange={(e) => updateFilter('operation', e.target.value)}
                  className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none focus:border-bronze"
                >
                  <option value="">Todas las operaciones</option>
                  <option value="VENTA">Venta</option>
                  <option value="ALQUILER">Alquiler</option>
                  <option value="TEMPORARIO">Alquiler Temporario</option>
                </select>
              </div>

              {/* Tipo de Inmueble */}
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-stone-secondary font-medium mb-1.5">
                  Tipo de Inmueble
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => updateFilter('propertyType', e.target.value)}
                  className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none focus:border-bronze"
                >
                  <option value="">Todos los tipos</option>
                  <option value="DEPARTAMENTO">Departamento</option>
                  <option value="CASA">Casa</option>
                  <option value="CHALET">Chalet</option>
                  <option value="LOTE">Lote / Terreno</option>
                  <option value="LOCAL">Local Comercial</option>
                  <option value="OFICINA">Oficina</option>
                  <option value="CAMPO">Campo</option>
                </select>
              </div>

              {/* Zona / Barrio */}
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-stone-secondary font-medium mb-1.5">
                  Zona / Barrio
                </label>
                <select
                  value={zone}
                  onChange={(e) => updateFilter('zone', e.target.value)}
                  className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none focus:border-bronze"
                >
                  <option value="">Todas las zonas</option>
                  {zones.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </div>

              {/* Moneda y Rango de Precio */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] uppercase tracking-[0.14em] text-stone-secondary font-medium">
                    Precio
                  </label>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => updateFilter('currency', 'USD')}
                      className={`text-[10px] px-2 py-0.5 font-medium border ${
                        currency === 'USD'
                          ? 'bg-charcoal text-white border-charcoal'
                          : 'bg-alabaster text-stone-secondary border-stone-border'
                      }`}
                    >
                      USD
                    </button>
                    <button
                      type="button"
                      onClick={() => updateFilter('currency', 'ARS')}
                      className={`text-[10px] px-2 py-0.5 font-medium border ${
                        currency === 'ARS'
                          ? 'bg-charcoal text-white border-charcoal'
                          : 'bg-alabaster text-stone-secondary border-stone-border'
                      }`}
                    >
                      ARS
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Mínimo"
                    value={minPrice}
                    onChange={(e) => updateFilter('minPrice', e.target.value)}
                    className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none focus:border-bronze"
                  />
                  <input
                    type="number"
                    placeholder="Máximo"
                    value={maxPrice}
                    onChange={(e) => updateFilter('maxPrice', e.target.value)}
                    className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none focus:border-bronze"
                  />
                </div>
              </div>

              {/* Dormitorios */}
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-stone-secondary font-medium mb-1.5">
                  Dormitorios Mínimos
                </label>
                <div className="grid grid-cols-5 gap-1">
                  {['', '1', '2', '3', '4'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => updateFilter('bedrooms', d)}
                      className={`text-xs py-1.5 border text-center transition-colors ${
                        bedrooms === d
                          ? 'bg-bronze text-white border-bronze font-semibold'
                          : 'bg-alabaster text-stone-secondary border-stone-border hover:border-charcoal'
                      }`}
                    >
                      {d === '' ? 'Todos' : `${d}+`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Baños */}
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-stone-secondary font-medium mb-1.5">
                  Baños Mínimos
                </label>
                <div className="grid grid-cols-4 gap-1">
                  {['', '1', '2', '3'].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => updateFilter('bathrooms', b)}
                      className={`text-xs py-1.5 border text-center transition-colors ${
                        bathrooms === b
                          ? 'bg-bronze text-white border-bronze font-semibold'
                          : 'bg-alabaster text-stone-secondary border-stone-border hover:border-charcoal'
                      }`}
                    >
                      {b === '' ? 'Todos' : `${b}+`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cocheras */}
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-stone-secondary font-medium mb-1.5">
                  Cocheras
                </label>
                <select
                  value={garages}
                  onChange={(e) => updateFilter('garages', e.target.value)}
                  className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none focus:border-bronze"
                >
                  <option value="">Indistinto</option>
                  <option value="1">Al menos 1 cochera</option>
                  <option value="2">2 o más cocheras</option>
                </select>
              </div>
            </div>
          </aside>

          {/* GRILLA DE PROPIEDADES */}
          <main className="md:col-span-9">
            {/* Contador de resultados */}
            <div className="mb-6 flex items-center justify-between text-xs text-stone-secondary">
              <span>
                Mostrando <strong className="text-charcoal font-medium">{properties.length}</strong> de{' '}
                <strong className="text-charcoal font-medium">{pagination.total}</strong> propiedades
              </span>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="bg-surface border border-stone-border h-96 animate-pulse" />
                ))}
              </div>
            ) : properties.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {properties.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>

                {/* Paginación */}
                {pagination.totalPages > 1 && (
                  <div className="mt-12 flex justify-center items-center gap-2">
                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        onClick={() => updateFilter('page', String(p))}
                        className={`w-9 h-9 text-xs font-medium border transition-colors ${
                          p === pagination.page
                            ? 'bg-charcoal text-white border-charcoal'
                            : 'bg-surface text-stone-secondary border-stone-border hover:border-bronze'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="bg-surface border border-stone-border p-12 text-center">
                <span className="font-serif text-2xl text-charcoal font-medium block mb-2">
                  No se encontraron propiedades
                </span>
                <p className="text-xs text-stone-secondary max-w-md mx-auto mb-6">
                  No hay inmuebles que coincidan con los filtros seleccionados en este momento. Intente ampliar el rango o eliminar algunos criterios.
                </p>
                <button
                  onClick={clearFilters}
                  className="bg-charcoal hover:bg-bronze text-white px-6 py-2.5 text-xs uppercase tracking-[0.16em] font-medium transition-colors"
                >
                  Restablecer Filtros
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* DRAWER DE FILTROS EN MOBILE */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-xs bg-surface h-full shadow-elevated p-6 overflow-y-auto flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-stone-border mb-6">
                <span className="text-xs uppercase tracking-[0.18em] font-semibold text-charcoal">
                  Filtros
                </span>
                <button onClick={() => setMobileFiltersOpen(false)} aria-label="Cerrar filtros">
                  <X className="w-5 h-5 text-charcoal" strokeWidth={1.5} />
                </button>
              </div>

              {/* Mismos controles para mobile */}
              <div className="flex flex-col gap-5">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-stone-secondary font-medium mb-1.5">
                    Operación
                  </label>
                  <select
                    value={operation}
                    onChange={(e) => updateFilter('operation', e.target.value)}
                    className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none"
                  >
                    <option value="">Todas las operaciones</option>
                    <option value="VENTA">Venta</option>
                    <option value="ALQUILER">Alquiler</option>
                    <option value="TEMPORARIO">Alquiler Temporario</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-stone-secondary font-medium mb-1.5">
                    Tipo de Inmueble
                  </label>
                  <select
                    value={propertyType}
                    onChange={(e) => updateFilter('propertyType', e.target.value)}
                    className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none"
                  >
                    <option value="">Todos los tipos</option>
                    <option value="DEPARTAMENTO">Departamento</option>
                    <option value="CASA">Casa</option>
                    <option value="CHALET">Chalet</option>
                    <option value="LOTE">Lote / Terreno</option>
                    <option value="LOCAL">Local Comercial</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-stone-secondary font-medium mb-1.5">
                    Zona / Barrio
                  </label>
                  <select
                    value={zone}
                    onChange={(e) => updateFilter('zone', e.target.value)}
                    className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none"
                  >
                    <option value="">Todas las zonas</option>
                    {zones.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-stone-border flex gap-3">
              <button
                onClick={clearFilters}
                className="flex-1 py-2.5 border border-stone-border text-xs uppercase tracking-[0.14em] font-medium text-stone-secondary hover:text-charcoal"
              >
                Limpiar
              </button>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="flex-1 py-2.5 bg-charcoal text-white text-xs uppercase tracking-[0.14em] font-medium hover:bg-bronze"
              >
                Ver Resultados
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
