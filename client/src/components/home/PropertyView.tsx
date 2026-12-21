import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, MapPin, Check, Users, BedDouble, Bath, Car, Maximize2, Copy } from 'lucide-react';
import { Property } from '../../types';
import { EASE, buildWaLink, parseAmenities } from '../../lib/motion';
import { maxGuests } from '../../lib/stays';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { useStay } from '../../context/StayContext';
import { inquiriesApi } from '../../services/api';
import { WhatsAppIcon } from '../common/WhatsAppIcon';
import { AvailabilityCalendar } from '../common/AvailabilityCalendar';

const RULES = [
  'Ingreso desde las 14:00 hs y salida hasta las 10:00 hs.',
  'Depósito de garantía reembolsable al finalizar la estadía.',
  'No se permiten fiestas ni eventos. Horario de descanso de 23:00 a 8:00 hs.',
  'Ropa blanca y limpieza final según unidad. Consultar condiciones al reservar.',
];

interface Props {
  property: Property;
  mode: 'drawer' | 'page';
  onClose?: () => void;
}

export const PropertyView: React.FC<Props> = ({ property, mode, onClose }) => {
  const { config } = useSiteConfig();
  const stay = useStay();
  const [lb, setLb] = useState<number | null>(null);
  const [checkIn, setCheckIn] = useState(stay.checkIn);
  const [checkOut, setCheckOut] = useState(stay.checkOut);
  const [guests, setGuests] = useState(stay.guests);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);

  const images = property.images?.length
    ? property.images
    : [{ id: 'x', propertyId: property.id, url: '/catalog/HL-106/01.webp', isMain: true, order: 0 }];
  const amenities = parseAmenities(property.amenities);
  const cap = maxGuests(property);
  const isSale = property.operation === 'VENTA';
  const formattedPrice =
    property.consultPrice || !property.price
      ? isSale
        ? 'Consultar valor'
        : 'Consultar tarifa'
      : `${property.currency} ${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(property.price)}`;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lb !== null) {
        if (e.key === 'Escape') setLb(null);
        if (e.key === 'ArrowRight') setLb((i) => ((i ?? 0) + 1) % images.length);
        if (e.key === 'ArrowLeft') setLb((i) => ((i ?? 0) - 1 + images.length) % images.length);
      } else if (e.key === 'Escape' && mode === 'drawer') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lb, images.length, mode, onClose]);

  const dates = checkIn || checkOut ? `Fechas: ${checkIn || 'a definir'} al ${checkOut || 'a definir'}. ` : '';
  const url = typeof window !== 'undefined' ? `${window.location.origin}/propiedades/${property.slug}` : '';
  const shareWa = `https://wa.me/?text=${encodeURIComponent(
    `Mirá esta propiedad en Horacio Loria (${property.refCode}): ${property.title} — ${url}`
  )}`;
  const handleCopy = () => {
    if (!url) return;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const wa = buildWaLink(
    config?.whatsappLinkNumber,
    isSale
      ? `Hola Horacio Loria Propiedades, quiero consultar por la propiedad en venta "${property.title}" (Ref ${property.refCode}, ${formattedPrice}). ${url}`
      : `Hola Horacio Loria Propiedades, quiero consultar disponibilidad para "${property.title}" (Ref ${property.refCode}, ${formattedPrice}${property.price && !property.consultPrice ? ' por noche' : ''}). ${dates}Huéspedes: ${guests}. ${url}`
  );

  const sendLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await inquiriesApi.create({
        propertyId: property.id,
        name: form.name,
        email: '',
        phone: form.phone,
        message: isSale
          ? `Consulta por propiedad en venta ${property.title} (${property.refCode}).`
          : `[Ingreso: ${checkIn || 'a definir'} | Salida: ${checkOut || 'a definir'} | Huéspedes: ${guests}] Consulta por ${property.title} (${property.refCode}).`,
      });
      setSent(true);
    } catch (err) {
      console.error(err);
      alert('No pudimos enviar la consulta. Escribinos por WhatsApp.');
    } finally {
      setSending(false);
    }
  };

  const field = 'w-full h-10 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-900 px-3 focus:outline-none focus:border-neutral-900 focus:bg-white transition-colors';

  return (
    <div className="bg-white text-neutral-900">
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${mode === 'page' ? 'pt-24' : 'pt-5'} pb-14`}>
        {mode === 'drawer' && (
          <div className="flex items-center justify-between pb-4 border-b border-neutral-200 mb-6">
            <span className="font-mono text-xs font-medium bg-neutral-100 text-neutral-700 px-2.5 py-1 rounded-md">
              {property.refCode} · {property.zone}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ficha"
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-sm font-medium text-neutral-700 transition-colors"
            >
              <span>Cerrar</span>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
              <span className="font-mono text-[11px] bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded">
                {property.refCode}
              </span>
              {isSale && (
                <span className="text-[11px] uppercase tracking-wider font-semibold bg-[#8C7355]/15 text-[#8C7355] px-2 py-0.5 rounded">
                  En Venta
                </span>
              )}
              <MapPin className="w-3.5 h-3.5 text-[#8C7355]" />
              <span>{property.zone}, {property.city}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight mt-1.5 text-neutral-900">
              {property.title.split('—')[0].trim()}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-neutral-600">
              {!isSale && (
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-neutral-400" /> {cap} Huéspedes
                </span>
              )}
              {(property.bedrooms || property.rooms) && (
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble className="w-4 h-4 text-neutral-400" /> {property.bedrooms || property.rooms} {property.bedrooms ? 'Dorm.' : 'Amb.'}
                </span>
              )}
              {property.bathrooms ? (
                <span className="inline-flex items-center gap-1.5">
                  <Bath className="w-4 h-4 text-neutral-400" /> {property.bathrooms} {property.bathrooms === 1 ? 'Baño' : 'Baños'}
                </span>
              ) : null}
              {property.garages ? (
                <span className="inline-flex items-center gap-1.5">
                  <Car className="w-4 h-4 text-neutral-400" /> Cochera
                </span>
              ) : null}
              {property.totalSurface ? (
                <span className="inline-flex items-center gap-1.5">
                  <Maximize2 className="w-4 h-4 text-neutral-400" /> {property.totalSurface} m²
                </span>
              ) : null}
            </div>

            {/* Compartir propiedad */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-xs font-medium text-neutral-700 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? '¡Link copiado!' : 'Copiar link'}</span>
              </button>
              <a
                href={shareWa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-neutral-200 bg-neutral-50 hover:border-[#25D366] hover:bg-[#25D366]/10 text-xs font-medium text-neutral-700 transition-colors"
              >
                <WhatsAppIcon className="w-3.5 h-3.5 text-[#16A34A]" />
                <span>Compartir por WhatsApp</span>
              </a>
            </div>

            {/* Galería adaptativa compacta */}
            <div
              className={`mt-6 grid gap-2.5 ${
                images.length === 1
                  ? 'grid-cols-1 aspect-[16/9]'
                  : images.length === 2
                  ? 'grid-cols-1 sm:grid-cols-2'
                  : 'grid-cols-2 sm:grid-cols-4 sm:grid-rows-2 sm:h-[380px]'
              }`}
            >
              {images.slice(0, 5).map((im, i) => {
                const tileSpan =
                  images.length === 1
                    ? 'w-full h-full'
                    : images.length === 2
                    ? 'aspect-[4/3]'
                    : images.length === 3
                    ? i === 0
                      ? 'col-span-2 row-span-2 aspect-[4/3] sm:aspect-auto'
                      : 'col-span-1 sm:col-span-2 aspect-[16/10] sm:aspect-auto'
                    : images.length === 4
                    ? i === 0
                      ? 'col-span-2 row-span-2 aspect-[4/3] sm:aspect-auto'
                      : i === 3
                      ? 'col-span-2 aspect-[16/9] sm:aspect-auto'
                      : 'aspect-square sm:aspect-auto'
                    : i === 0
                    ? 'col-span-2 row-span-2 aspect-[4/3] sm:aspect-auto'
                    : 'aspect-square sm:aspect-auto';

                return (
                  <button
                    key={im.id || i}
                    type="button"
                    onClick={() => setLb(i)}
                    aria-label={`Abrir foto ${i + 1}`}
                    className={`relative overflow-hidden rounded-xl bg-neutral-100 group ${tileSpan}`}
                  >
                    <img
                      src={im.url}
                      alt={`${property.title} ${i + 1}`}
                      loading={i === 0 ? 'eager' : 'lazy'}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    {i === 4 && images.length > 5 && (
                      <span className="absolute inset-0 bg-black/55 text-white flex items-center justify-center text-sm font-medium">
                        +{images.length - 5} fotos
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {property.videos && property.videos.length > 0 && (
              <div className="mt-8 pt-6 border-t border-neutral-200">
                <h2 className="text-base font-semibold text-neutral-900 mb-3">
                  Recorrido en Video ({property.videos.length})
                </h2>
                <div className={`grid gap-4 ${property.videos.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                  {property.videos.map((vid, i) => (
                    <div key={vid.id || i} className="rounded-xl overflow-hidden bg-black border border-neutral-200">
                      <video
                        src={vid.url}
                        controls
                        preload="metadata"
                        playsInline
                        className="w-full aspect-video object-contain bg-black"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8">
              <h2 className="text-base font-semibold text-neutral-900 mb-2">Descripción</h2>
              <p className="text-sm sm:text-base leading-relaxed text-neutral-600">{property.description}</p>
            </div>

            {amenities.length > 0 && (
              <div className="mt-8 pt-6 border-t border-neutral-200">
                <h2 className="text-base font-semibold text-neutral-900 mb-3.5">Comodidades & Equipamiento</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {amenities.map((a) => (
                    <li key={a} className="flex items-center gap-2 text-sm text-neutral-700">
                      <Check className="w-4 h-4 text-[#25D366] shrink-0" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {!isSale && (
              <div className="mt-8 pt-6 border-t border-neutral-200">
                <h2 className="text-base font-semibold text-neutral-900 mb-3">Disponibilidad por fechas</h2>
                <AvailabilityCalendar
                  bookings={property.bookings}
                  propertyStatus={property.status}
                  selectedStart={checkIn}
                  selectedEnd={checkOut}
                  onSelectRange={(start, end) => {
                    setCheckIn(start);
                    setCheckOut(end);
                  }}
                />
              </div>
            )}

            {!isSale && (
              <div className="mt-8 pt-6 border-t border-neutral-200">
                <h2 className="text-base font-semibold text-neutral-900 mb-3">Condiciones de estadía</h2>
                <ul className="space-y-2">
                  {RULES.map((r, i) => (
                    <li key={i} className="flex gap-3 text-sm text-neutral-600">
                      <span className="font-mono text-xs text-neutral-400 pt-0.5">0{i + 1}</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-neutral-200">
              <h2 className="text-base font-semibold text-neutral-900 mb-1.5">Ubicación</h2>
              <p className="text-sm text-neutral-500 mb-3">{property.address}, {property.zone}, {property.city}</p>
              <div className="h-56 rounded-xl bg-neutral-100 border border-neutral-200 overflow-hidden">
                <iframe
                  title="Mapa de la propiedad"
                  loading="lazy"
                  className="w-full h-full"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(`${property.address}, ${property.city}, Buenos Aires`)}&z=15&output=embed`}
                />
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24 rounded-xl border border-neutral-200 bg-white p-5 sm:p-6 shadow-md">
              <div className="flex items-baseline justify-between pb-4 border-b border-neutral-100">
                <span className="text-xs text-neutral-500">{isSale ? 'Valor de venta' : 'Tarifa estimada'}</span>
                <div>
                  <span className="font-display text-2xl font-bold text-neutral-900">{formattedPrice}</span>
                  {!isSale && property.price && !property.consultPrice ? (
                    <span className="text-xs text-neutral-500 ml-1">/ noche</span>
                  ) : null}
                </div>
              </div>

              {!isSale && (
                <>
                  <div className="grid grid-cols-2 gap-2.5 mt-4">
                    <label className="block">
                      <span className="text-xs font-medium text-neutral-600 block mb-1">Ingreso</span>
                      <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={field} />
                    </label>
                    <label className="block">
                      <span className="text-xs font-medium text-neutral-600 block mb-1">Salida</span>
                      <input type="date" value={checkOut} min={checkIn} onChange={(e) => setCheckOut(e.target.value)} className={field} />
                    </label>
                  </div>
                  <label className="block mt-2.5">
                    <span className="text-xs font-medium text-neutral-600 block mb-1">Huéspedes (máx. {cap})</span>
                    <select value={guests} onChange={(e) => setGuests(e.target.value)} className={field}>
                      {Array.from({ length: Math.min(cap, 8) }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={String(n)}>{n} {n === 1 ? 'persona' : 'personas'}</option>
                      ))}
                    </select>
                  </label>
                </>
              )}

              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 h-11 rounded-lg w-full bg-[#0F1115] hover:bg-neutral-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                <span>Consultar por WhatsApp</span>
              </a>

              <div className="mt-5 pt-4 border-t border-neutral-100">
                {sent ? (
                  <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-center">
                    Consulta recibida. Te contactamos a la brevedad.
                  </p>
                ) : (
                  <form onSubmit={sendLead} className="space-y-2.5">
                    <p className="text-xs font-medium text-neutral-500">O dejanos tus datos de contacto</p>
                    <input required placeholder="Nombre y apellido" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} />
                    <input required type="tel" placeholder="Teléfono / WhatsApp" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={field} />
                    <button
                      type="submit"
                      disabled={sending}
                      className="w-full h-10 rounded-lg bg-[#0F1115] hover:bg-neutral-800 text-white text-sm font-medium transition-colors disabled:opacity-50"
                    >
                      {sending ? 'Enviando...' : 'Enviar consulta'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      <AnimatePresence>
        {lb !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="fixed inset-0 z-[120] bg-black/95 flex items-center justify-center"
            onClick={() => setLb(null)}
          >
            <button type="button" aria-label="Cerrar galería" className="absolute top-4 right-4 text-white p-2 rounded-lg hover:bg-white/10" onClick={() => setLb(null)}>
              <X className="w-6 h-6" />
            </button>
            <button
              type="button"
              aria-label="Anterior"
              className="absolute left-3 sm:left-6 text-white p-2.5 rounded-full bg-white/10 hover:bg-white/20"
              onClick={(e) => { e.stopPropagation(); setLb((lb - 1 + images.length) % images.length); }}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <img
              src={images[lb].url}
              alt={`${property.title} ${lb + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[84vh] max-w-[92vw] object-contain rounded-lg"
            />
            <button
              type="button"
              aria-label="Siguiente"
              className="absolute right-3 sm:right-6 text-white p-2.5 rounded-full bg-white/10 hover:bg-white/20"
              onClick={(e) => { e.stopPropagation(); setLb((lb + 1) % images.length); }}
            >
              <ChevronRight className="w-6 h-6" />
            </button>
            <p className="absolute bottom-4 text-xs font-medium text-white/75">{lb + 1} / {images.length}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const PropertyDrawer: React.FC<{ property: Property | null; onClose: () => void }> = ({ property, onClose }) => (
  <AnimatePresence>
    {property && (
      <>
        <motion.div
          key="scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-xs"
          onClick={onClose}
        />
        <motion.div
          key="panel"
          data-lenis-prevent
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ duration: 0.5, ease: EASE }}
          className="fixed inset-x-0 bottom-0 top-0 sm:top-6 z-[95] bg-white sm:rounded-t-2xl overflow-y-auto overscroll-contain shadow-2xl"
        >
          <PropertyView property={property} mode="drawer" onClose={onClose} />
        </motion.div>
      </>
    )}
  </AnimatePresence>
);
