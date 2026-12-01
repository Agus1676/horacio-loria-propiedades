import React from 'react';
import { Link } from 'react-router-dom';
import { useSiteConfig } from '../context/SiteConfigContext';
import { AboutMetric } from '../types';
import { ShieldCheck, MapPin, Clock, Award, Building, Compass } from 'lucide-react';

export const About: React.FC = () => {
  const { config } = useSiteConfig();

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

  return (
    <div className="pt-24 pb-28 bg-alabaster min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <div className="border-b border-stone-border pb-12 mb-14 text-center max-w-3xl mx-auto">
          <span className="text-xs uppercase tracking-[0.24em] text-bronze font-semibold">
            Identidad & Trayectoria
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-charcoal mt-2 leading-tight">
            {config?.aboutTitle || 'Trayectoria, Rigor Profesional y Compromiso'}
          </h1>
          <p className="mt-4 text-xs sm:text-base text-stone-secondary font-light leading-relaxed">
            Especialistas en alquileres temporales en Necochea y Quequén. Respaldo, verificación y atención personalizada durante toda tu estadía.
          </p>
        </div>

        {/* Sección Visual y Texto */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center mb-20">
          <div className="lg:col-span-6 relative">
            <div className="aspect-[4/5] bg-stone-tag border border-stone-border shadow-card overflow-hidden">
              <img
                src={config?.aboutPhoto || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80'}
                alt="Horacio Loria"
                className="w-full h-full object-cover"
              />
            </div>
            {config?.matricula && (
              <div className="absolute -bottom-4 right-4 bg-surface p-4 border border-stone-border shadow-elevated max-w-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-bronze" strokeWidth={1.5} />
                  <span className="text-[10px] uppercase tracking-wider text-stone-secondary font-medium">
                    Colegio de Martilleros
                  </span>
                </div>
                <p className="font-serif text-xs font-bold text-charcoal mt-1">{config.matricula}</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 flex flex-col gap-6">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal">
              Compromiso ético y visión de ciudad
            </h2>
            <div className="text-xs sm:text-sm text-stone-secondary leading-relaxed font-light space-y-4 whitespace-pre-line">
              {config?.aboutText ||
                'Con una profunda vocación por el desarrollo urbano y el patrimonio arquitectónico de Necochea y Quequén, Horacio Loria Propiedades ofrece un servicio integral para la comercialización de residencias de alto nivel, departamentos con vista al mar y fracciones estratégicas.'}
            </div>

            {/* Pilares */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-stone-border">
              <div className="flex items-start gap-3">
                <Award className="w-4 h-4 text-bronze shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <h4 className="text-xs font-semibold text-charcoal uppercase tracking-wider">Tasación Rigurosa</h4>
                  <p className="text-[11px] text-stone-secondary mt-0.5">Valuaciones sustentadas en datos analíticos de mercado.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Compass className="w-4 h-4 text-bronze shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <h4 className="text-xs font-semibold text-charcoal uppercase tracking-wider">Criterio Arquitectónico</h4>
                  <p className="text-[11px] text-stone-secondary mt-0.5">Puesta en valor de la espacialidad y los materiales nobles.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Métricas */}
        <div className="bg-surface p-8 sm:p-12 border border-stone-border shadow-subtle mb-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {metricsList.map((m, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <span className="font-serif text-3xl sm:text-5xl font-bold text-charcoal tracking-tight">
                  {m.value}
                </span>
                <span className="text-xs uppercase tracking-[0.16em] text-stone-secondary mt-2">
                  {m.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* CTA a Contacto */}
        <div className="bg-charcoal text-white p-8 sm:p-12 text-center">
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold mb-2">
            Visítenos en nuestra oficina
          </h3>
          <p className="text-xs sm:text-sm text-stone-light max-w-xl mx-auto mb-6 font-light">
            {config?.address || 'Calle 4 N° 3943, Necochea, Provincia de Buenos Aires'}. Horarios de atención: {config?.hours || 'De 9:00 a 16:00 hs'}.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/contacto"
              className="bg-bronze hover:bg-bronze-dark text-white px-8 py-3 text-xs uppercase tracking-[0.16em] font-medium transition-colors"
            >
              Contactar Ahora
            </Link>
            <Link
              to="/propiedades"
              className="border border-white/30 hover:border-white text-white px-8 py-3 text-xs uppercase tracking-[0.16em] font-medium transition-colors"
            >
              Ver Propiedades en Venta
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
