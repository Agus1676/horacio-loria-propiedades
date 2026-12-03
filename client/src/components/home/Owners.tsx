import React, { useState } from 'react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { buildWaLink } from '../../lib/motion';
import { valuationsApi } from '../../services/api';

export const Owners: React.FC = () => {
  const { config } = useSiteConfig();
  const [f, setF] = useState({ type: 'Departamento', zone: '', guests: '4', name: '', phone: '' });

  const message = `Hola Horacio Loria Propiedades, soy propietario y quiero rentabilizar mi ${f.type.toLowerCase()} en temporada${f.zone ? ` (zona ${f.zone})` : ''}, con capacidad para ${f.guests} personas. Mi nombre es ${f.name || '—'}${f.phone ? `, teléfono ${f.phone}` : ''}.`;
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

  const field = 'w-full bg-white border border-hairline text-sm px-4 py-3.5 focus:outline-none focus:border-obsidian';
  const lab = 'mono-label text-[0.62rem] text-obsidian/50 block mb-2';

  return (
    <section className="bg-paper text-obsidian">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 sm:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
        <div className="lg:col-span-5">
          <p className="mono-label text-obsidian/50 mb-4">Propietarios</p>
          <h2 className="display display-lg !font-light">¿Querés rentabilizar tu propiedad en temporada?</h2>
          <p className="mt-8 max-w-md text-obsidian/65 leading-relaxed">
            Nos ocupamos de la difusión, las consultas, la reserva segura, la entrega de llaves y el seguimiento durante la estadía.
          </p>
        </div>

        <form onSubmit={submit} className="lg:col-span-7 bg-white border border-hairline p-6 sm:p-10 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <label>
            <span className={lab}>Tipo de propiedad</span>
            <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} className={field}>
              {['Departamento', 'Casa', 'Chalet'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>
            <span className={lab}>Zona</span>
            <input value={f.zone} onChange={(e) => setF({ ...f, zone: e.target.value })} placeholder="Villa Balnearia, Quequén…" className={field} />
          </label>
          <label>
            <span className={lab}>Capacidad (personas)</span>
            <select value={f.guests} onChange={(e) => setF({ ...f, guests: e.target.value })} className={field}>
              {['2', '3', '4', '5', '6', '7', '8'].map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          <label>
            <span className={lab}>Nombre</span>
            <input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={field} />
          </label>
          <label className="sm:col-span-2">
            <span className={lab}>Teléfono / WhatsApp</span>
            <input required type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} className={field} />
          </label>
          <button className="sm:col-span-2 bg-obsidian text-ivory py-4 mono-label hover:bg-coast transition-colors duration-300">
            Enviar por WhatsApp
          </button>
        </form>
      </div>
    </section>
  );
};
