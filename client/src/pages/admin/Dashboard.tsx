import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../services/api';
import { Property, Inquiry, ValuationRequest } from '../../types';
import {
  Building2,
  Key,
  MessageSquare,
  Calculator,
  Plus,
  ArrowRight,
  Sliders,
  Clock,
  MessageCircle,
  ExternalLink
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<{
    totalProperties: number;
    availableProperties: number;
    propertiesVenta: number;
    propertiesAlquiler: number;
    newInquiriesCount: number;
    pendingValuationsCount: number;
    recentInquiries: Inquiry[];
    recentValuations: ValuationRequest[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-2 border-bronze border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Encabezado del Dashboard */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-border">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-bronze font-semibold">
            Panel General
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mt-1">
            Resumen Operativo
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/propiedades/nueva"
            className="bg-charcoal hover:bg-bronze text-white px-4 py-2.5 text-xs uppercase tracking-[0.14em] font-medium transition-colors flex items-center gap-2 shadow-subtle"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Nueva Propiedad</span>
          </Link>
          <Link
            to="/admin/configuracion"
            className="bg-surface border border-stone-border hover:border-bronze text-charcoal px-4 py-2.5 text-xs uppercase tracking-[0.14em] font-medium transition-colors flex items-center gap-2 shadow-subtle"
          >
            <Sliders className="w-4 h-4 text-bronze" strokeWidth={1.5} />
            <span>Editar Web</span>
          </Link>
        </div>
      </div>

      {/* Tarjetas de Métricas en Vivo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-surface p-5 border border-stone-border shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-secondary">
            <span className="text-[11px] uppercase tracking-[0.14em] font-medium">Propiedades Activas</span>
            <Building2 className="w-5 h-5 text-bronze" strokeWidth={1.5} />
          </div>
          <div className="mt-4">
            <span className="font-serif text-3xl font-bold text-charcoal">
              {stats?.availableProperties || 0}
            </span>
            <span className="text-xs text-stone-secondary ml-2 font-normal">
              de {stats?.totalProperties || 0} totales
            </span>
          </div>
          <Link
            to="/admin/propiedades"
            className="mt-3 text-[11px] text-bronze font-medium hover:underline flex items-center gap-1"
          >
            <span>Administrar catálogo</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-surface p-5 border border-stone-border shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-secondary">
            <span className="text-[11px] uppercase tracking-[0.14em] font-medium">Venta vs Alquiler</span>
            <Key className="w-5 h-5 text-bronze" strokeWidth={1.5} />
          </div>
          <div className="mt-4 flex items-baseline gap-3">
            <div>
              <span className="font-serif text-3xl font-bold text-charcoal">
                {stats?.propertiesVenta || 0}
              </span>
              <span className="text-[11px] text-stone-secondary ml-1">Venta</span>
            </div>
            <div className="text-stone-border">/</div>
            <div>
              <span className="font-serif text-3xl font-bold text-charcoal">
                {stats?.propertiesAlquiler || 0}
              </span>
              <span className="text-[11px] text-stone-secondary ml-1">Alquiler</span>
            </div>
          </div>
          <Link
            to="/admin/propiedades"
            className="mt-3 text-[11px] text-bronze font-medium hover:underline flex items-center gap-1"
          >
            <span>Ver listado</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-surface p-5 border border-stone-border shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-secondary">
            <span className="text-[11px] uppercase tracking-[0.14em] font-medium">Consultas Nuevas</span>
            <MessageSquare className="w-5 h-5 text-bronze" strokeWidth={1.5} />
          </div>
          <div className="mt-4">
            <span className="font-serif text-3xl font-bold text-charcoal">
              {stats?.newInquiriesCount || 0}
            </span>
            <span className="text-xs text-stone-secondary ml-2">sin responder</span>
          </div>
          <Link
            to="/admin/consultas?tab=inquiries"
            className="mt-3 text-[11px] text-bronze font-medium hover:underline flex items-center gap-1"
          >
            <span>Ver bandeja de entrada</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-surface p-5 border border-stone-border shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-secondary">
            <span className="text-[11px] uppercase tracking-[0.14em] font-medium">Tasaciones Pendientes</span>
            <Calculator className="w-5 h-5 text-bronze" strokeWidth={1.5} />
          </div>
          <div className="mt-4">
            <span className="font-serif text-3xl font-bold text-charcoal">
              {stats?.pendingValuationsCount || 0}
            </span>
            <span className="text-xs text-stone-secondary ml-2">pendientes</span>
          </div>
          <Link
            to="/admin/consultas?tab=valuations"
            className="mt-3 text-[11px] text-bronze font-medium hover:underline flex items-center gap-1"
          >
            <span>Ver solicitudes</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Tablas de Última Actividad */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Últimas Consultas Recibidas */}
        <div className="bg-surface p-6 border border-stone-border shadow-subtle">
          <div className="flex items-center justify-between pb-4 border-b border-stone-border mb-4">
            <h2 className="text-xs uppercase tracking-[0.18em] font-semibold text-charcoal">
              Últimas Consultas de Propiedades
            </h2>
            <Link to="/admin/consultas?tab=inquiries" className="text-xs text-bronze hover:underline">
              Ver todas
            </Link>
          </div>

          {stats?.recentInquiries && stats.recentInquiries.length > 0 ? (
            <div className="flex flex-col divide-y divide-stone-border/60">
              {stats.recentInquiries.map((inq) => {
                const cleanPhone = inq.phone.replace(/\D/g, '');
                const waUrl = `https://wa.me/${cleanPhone.startsWith('549') ? cleanPhone : '549' + cleanPhone}?text=${encodeURIComponent(
                  `Hola ${inq.name}, te escribo de Horacio Loria Propiedades en respuesta a tu consulta.`
                )}`;
                return (
                  <div key={inq.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-xs font-semibold text-charcoal">{inq.name}</strong>
                        <span className={`text-[9px] uppercase px-1.5 py-0.5 font-medium ${
                          inq.status === 'NUEVA' ? 'bg-amber-100 text-amber-800' : 'bg-stone-tag text-stone-secondary'
                        }`}>
                          {inq.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-secondary mt-0.5 line-clamp-1">{inq.message}</p>
                      {inq.property && (
                        <span className="text-[10px] text-bronze font-mono mt-0.5 block">
                          Ref: {inq.property.refCode} — {inq.property.title}
                        </span>
                      )}
                    </div>

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 bg-[#1B3B2B] hover:bg-[#142C20] text-white px-2.5 py-1 text-[10px] uppercase tracking-wider font-medium flex items-center gap-1 self-start sm:self-center"
                    >
                      <MessageCircle className="w-3 h-3 text-[#8C7355]" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-stone-secondary py-6 text-center">No hay consultas registradas aún.</p>
          )}
        </div>

        {/* Últimas Solicitudes de Tasación */}
        <div className="bg-surface p-6 border border-stone-border shadow-subtle">
          <div className="flex items-center justify-between pb-4 border-b border-stone-border mb-4">
            <h2 className="text-xs uppercase tracking-[0.18em] font-semibold text-charcoal">
              Últimas Solicitudes de Tasación
            </h2>
            <Link to="/admin/consultas?tab=valuations" className="text-xs text-bronze hover:underline">
              Ver todas
            </Link>
          </div>

          {stats?.recentValuations && stats.recentValuations.length > 0 ? (
            <div className="flex flex-col divide-y divide-stone-border/60">
              {stats.recentValuations.map((val) => {
                const cleanPhone = val.phone.replace(/\D/g, '');
                const waUrl = `https://wa.me/${cleanPhone.startsWith('549') ? cleanPhone : '549' + cleanPhone}?text=${encodeURIComponent(
                  `Hola ${val.name}, te escribo de Horacio Loria Propiedades respecto a tu solicitud de tasación para ${val.propertyType} en ${val.address}.`
                )}`;
                return (
                  <div key={val.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-xs font-semibold text-charcoal">{val.name}</strong>
                        <span className={`text-[9px] uppercase px-1.5 py-0.5 font-medium ${
                          val.status === 'PENDIENTE' ? 'bg-amber-100 text-amber-800' : 'bg-stone-tag text-stone-secondary'
                        }`}>
                          {val.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-secondary mt-0.5">
                        {val.propertyType} en {val.address} {val.zone ? `(${val.zone})` : ''} — {val.desiredOperation}
                      </p>
                    </div>

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 bg-[#1B3B2B] hover:bg-[#142C20] text-white px-2.5 py-1 text-[10px] uppercase tracking-wider font-medium flex items-center gap-1 self-start sm:self-center"
                    >
                      <MessageCircle className="w-3 h-3 text-[#8C7355]" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-stone-secondary py-6 text-center">No hay tasaciones registradas aún.</p>
          )}
        </div>
      </div>
    </div>
  );
};
