import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { propertiesApi } from '../../services/api';
import { Property } from '../../types';
import {
  Plus,
  Search,
  Star,
  Edit,
  Trash2,
  ExternalLink,
  DollarSign,
  Check,
  X,
  Upload
} from 'lucide-react';

export const PropertyList: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Estado para edición rápida de precio
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [quickPrice, setQuickPrice] = useState<string>('');
  const [quickCurrency, setQuickCurrency] = useState<string>('USD');

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const data = await propertiesApi.getAll({
        status: statusFilter,
        search,
        limit: 100,
      });
      setProperties(data.properties || []);
    } catch (err) {
      console.error('Error al cargar propiedades:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProperties();
  };

  const handleToggleFeatured = async (id: string, current: boolean) => {
    try {
      await propertiesApi.patchFeatured(id, !current);
      setProperties((prev) =>
        prev.map((p) => (p.id === id ? { ...p, featured: !current } : p))
      );
    } catch (err) {
      console.error('Error al alternar destacado:', err);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await propertiesApi.patchStatus(id, newStatus);
      setProperties((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: newStatus as any } : p))
      );
    } catch (err) {
      console.error('Error al cambiar estado:', err);
    }
  };

  const handleSaveQuickPrice = async (id: string) => {
    try {
      const parsedPrice = quickPrice ? parseFloat(quickPrice) : null;
      await propertiesApi.patchPrice(id, parsedPrice, quickCurrency);
      setProperties((prev) =>
        prev.map((p) =>
          p.id === id
            ? { ...p, price: parsedPrice, currency: quickCurrency as any, consultPrice: !parsedPrice }
            : p
        )
      );
      setEditingPriceId(null);
    } catch (err) {
      console.error('Error al actualizar precio:', err);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`¿Está seguro de eliminar la propiedad "${title}"? Esta acción no se puede deshacer.`)) {
      return;
    }
    try {
      await propertiesApi.delete(id);
      setProperties((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error('Error al eliminar:', err);
      alert('Error al eliminar la propiedad.');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Encabezado y Acción */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-border">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-bronze font-semibold">
            Inventario Inmobiliario
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mt-1">
            Gestión de Propiedades
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
          <Link
            to="/admin/importar"
            className="border border-charcoal text-charcoal hover:bg-charcoal hover:text-white px-4 py-2.5 text-xs uppercase tracking-[0.14em] font-medium transition-colors flex items-center gap-2"
          >
            <Upload className="w-4 h-4" strokeWidth={1.5} />
            <span>Importar WhatsApp</span>
          </Link>

          <Link
            to="/admin/propiedades/nueva"
            className="bg-charcoal hover:bg-bronze text-white px-5 py-2.5 text-xs uppercase tracking-[0.16em] font-medium transition-colors flex items-center gap-2 shadow-subtle"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Nueva Propiedad</span>
          </Link>
        </div>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="bg-surface p-4 border border-stone-border shadow-subtle flex flex-col sm:flex-row gap-3 justify-between items-center">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Buscar por título, dirección, ref..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-alabaster border border-stone-border text-xs text-charcoal py-2 pl-9 pr-3 focus:outline-none focus:border-bronze"
          />
          <Search className="w-4 h-4 text-stone-secondary absolute left-3 top-2.5" strokeWidth={1.5} />
        </form>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-xs text-stone-secondary uppercase tracking-wider font-medium">
            Estado:
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-alabaster border border-stone-border text-xs text-charcoal py-2 px-3 focus:outline-none"
          >
            <option value="ALL">Todos los estados</option>
            <option value="DISPONIBLE">Disponibles</option>
            <option value="RESERVADO">Reservados</option>
            <option value="VENDIDO">Vendidos</option>
            <option value="PAUSADO">Pausados</option>
          </select>
        </div>
      </div>

      {/* Tabla de Propiedades */}
      <div className="bg-surface border border-stone-border shadow-subtle overflow-x-auto">
        {loading ? (
          <div className="p-12 text-center text-xs text-stone-secondary">
            Cargando listado de propiedades...
          </div>
        ) : properties.length > 0 ? (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-stone-border bg-stone-tag/60 text-stone-secondary uppercase tracking-[0.14em] text-[10px]">
                <th className="py-3 px-4">Ref / Inmueble</th>
                <th className="py-3 px-4">Operación</th>
                <th className="py-3 px-4">Tipo</th>
                <th className="py-3 px-4">Precio</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-center">Destacada</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-border/60">
              {properties.map((prop) => {
                const mainImg = prop.images?.find((img) => img.isMain) || prop.images?.[0];
                return (
                  <tr key={prop.id} className="hover:bg-alabaster/50 transition-colors">
                    {/* Inmueble */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 bg-stone-tag shrink-0 overflow-hidden border border-stone-border">
                          {mainImg ? (
                            <img src={mainImg.url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[9px] text-stone-secondary">
                              Sin foto
                            </div>
                          )}
                        </div>
                        <div className="max-w-xs">
                          <span className="font-mono text-[10px] text-bronze font-semibold block">
                            {prop.refCode}
                          </span>
                          <span className="font-semibold text-charcoal line-clamp-1">
                            {prop.title}
                          </span>
                          <span className="text-[11px] text-stone-secondary block truncate">
                            {prop.address}, {prop.zone}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Operación */}
                    <td className="py-3 px-4">
                      <span className="bg-charcoal text-white text-[9px] uppercase tracking-wider px-2 py-0.5 font-medium">
                        {prop.operation}
                      </span>
                    </td>

                    {/* Tipo */}
                    <td className="py-3 px-4 text-stone-secondary uppercase text-[11px]">
                      {prop.propertyType}
                    </td>

                    {/* Precio & Edición Rápida */}
                    <td className="py-3 px-4">
                      {editingPriceId === prop.id ? (
                        <div className="flex items-center gap-1">
                          <select
                            value={quickCurrency}
                            onChange={(e) => setQuickCurrency(e.target.value)}
                            className="bg-alabaster border border-stone-border text-[10px] p-1"
                          >
                            <option value="USD">USD</option>
                            <option value="ARS">ARS</option>
                          </select>
                          <input
                            type="number"
                            value={quickPrice}
                            onChange={(e) => setQuickPrice(e.target.value)}
                            placeholder="Monto"
                            className="w-20 bg-alabaster border border-stone-border text-[11px] p-1"
                          />
                          <button
                            onClick={() => handleSaveQuickPrice(prop.id)}
                            className="p-1 text-green-700 hover:text-green-900"
                            title="Guardar"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setEditingPriceId(null)}
                            className="p-1 text-red-600 hover:text-red-800"
                            title="Cancelar"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 group/price">
                          <strong className="font-serif text-sm font-bold text-charcoal">
                            {prop.consultPrice || !prop.price
                              ? 'Consultar'
                              : `${prop.currency} ${new Intl.NumberFormat('es-AR').format(prop.price)}`}
                          </strong>
                          <button
                            onClick={() => {
                              setEditingPriceId(prop.id);
                              setQuickPrice(prop.price ? String(prop.price) : '');
                              setQuickCurrency(prop.currency || 'USD');
                            }}
                            className="opacity-0 group-hover/price:opacity-100 text-stone-secondary hover:text-bronze p-0.5"
                            title="Edición rápida de precio"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </td>

                    {/* Estado con selector directo */}
                    <td className="py-3 px-4">
                      <select
                        value={prop.status}
                        onChange={(e) => handleStatusChange(prop.id, e.target.value)}
                        className={`text-[10px] uppercase font-semibold px-2 py-1 border cursor-pointer ${
                          prop.status === 'DISPONIBLE'
                            ? 'bg-green-50 text-green-800 border-green-200'
                            : prop.status === 'RESERVADO'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : prop.status === 'VENDIDO'
                            ? 'bg-neutral-100 text-neutral-800 border-neutral-300'
                            : 'bg-stone-tag text-stone-secondary border-stone-border'
                        }`}
                      >
                        <option value="DISPONIBLE">Disponible</option>
                        <option value="RESERVADO">Reservado</option>
                        <option value="VENDIDO">Vendido</option>
                        <option value="PAUSADO">Pausado</option>
                      </select>
                    </td>

                    {/* Toggle Destacada */}
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleToggleFeatured(prop.id, prop.featured)}
                        className={`p-1.5 transition-colors ${
                          prop.featured ? 'text-amber-500 hover:text-amber-600' : 'text-stone-border hover:text-stone-secondary'
                        }`}
                        title={prop.featured ? 'Quitar de destacadas' : 'Marcar como destacada en Home'}
                      >
                        <Star className="w-4 h-4 fill-current" strokeWidth={1.5} />
                      </button>
                    </td>

                    {/* Acciones */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/propiedades/${prop.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-stone-secondary hover:text-charcoal"
                          title="Ver en la web pública"
                        >
                          <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
                        </Link>

                        <Link
                          to={`/admin/propiedades/${prop.id}`}
                          className="p-1.5 text-stone-secondary hover:text-bronze"
                          title="Editar propiedad completa"
                        >
                          <Edit className="w-4 h-4" strokeWidth={1.5} />
                        </Link>

                        <button
                          onClick={() => handleDelete(prop.id, prop.title)}
                          className="p-1.5 text-stone-secondary hover:text-red-600"
                          title="Eliminar propiedad"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="p-12 text-center text-xs text-stone-secondary">
            No se encontraron propiedades.
          </div>
        )}
      </div>
    </div>
  );
};
