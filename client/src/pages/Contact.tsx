import React, { useState } from 'react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { inquiriesApi } from '../services/api';
import { MapPin, Clock, Phone, Mail, MessageCircle, CheckCircle2, ShieldCheck } from 'lucide-react';

export const Contact: React.FC = () => {
  const { config } = useSiteConfig();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await inquiriesApi.create({
        name,
        email,
        phone,
        message,
        propertyId: null,
      });
      setSuccess(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      console.error('Error al enviar contacto:', err);
      alert('Ocurrió un error al enviar el mensaje. Puede escribirnos directo a WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const waLink = `https://wa.me/${config?.whatsappLinkNumber || '5492262614161'}?text=${encodeURIComponent(
    'Hola Horacio Loria Propiedades, me comunico desde la página de contacto de la web.'
  )}`;

  return (
    <div className="pt-24 pb-28 bg-alabaster min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <div className="border-b border-stone-border pb-10 mb-12 text-center max-w-3xl mx-auto">
          <span className="text-xs uppercase tracking-[0.24em] text-bronze font-semibold">
            Canales de Atención
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-charcoal mt-2 leading-tight">
            Contacto & Ubicación
          </h1>
          <p className="mt-3 text-xs sm:text-base text-stone-secondary font-light leading-relaxed">
            Consultanos por disponibilidad de fechas, tarifas por noche o quincena, o cómo sumar tu propiedad a nuestra cartera de alquileres temporales.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Columna Izquierda: Información de Oficina */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-surface p-6 sm:p-8 border border-stone-border shadow-subtle flex flex-col gap-6">
              <span className="text-xs uppercase tracking-[0.2em] font-semibold text-bronze">
                Oficina Central Necochea
              </span>

              <div className="flex flex-col gap-5 text-xs text-stone-secondary">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <strong className="text-charcoal block font-medium">Dirección</strong>
                    <span>{config?.address || 'Calle 4 N° 3943, Necochea, Provincia de Buenos Aires'}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <strong className="text-charcoal block font-medium">Horarios de Atención</strong>
                    <span>{config?.hours || 'De 9:00 a 16:00 hs'}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <strong className="text-charcoal block font-medium">Teléfono de Oficina</strong>
                    <span>{config?.phone || '(02262) 42-5588'}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <strong className="text-charcoal block font-medium">Email</strong>
                    <span>{config?.email || 'contacto@horacioloriapropiedades.com.ar'}</span>
                  </div>
                </div>
              </div>

              {/* Botón WhatsApp Directo */}
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#1B3B2B] hover:bg-[#142C20] text-white py-3 px-4 text-xs uppercase tracking-[0.16em] font-medium transition-colors flex items-center justify-center gap-2 text-center mt-2 shadow-subtle"
              >
                <MessageCircle className="w-4 h-4 text-[#8C7355]" strokeWidth={1.5} />
                <span>WhatsApp: {config?.whatsappNumber || '2262 61-4161'}</span>
              </a>

              {config?.matricula && (
                <div className="pt-4 border-t border-stone-border flex items-center gap-2 text-[11px] text-stone-secondary">
                  <ShieldCheck className="w-4 h-4 text-bronze shrink-0" strokeWidth={1.5} />
                  <span>Matrícula: {config.matricula}</span>
                </div>
              )}
            </div>

            {/* Mapa Embebido de la Oficina */}
            <div className="aspect-[4/3] bg-stone-tag border border-stone-border shadow-subtle overflow-hidden">
              <iframe
                title="Ubicación Oficina Horacio Loria Propiedades"
                width="100%"
                height="100%"
                frameBorder="0"
                scrolling="no"
                marginHeight={0}
                marginWidth={0}
                src="https://maps.google.com/maps?q=Calle+4+3943+Necochea+Buenos+Aires&t=&z=16&ie=UTF8&iwloc=&output=embed"
              />
            </div>
          </div>

          {/* Columna Derecha: Formulario de Contacto General */}
          <div className="lg:col-span-7 bg-surface p-6 sm:p-10 border border-stone-border shadow-subtle">
            <span className="text-xs uppercase tracking-[0.2em] font-semibold text-bronze block mb-2">
              Mensaje Directo
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal mb-6">
              Envíenos su consulta
            </h2>

            {success ? (
              <div className="text-center py-10 bg-alabaster border border-bronze/40 p-6">
                <CheckCircle2 className="w-10 h-10 text-bronze mx-auto mb-3" strokeWidth={1.5} />
                <h3 className="font-serif text-xl font-bold text-charcoal">Mensaje Enviado con Éxito</h3>
                <p className="text-xs text-stone-secondary max-w-md mx-auto mt-2 leading-relaxed">
                  Gracias por escribirnos. Su consulta ha sido registrada en nuestro panel y nos comunicaremos con usted a la brevedad.
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="mt-6 border border-stone-border hover:border-charcoal px-6 py-2 text-xs uppercase tracking-wider font-medium text-charcoal"
                >
                  Enviar otro mensaje
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                    Nombre y Apellido *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Carlos Mendoza"
                    className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ej. 2262 55-0000"
                      className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="carlos@ejemplo.com"
                      className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                    Mensaje o Consulta *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Indíquenos en qué podemos ayudarle..."
                    className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-charcoal hover:bg-bronze text-white py-3.5 text-xs uppercase tracking-[0.18em] font-medium transition-colors disabled:opacity-50 mt-2"
                >
                  {submitting ? 'Enviando...' : 'Enviar Mensaje'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
