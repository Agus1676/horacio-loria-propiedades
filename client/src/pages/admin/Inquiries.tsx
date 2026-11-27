import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { inquiriesApi, valuationsApi } from '../../services/api';
import { Inquiry, ValuationRequest } from '../../types';
import {
  MessageSquare,
  Calculator,
  MessageCircle,
  Trash2,
  ExternalLink,
  Calendar,
  CheckCircle,
  Archive,
  Clock,
  User,
  Phone,
  Mail,
  Home
} from 'lucide-react';

export const Inquiries: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'inquiries';

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [valuations, setValuations] = useState<ValuationRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInbox = async () => {
    setLoading(true);
    try {
      const [inqData, valData] = await Promise.all([
        inquiriesApi.getAll(),
        valuationsApi.getAll(),
      ]);
      setInquiries(inqData);
      setValuations(valData);
    } catch (err) {
      console.error('Error al cargar bandeja:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInbox();
  }, []);

  const handleUpdateInquiryStatus = async (id: string, newStatus: string) => {
    try {
      await inquiriesApi.updateStatus(id, newStatus);
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus as any } : item))
      );
    } catch (err) {
      console.error('Error al actualizar estado:', err);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!window.confirm('¿Eliminar esta consulta?')) return;
    try {
      await inquiriesApi.delete(id);
      setInquiries((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error('Error al eliminar consulta:', err);
    }
  };

  const handleUpdateValuationStatus = async (id: string, newStatus: string) => {
    try {
      await valuationsApi.updateStatus(id, newStatus);
      setValuations((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus as any } : item))
      );
    } catch (err) {
      console.error('Error al actualizar estado de tasación:', err);
    }
  };

  const handleDeleteValuation = async (id: string) => {
    if (!window.confirm('¿Eliminar esta solicitud de tasación?')) return;
    try {
      await valuationsApi.delete(id);
      setValuations((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error('Error al eliminar tasación:', err);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Encabezado */}
      <div className="pb-6 border-b border-stone-border">
        <span className="text-xs uppercase tracking-[0.2em] text-bronze font-semibold">
          Comunicaciones
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mt-1">
          Bandeja de Consultas & Tasaciones
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-border gap-4">
        <button
          onClick={() => setSearchParams({ tab: 'inquiries' })}
          className={`pb-3 text-xs uppercase tracking-[0.16em] font-semibold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'inquiries'
              ? 'border-bronze text-charcoal'
              : 'border-transparent text-stone-secondary hover:text-charcoal'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-bronze" strokeWidth={1.5} />
          <span>Consultas de Propiedades ({inquiries.length})</span>
        </button>

        <button
          onClick={() => setSearchParams({ tab: 'valuations' })}
          className={`pb-3 text-xs uppercase tracking-[0.16em] font-semibold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'valuations'
              ? 'border-bronze text-charcoal'
              : 'border-transparent text-stone-secondary hover:text-charcoal'
          }`}
        >
          <Calculator className="w-4 h-4 text-bronze" strokeWidth={1.5} />
          <span>Solicitudes de Tasación ({valuations.length})</span>
        </button>
      </div>

      {/* CONTENIDO DE CONSULTAS DE PROPIEDADES */}
      {activeTab === 'inquiries' && (
        <div className="flex flex-col gap-4">
          {loading ? (
            <div className="bg-surface p-12 text-center text-xs text-stone-secondary border border-stone-border">
              Cargando consultas...
            </div>
          ) : inquiries.length > 0 ? (
            inquiries.map((inq) => {
              const cleanPhone = inq.phone.replace(/\D/g, '');
              const waNumber = cleanPhone.startsWith('549') ? cleanPhone : '549' + cleanPhone;
              const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
                `Hola ${inq.name}, te escribo de Horacio Loria Propiedades en respuesta a tu consulta sobre ${
                  inq.property ? `"${inq.property.title}" (Ref: ${inq.property.refCode})` : 'nuestras propiedades'
                }.`
              )}`;

              return (
                <div
                  key={inq.id}
                  className="bg-surface p-6 border border-stone-border shadow-subtle flex flex-col md:flex-row md:items-start justify-between gap-6"
                >
                  <div className="flex-1 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <strong className="text-sm font-semibold text-charcoal">{inq.name}</strong>
                      <span className="text-[11px] text-stone-secondary flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(inq.createdAt).toLocaleDateString('es-AR', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>

                      {/* Selector de Estado */}
                      <select
                        value={inq.status}
                        onChange={(e) => handleUpdateInquiryStatus(inq.id, e.target.value)}
                        className={`text-[10px] uppercase font-semibold px-2 py-0.5 border cursor-pointer ${
                          inq.status === 'NUEVA'
                            ? 'bg-amber-50 text-amber-800 border-amber-300'
                            : inq.status === 'CONTACTADA'
                            ? 'bg-blue-50 text-blue-800 border-blue-300'
                            : 'bg-stone-tag text-stone-secondary border-stone-border'
                        }`}
                      >
                        <option value="NUEVA">Nueva</option>
                        <option value="CONTACTADA">Contactada</option>
                        <option value="ARCHIVADA">Archivada</option>
                      </select>
                    </div>

                    {/* Ficha de Propiedad Asociada */}
                    {inq.property && (
                      <div className="bg-alabaster p-3 border border-stone-border flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <Home className="w-4 h-4 text-bronze shrink-0" />
                          <span className="font-mono text-bronze font-semibold">[{inq.property.refCode}]</span>
                          <span className="font-medium text-charcoal truncate max-w-md">{inq.property.title}</span>
                        </div>
                        <Link
                          to={`/propiedades/${inq.property.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-stone-secondary hover:text-charcoal flex items-center gap-1 shrink-0 ml-2"
                        >
                          <span>Ver ficha</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    )}

                    {/* Mensaje */}
                    <div className="bg-stone-tag/30 p-3 border border-stone-border/60 text-xs text-charcoal leading-relaxed font-light whitespace-pre-line">
                      "{inq.message}"
                    </div>

                    {/* Datos de Contacto */}
                    <div className="flex flex-wrap gap-4 text-xs text-stone-secondary pt-1">
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-charcoal" />
                        <strong className="text-charcoal font-medium">{inq.phone}</strong>
                      </span>
                      {inq.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-charcoal" />
                          <span>{inq.email}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex md:flex-col items-center md:items-end gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-stone-border">
                    {/* BOTÓN 1-CLIC WHATSAPP */}
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-[#1B3B2B] hover:bg-[#142C20] text-white px-4 py-2.5 text-xs uppercase tracking-[0.14em] font-medium transition-colors flex items-center gap-2 shadow-subtle"
                    >
                      <MessageCircle className="w-4 h-4 text-[#8C7355]" />
                      <span>Responder WhatsApp</span>
                    </a>

                    <button
                      onClick={() => handleDeleteInquiry(inq.id)}
                      className="p-2 text-stone-secondary hover:text-red-600 transition-colors"
                      title="Eliminar consulta"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bg-surface p-12 text-center text-xs text-stone-secondary border border-stone-border">
              No hay consultas de propiedades registradas.
            </div>
          )}
        </div>
      )}

      {/* CONTENIDO DE SOLICITUDES DE TASACIÓN */}
      {activeTab === 'valuations' && (
        <div className="flex flex-col gap-4">
          {loading ? (
            <div className="bg-surface p-12 text-center text-xs text-stone-secondary border border-stone-border">
              Cargando solicitudes de tasación...
            </div>
          ) : valuations.length > 0 ? (
            valuations.map((val) => {
              const cleanPhone = val.phone.replace(/\D/g, '');
              const waNumber = cleanPhone.startsWith('549') ? cleanPhone : '549' + cleanPhone;
              const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
                `Hola ${val.name}, te escribo de Horacio Loria Propiedades respecto a tu solicitud de tasación para ${val.propertyType} ubicada en ${val.address}.`
              )}`;

              return (
                <div
                  key={val.id}
                  className="bg-surface p-6 border border-stone-border shadow-subtle flex flex-col md:flex-row md:items-start justify-between gap-6"
                >
                  <div className="flex-1 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <strong className="text-sm font-semibold text-charcoal">{val.name}</strong>
                      <span className="text-[11px] text-stone-secondary flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(val.createdAt).toLocaleDateString('es-AR', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>

                      {/* Selector de Estado */}
                      <select
                        value={val.status}
                        onChange={(e) => handleUpdateValuationStatus(val.id, e.target.value)}
                        className={`text-[10px] uppercase font-semibold px-2 py-0.5 border cursor-pointer ${
                          val.status === 'PENDIENTE'
                            ? 'bg-amber-50 text-amber-800 border-amber-300'
                            : val.status === 'CONTACTADA'
                            ? 'bg-blue-50 text-blue-800 border-blue-300'
                            : 'bg-stone-tag text-stone-secondary border-stone-border'
                        }`}
                      >
                        <option value="PENDIENTE">Pendiente</option>
                        <option value="CONTACTADA">Contactada</option>
                        <option value="ARCHIVADA">Archivada</option>
                      </select>
                    </div>

                    {/* Datos del Inmueble a Tasar */}
                    <div className="bg-alabaster p-4 border border-stone-border grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <span className="block text-[10px] uppercase text-stone-secondary">Tipo</span>
                        <strong className="text-charcoal font-semibold">{val.propertyType}</strong>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-stone-secondary">Operación</span>
                        <strong className="text-charcoal font-semibold">{val.desiredOperation}</strong>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-stone-secondary">Dirección</span>
                        <strong className="text-charcoal font-semibold">{val.address}</strong>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-stone-secondary">Zona</span>
                        <strong className="text-charcoal font-semibold">{val.zone || 'No indicada'}</strong>
                      </div>
                      {val.approxSurface && (
                        <div>
                          <span className="block text-[10px] uppercase text-stone-secondary">Superficie</span>
                          <strong className="text-charcoal font-semibold">{val.approxSurface} m²</strong>
                        </div>
                      )}
                      {val.rooms && (
                        <div>
                          <span className="block text-[10px] uppercase text-stone-secondary">Ambientes</span>
                          <strong className="text-charcoal font-semibold">{val.rooms}</strong>
                        </div>
                      )}
                    </div>

                    {/* Comentarios del cliente */}
                    {val.comments && (
                      <div className="bg-stone-tag/30 p-3 border border-stone-border/60 text-xs text-charcoal leading-relaxed font-light">
                        <strong className="block text-[10px] uppercase tracking-wider text-stone-secondary mb-1">
                          Comentarios del Propietario:
                        </strong>
                        "{val.comments}"
                      </div>
                    )}

                    {/* Contacto */}
                    <div className="flex flex-wrap gap-4 text-xs text-stone-secondary pt-1">
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-charcoal" />
                        <strong className="text-charcoal font-medium">{val.phone}</strong>
                      </span>
                      {val.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-charcoal" />
                          <span>{val.email}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex md:flex-col items-center md:items-end gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-stone-border">
                    {/* BOTÓN 1-CLIC WHATSAPP */}
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-[#1B3B2B] hover:bg-[#142C20] text-white px-4 py-2.5 text-xs uppercase tracking-[0.14em] font-medium transition-colors flex items-center gap-2 shadow-subtle"
                    >
                      <MessageCircle className="w-4 h-4 text-[#8C7355]" />
                      <span>Responder WhatsApp</span>
                    </a>

                    <button
                      onClick={() => handleDeleteValuation(val.id)}
                      className="p-2 text-stone-secondary hover:text-red-600 transition-colors"
                      title="Eliminar tasación"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bg-surface p-12 text-center text-xs text-stone-secondary border border-stone-border">
              No hay solicitudes de tasación registradas.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
