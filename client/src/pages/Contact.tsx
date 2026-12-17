import React, { useState } from 'react';
import { MapPin, Clock, Phone, Mail, ShieldCheck } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { inquiriesApi } from '../services/api';
import { buildWaLink } from '../lib/motion';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';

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

  const field = 'w-full h-10 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-900 px-3.5 focus:outline-none focus:border-neutral-900 focus:bg-white transition-colors';
  const lab = 'text-xs font-medium text-neutral-600 block mb-1.5';

  return (
    <div className="bg-[#F8F8F6] text-neutral-900 pt-20">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8C7355] mb-1.5">
            Contacto
          </p>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-neutral-900">
            Atención directa en Necochea
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 mt-1.5 max-w-xl">
            Escribinos por disponibilidad de fechas, tarifas por noche o para publicar tu propiedad.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-6 shadow-sm h-full flex flex-col justify-between gap-5">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="aspect-[4/3] rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100">
                <img
                  src="/images/oficina-frente.jpg"
                  alt="Frente oficina Horacio Loria Inmobiliaria"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[4/3] rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100">
                <img
                  src="/images/oficina-interior.webp"
                  alt="Oficina Horacio Loria Negocios Inmobiliarios"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-4 text-sm text-neutral-700">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#8C7355] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-neutral-900">Oficina</p>
                  <p className="text-neutral-600">{config?.address || 'Calle 4 N° 3943, Necochea, Provincia de Buenos Aires'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#8C7355] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-neutral-900">Horarios</p>
                  <p className="text-neutral-600">{config?.hours || 'De 9:00 a 16:00 hs'}</p>
                </div>
              </div>
              {config?.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#8C7355] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-neutral-900">Teléfono fijo</p>
                    <p className="text-neutral-600">{config.phone}</p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#8C7355] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-neutral-900">Email</p>
                  <a
                    href={`mailto:${config?.email || 'naloria400@gmail.com'}`}
                    className="text-neutral-600 hover:text-neutral-900 underline underline-offset-2 break-all"
                  >
                    {config?.email || 'naloria400@gmail.com'}
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-neutral-500 pt-1">
                <ShieldCheck className="w-4 h-4 text-[#8C7355] shrink-0" />
                <span>{config?.matricula || 'Matrícula N° 371'}</span>
              </div>
            </div>

            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 rounded-lg border border-neutral-300 bg-white hover:border-neutral-900 text-neutral-900 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#16A34A]" />
              <span>Escribir por WhatsApp · {config?.whatsappNumber || '2262 61-4161'}</span>
            </a>
          </div>

          <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl p-6 shadow-sm h-full flex flex-col">
            {sent ? (
              <div className="py-8 text-center my-auto">
                <h3 className="font-display text-xl font-semibold text-neutral-900">Mensaje enviado</h3>
                <p className="text-sm text-neutral-600 mt-1.5">Te responderemos a la brevedad desde nuestra oficina.</p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-5 h-10 px-5 rounded-lg bg-[#0F1115] text-white text-sm font-medium hover:bg-neutral-800"
                >
                  Enviar otro mensaje
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="flex-1 flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label>
                    <span className={lab}>Nombre y apellido *</span>
                    <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} />
                  </label>
                  <label>
                    <span className={lab}>Teléfono / WhatsApp *</span>
                    <input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={field} />
                  </label>
                </div>
                <label>
                  <span className={lab}>Email</span>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={field} />
                </label>
                <label className="flex-1 flex flex-col">
                  <span className={lab}>Mensaje *</span>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full flex-1 min-h-[140px] bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-900 p-3.5 focus:outline-none focus:border-neutral-900 focus:bg-white transition-colors resize-none"
                  />
                </label>
                <button
                  type="submit"
                  disabled={sending}
                  className="h-11 rounded-lg bg-[#0F1115] hover:bg-neutral-800 text-white text-sm font-semibold transition-colors disabled:opacity-50"
                >
                  {sending ? 'Enviando...' : 'Enviar mensaje'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
