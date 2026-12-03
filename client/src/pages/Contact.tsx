import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useSiteConfig } from '../context/SiteConfigContext';
import { inquiriesApi } from '../services/api';
import { EASE, buildWaLink } from '../lib/motion';

export const Contact: React.FC = () => {
  const { config } = useSiteConfig();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const wa = buildWaLink(
    config?.whatsappLinkNumber,
    'Hola Horacio Loria Propiedades, me comunico desde la sección Contacto de la web.'
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await inquiriesApi.create({ ...form, propertyId: null });
      setSent(true);
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      console.error(err);
      alert('No pudimos enviar el mensaje. Escribinos directo por WhatsApp.');
    } finally {
      setSending(false);
    }
  };

  const field = 'w-full bg-white border border-hairline text-sm px-4 py-3.5 focus:outline-none focus:border-obsidian';
  const lab = 'mono-label text-[0.62rem] text-obsidian/50 block mb-2';

  return (
    <div className="bg-paper text-obsidian pt-28">
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-16 sm:py-24 border-b border-hairline">
        <p className="mono-label text-obsidian/50 mb-5">Contacto directo</p>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="display display-xl !font-light max-w-4xl"
        >
          Oficina en Necochea, atención personalizada todo el año.
        </motion.h1>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 py-20 sm:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
        <div className="lg:col-span-5 space-y-8">
          <div>
            <p className="mono-label text-obsidian/45 mb-2">Dirección</p>
            <p className="text-base text-obsidian">{config?.address || 'Calle 4 N° 3943, Necochea, Provincia de Buenos Aires'}</p>
          </div>
          <div>
            <p className="mono-label text-obsidian/45 mb-2">Horarios</p>
            <p className="text-base text-obsidian">{config?.hours || 'De 9:00 a 16:00 hs'}</p>
          </div>
          <div>
            <p className="mono-label text-obsidian/45 mb-2">WhatsApp & Teléfono</p>
            <p className="font-mono text-base text-obsidian">{config?.whatsappNumber || '2262 61-4161'}</p>
            {config?.phone && <p className="font-mono text-sm text-obsidian/65 mt-1">{config.phone}</p>}
          </div>
          {config?.email && (
            <div>
              <p className="mono-label text-obsidian/45 mb-2">Email</p>
              <p className="text-sm text-obsidian break-all">{config.email}</p>
            </div>
          )}
          <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-block bg-obsidian text-ivory px-7 py-4 mono-label hover:bg-coast transition-colors">
            Abrir WhatsApp · {config?.whatsappNumber || '2262 61-4161'}
          </a>
        </div>

        <div className="lg:col-span-7 bg-white border border-hairline p-6 sm:p-10">
          {sent ? (
            <div className="py-12">
              <p className="mono-label text-coast mb-3">Enviado</p>
              <h3 className="display display-md !font-light">Recibimos tu consulta.</h3>
              <p className="text-sm text-obsidian/65 mt-3">Te responderemos a la brevedad desde nuestra oficina en Necochea.</p>
              <button onClick={() => setSent(false)} className="mt-8 border border-obsidian/25 px-6 py-3 mono-label hover:border-obsidian">
                Enviar otro mensaje
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label>
                <span className={lab}>Nombre y apellido *</span>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} />
              </label>
              <label>
                <span className={lab}>Teléfono / WhatsApp *</span>
                <input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={field} />
              </label>
              <label className="sm:col-span-2">
                <span className={lab}>Email</span>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={field} />
              </label>
              <label className="sm:col-span-2">
                <span className={lab}>Mensaje *</span>
                <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${field} resize-none`} />
              </label>
              <button disabled={sending} className="sm:col-span-2 bg-obsidian text-ivory py-4 mono-label hover:bg-coast transition-colors disabled:opacity-50">
                {sending ? 'Enviando...' : 'Enviar mensaje'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
