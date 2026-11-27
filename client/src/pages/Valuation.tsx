import React, { useState } from 'react';
import { valuationsApi } from '../services/api';
import { useSiteConfig } from '../context/SiteConfigContext';
import { ShieldCheck, MessageCircle, CheckCircle2, Calculator, Home, ArrowRight } from 'lucide-react';

export const Valuation: React.FC = () => {
  const { config } = useSiteConfig();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [propertyType, setPropertyType] = useState('DEPARTAMENTO');
  const [address, setAddress] = useState('');
  const [zone, setZone] = useState('');
  const [desiredOperation, setDesiredOperation] = useState('Venta');
  const [approxSurface, setApproxSurface] = useState('');
  const [rooms, setRooms] = useState('');
  const [comments, setComments] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await valuationsApi.create({
        name,
        email,
        phone,
        propertyType,
        address,
        zone,
        desiredOperation,
        approxSurface: approxSurface ? parseFloat(approxSurface) : undefined,
        rooms: rooms ? parseInt(rooms, 10) : undefined,
        comments,
      });
      setSuccess(true);
    } catch (err) {
      console.error('Error al enviar tasación:', err);
      alert('Ocurrió un error al enviar su solicitud. Puede contactarnos directamente por WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const waText = `Hola Horacio Loria Propiedades, quiero solicitar la tasación de una propiedad en Necochea/Quequén (${desiredOperation} de ${propertyType} en ${address || 'Necochea'}).`;
  const waLink = `https://wa.me/${config?.whatsappLinkNumber || '5492262614161'}?text=${encodeURIComponent(waText)}`;

  return (
    <div className="pt-24 pb-28 bg-alabaster min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Encabezado Editorial */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-[0.24em] text-bronze font-semibold">
            Servicio Profesional
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-charcoal mt-2 leading-tight">
            Tasaciones de Propiedades en Necochea & Quequén
          </h1>
          <p className="mt-4 text-xs sm:text-base text-stone-secondary font-light leading-relaxed">
            Determinamos el valor real de mercado de su inmueble combinando análisis comparativo de mercado, rigor técnico y profundo conocimiento zonal.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Formulario de Tasación */}
          <div className="lg:col-span-8 bg-surface p-6 sm:p-10 border border-stone-border shadow-subtle">
            {success ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-12 h-12 text-bronze mx-auto mb-4" strokeWidth={1.5} />
                <h3 className="font-serif text-2xl font-bold text-charcoal mb-2">
                  Solicitud de Tasación Recibida
                </h3>
                <p className="text-xs sm:text-sm text-stone-secondary max-w-md mx-auto mb-6 leading-relaxed">
                  Muchas gracias por confiar en Horacio Loria Propiedades. Nuestro equipo técnico analizará los datos de su inmueble y se comunicará con usted para coordinar una inspección ocular o brindarle una primera estimación fundada.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-3">
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-charcoal hover:bg-bronze text-white px-6 py-3 text-xs uppercase tracking-[0.16em] font-medium transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
                    <span>Confirmar por WhatsApp</span>
                  </a>
                  <button
                    onClick={() => {
                      setSuccess(false);
                      setAddress('');
                      setComments('');
                    }}
                    className="border border-stone-border text-stone-secondary hover:text-charcoal px-6 py-3 text-xs uppercase tracking-[0.16em] font-medium transition-colors"
                  >
                    Enviar otra solicitud
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div>
                  <span className="text-xs uppercase tracking-[0.18em] font-semibold text-charcoal block pb-2 border-b border-stone-border mb-4">
                    1. Datos del Inmueble
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                        Tipo de Propiedad *
                      </label>
                      <select
                        value={propertyType}
                        onChange={(e) => setPropertyType(e.target.value)}
                        className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
                      >
                        <option value="DEPARTAMENTO">Departamento</option>
                        <option value="CASA">Casa / Residencia</option>
                        <option value="CHALET">Chalet</option>
                        <option value="LOTE">Lote / Terreno</option>
                        <option value="LOCAL">Local Comercial</option>
                        <option value="OFICINA">Oficina</option>
                        <option value="CAMPO">Campo / Fracción</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                        Operación Deseada *
                      </label>
                      <select
                        value={desiredOperation}
                        onChange={(e) => setDesiredOperation(e.target.value)}
                        className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
                      >
                        <option value="Venta">Deseo Vender</option>
                        <option value="Alquiler">Deseo Alquilar</option>
                        <option value="Tasación informativa">Tasación Informativa / Sucesión</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                        Dirección del Inmueble *
                      </label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Ej. Calle 4 N° 3940 e/ 79 y 81"
                        className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                        Zona / Barrio (Necochea o Quequén)
                      </label>
                      <input
                        type="text"
                        value={zone}
                        onChange={(e) => setZone(e.target.value)}
                        placeholder="Ej. Villa Balnearia, Centro, Bahía de los Vientos..."
                        className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                        Superficie Aprox. (m²)
                      </label>
                      <input
                        type="number"
                        value={approxSurface}
                        onChange={(e) => setApproxSurface(e.target.value)}
                        placeholder="Ej. 120"
                        className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                        Ambientes / Dormitorios
                      </label>
                      <input
                        type="number"
                        value={rooms}
                        onChange={(e) => setRooms(e.target.value)}
                        placeholder="Ej. 3"
                        className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <span className="text-xs uppercase tracking-[0.18em] font-semibold text-charcoal block pb-2 border-b border-stone-border mb-4">
                    2. Datos de Contacto del Propietario
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                        Nombre Completo *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ej. Mariana Rossi"
                        className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                        Teléfono / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Ej. 2262 61-0000"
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
                        placeholder="mariana@gmail.com"
                        className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-[11px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1.5">
                      Comentarios Adicionales (estado, comodidades, cochera, vista)
                    </label>
                    <textarea
                      rows={3}
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                      placeholder="Describa brevemente características especiales o estado general del inmueble..."
                      className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze resize-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-charcoal hover:bg-bronze text-white py-4 text-xs uppercase tracking-[0.18em] font-medium transition-colors disabled:opacity-50 mt-2"
                >
                  {submitting ? 'Enviando Solicitud...' : 'Solicitar Tasación Profesional'}
                </button>
              </form>
            )}
          </div>

          {/* Columna Lateral Informativa */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-surface p-6 sm:p-7 border border-stone-border shadow-subtle">
              <span className="text-xs uppercase tracking-[0.2em] font-semibold text-bronze block mb-2">
                ¿Por qué tasar con Horacio Loria?
              </span>
              <ul className="flex flex-col gap-4 text-xs text-stone-secondary mt-4">
                <li className="flex items-start gap-3">
                  <Calculator className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <strong className="text-charcoal block">Análisis Real de Mercado</strong>
                    Valores fundamentados en operaciones reales y demanda efectiva, no en expectativas infladas.
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <strong className="text-charcoal block">Confidencialidad Absoluta</strong>
                    Tratamiento reservado de la información de su propiedad y su patrimonio.
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Home className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <strong className="text-charcoal block">Plan de Comercialización</strong>
                    Fotografía editorial, difusión segmentada y red de compradores calificados.
                  </div>
                </li>
              </ul>
            </div>

            <div className="bg-charcoal text-white p-6 sm:p-7">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#8C7355] block mb-2 font-semibold">
                ¿Prefiere atención inmediata?
              </span>
              <p className="text-xs text-stone-light font-light leading-relaxed mb-4">
                Comuníquese directamente con nuestro martillero por WhatsApp para coordinar una reunión o visita hoy mismo.
              </p>
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#8C7355] hover:bg-[#725C43] text-white py-2.5 px-4 text-xs uppercase tracking-[0.14em] font-medium transition-colors w-full justify-center"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
                <span>WhatsApp: {config?.whatsappNumber || '2262 61-4161'}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
