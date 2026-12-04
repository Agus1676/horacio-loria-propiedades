import React, { useState } from 'react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { buildWaLink } from '../../lib/motion';
import { valuationsApi } from '../../services/api';
import { WhatsAppIcon } from '../common/WhatsAppIcon';

export const Owners: React.FC = () => {
  const { config } = useSiteConfig();
  const [f, setF] = useState({ type: 'Departamento', zone: '', guests: '4', name: '', phone: '' });

  const message = `Hola Horacio Loria Propiedades, soy propietario y quiero alquilar mi ${f.type.toLowerCase()} en temporada${f.zone ? ` (zona ${f.zone})` : ''}, capacidad para ${f.guests} personas. Mi nombre es ${f.name || '—'}${f.phone ? `, teléfono ${f.phone}` : ''}.`;
  const wa = buildWaLink(config?.whatsappLinkNumber, message);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    valuationsApi
      .create({
        name: f.name,
        email: '',
        phone: f.phone,
        propertyType: f.type.toUpperCase(),
        address: f.zone || 'A definir',
        zone: f.zone,
        desiredOperation: 'Alquiler Temporal',
        comments: `Capacidad: ${f.guests} personas (formulario web).`,
      })
      .catch((err) => console.error(err));
    window.open(wa, '_blank', 'noopener');
  };

  const field = 'w-full h-10 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-900 px-3.5 focus:outline-none focus:border-neutral-900 focus:bg-white transition-colors';
  const lab = 'text-xs font-medium text-neutral-600 block mb-1.5';

  return (
    <section className="bg-white text-neutral-900 py-10 md:py-14 border-t border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8C7355] mb-1.5">
            Propietarios
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-neutral-900">
            {config?.valuationCtaTitle || '¿Querés rentabilizar tu propiedad en temporada?'}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-neutral-600 leading-relaxed">
            {config?.valuationCtaText ||
              'Sumá tu casa o departamento a nuestra cartera. Nos ocupamos de la difusión, las reservas, la entrega de llaves y el cuidado del inmueble.'}
          </p>
        </div>

        <form
          onSubmit={submit}
          className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <label>
            <span className={lab}>Tipo de propiedad</span>
            <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} className={field}>
              {['Departamento', 'Casa', 'Chalet'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>
            <span className={lab}>Zona / Barrio</span>
            <input value={f.zone} onChange={(e) => setF({ ...f, zone: e.target.value })} placeholder="Ej. Villa Balnearia, Quequén..." className={field} />
          </label>
          <label>
            <span className={lab}>Capacidad (personas)</span>
            <select value={f.guests} onChange={(e) => setF({ ...f, guests: e.target.value })} className={field}>
              {['2', '3', '4', '5', '6', '7', '8'].map((n) => <option key={n} value={n}>{n} personas</option>)}
            </select>
          </label>
          <label>
            <span className={lab}>Tu nombre *</span>
            <input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Nombre y apellido" className={field} />
          </label>
          <label className="sm:col-span-2">
            <span className={lab}>Teléfono / WhatsApp *</span>
            <input required type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="Ej. 2262 55-1234" className={field} />
          </label>
          <button
            type="submit"
            className="sm:col-span-2 h-11 rounded-lg bg-[#0F1115] hover:bg-neutral-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
            <span>Contactar por WhatsApp</span>
          </button>
        </form>
      </div>
    </section>
  );
};
