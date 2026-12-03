import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { Property } from '../../types';
import { EASE, buildWaLink, formatRate, parseAmenities } from '../../lib/motion';
import { maxGuests } from '../../lib/stays';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { useStay } from '../../context/StayContext';
import { inquiriesApi } from '../../services/api';

const RULES = [
  'Ingreso desde las 14:00 hs y salida hasta las 10:00 hs.',
  'Se solicita un depósito de garantía reembolsable al ingresar.',
  'No se permiten fiestas ni eventos. Horario de silencio de 23:00 a 8:00 hs.',
  'Ropa blanca y limpieza final según la propiedad. Consultar al reservar.',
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

  const images = property.images?.length
    ? property.images
    : [{ id: 'x', propertyId: property.id, url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80', isMain: true, order: 0 }];
  const amenities = parseAmenities(property.amenities);
  const cap = maxGuests(property);
  const rate = formatRate(property.price, property.currency, property.consultPrice);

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
  const wa = buildWaLink(
    config?.whatsappLinkNumber,
    `Hola Horacio Loria Propiedades, quiero consultar disponibilidad para "${property.title}" (Ref ${property.refCode}, ${rate}${property.price && !property.consultPrice ? ' por noche' : ''}). ${dates}Huéspedes: ${guests}. ${url}`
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
        message: `[Ingreso: ${checkIn || 'a definir'} | Salida: ${checkOut || 'a definir'} | Huéspedes: ${guests}] Consulta por ${property.title} (${property.refCode}).`,
      });
      setSent(true);
    } catch (err) {
      console.error(err);
      alert('No pudimos enviar la consulta. Escribinos por WhatsApp.');
    } finally {
      setSending(false);
    }
  };

  const field = 'w-full bg-paper border border-hairline text-sm text-obsidian px-3 py-3 focus:outline-none focus:border-obsidian';

  return (
    <div className="bg-white text-obsidian">
      <div className={`max-w-[1440px] mx-auto px-5 sm:px-8 ${mode === 'page' ? 'pt-28' : 'pt-6'} pb-24`}>
        {mode === 'drawer' && (
          <div className="flex items-center justify-between pb-5 border-b border-hairline mb-8">
            <p className="mono-label text-obsidian/50">{property.refCode} · {property.zone}</p>
            <button onClick={onClose} aria-label="Cerrar ficha" className="flex items-center gap-2 mono-label hover:text-coast transition-colors">
              Cerrar <X className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-14 gap-y-10">
          <div className="lg:col-span-8">
            <p className="mono-label text-obsidian/50 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} /> {property.zone} · {property.city}
            </p>
            <h1 className="display display-lg !font-normal mt-4 text-obsidian">{property.title.split('—')[0].trim()}</h1>
            <p className="mt-5 text-sm text-obsidian/60">
              {cap} Huéspedes · {property.bedrooms || property.rooms} {property.bedrooms ? 'Dormitorios' : 'Ambientes'} · {property.bathrooms} {property.bathrooms === 1 ? 'Baño' : 'Baños'}
              {property.garages ? ' · Cochera' : ''} · {property.totalSurface} m²
            </p>

            <div
              className={`mt-10 grid gap-2 ${
                images.length === 1
                  ? 'grid-cols-1 aspect-[16/10]'
                  : images.length === 2
                  ? 'grid-cols-1 sm:grid-cols-2'
                  : images.length === 3
                  ? 'grid-cols-2 sm:grid-cols-4 sm:grid-rows-2 sm:h-[480px]'
                  : 'grid-cols-2 sm:grid-cols-4 sm:grid-rows-2 sm:h-[500px]'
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
                    onClick={() => setLb(i)}
                    aria-label={`Abrir foto ${i + 1}`}
                    className={`relative overflow-hidden bg-paper group ${tileSpan}`}
                  >
                    <img src={im.url} alt={`${property.title} ${i + 1}`} loading={i === 0 ? 'eager' : 'lazy'} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    {i === 4 && images.length > 5 && (
                      <span className="absolute inset-0 bg-obsidian/55 text-ivory flex items-center justify-center mono-label">+{images.length - 5} fotos</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-14 max-w-2xl">
              <p className="mono-label text-obsidian/50 mb-4">La propiedad</p>
              <p className="text-[15px] leading-relaxed text-obsidian/75">{property.description}</p>
            </div>

            {amenities.length > 0 && (
              <div className="mt-14">
                <p className="mono-label text-obsidian/50 mb-6">Comodidades</p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-10">
                  {amenities.map((a) => (
                    <li key={a} className="py-3.5 border-b border-hairline text-sm">{a}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-14">
              <p className="mono-label text-obsidian/50 mb-6">Reglas de estadía</p>
              <ol className="space-y-4 max-w-2xl">
                {RULES.map((r, i) => (
                  <li key={i} className="flex gap-5 text-sm text-obsidian/75">
                    <span className="font-mono text-xs text-obsidian/40 pt-0.5">0{i + 1}</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-14">
              <p className="mono-label text-obsidian/50 mb-4">Ubicación</p>
              <p className="text-sm text-obsidian/70 mb-4">{property.address}, {property.zone}, {property.city}</p>
              <div className="aspect-[16/8] bg-paper border border-hairline overflow-hidden">
                <iframe
                  title="Mapa"
                  loading="lazy"
                  className="w-full h-full grayscale"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(`${property.address}, ${property.city}, Buenos Aires`)}&z=15&output=embed`}
                />
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24 border border-hairline bg-white p-6 sm:p-7">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-2xl">{rate}</span>
                {property.price && !property.consultPrice ? <span className="mono-label text-obsidian/45 text-[0.65rem]">/ noche</span> : null}
              </div>

              <div className="grid grid-cols-2 gap-2 mt-6">
                <label className="block">
                  <span className="mono-label text-[0.6rem] text-obsidian/50 block mb-1.5">Ingreso</span>
                  <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={field} />
                </label>
                <label className="block">
                  <span className="mono-label text-[0.6rem] text-obsidian/50 block mb-1.5">Salida</span>
                  <input type="date" value={checkOut} min={checkIn} onChange={(e) => setCheckOut(e.target.value)} className={field} />
                </label>
              </div>
              <label className="block mt-2">
                <span className="mono-label text-[0.6rem] text-obsidian/50 block mb-1.5">Huéspedes (máx. {cap})</span>
                <select value={guests} onChange={(e) => setGuests(e.target.value)} className={field}>
                  {Array.from({ length: Math.min(cap, 8) }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={String(n)}>{n} {n === 1 ? 'persona' : 'personas'}</option>
                  ))}
                </select>
              </label>

              <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-5 block w-full text-center bg-obsidian text-ivory py-4 mono-label hover:bg-coast transition-colors duration-300">
                Consultar por WhatsApp
              </a>

              <div className="mt-6 pt-6 border-t border-hairline">
                {sent ? (
                  <p className="text-sm text-obsidian/70">Consulta recibida. Te contactamos a la brevedad.</p>
                ) : (
                  <form onSubmit={sendLead} className="space-y-2">
                    <p className="mono-label text-[0.65rem] text-obsidian/50 mb-3">O dejanos tus datos</p>
                    <input required placeholder="Nombre y apellido" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} />
                    <input required type="tel" placeholder="Teléfono / WhatsApp" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={field} />
                    <button disabled={sending} className="w-full border border-obsidian/25 py-3.5 mono-label hover:border-obsidian transition-colors disabled:opacity-50">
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
            transition={{ duration: 0.35, ease: EASE }}
            className="fixed inset-0 z-[120] bg-obsidian/97 flex items-center justify-center"
            onClick={() => setLb(null)}
          >
            <button aria-label="Cerrar galería" className="absolute top-5 right-5 text-ivory p-2" onClick={() => setLb(null)}>
              <X className="w-7 h-7" strokeWidth={1.5} />
            </button>
            <button
              aria-label="Anterior"
              className="absolute left-3 sm:left-8 text-ivory p-3"
              onClick={(e) => { e.stopPropagation(); setLb((lb - 1 + images.length) % images.length); }}
            >
              <ChevronLeft className="w-8 h-8" strokeWidth={1.5} />
            </button>
            <img
              src={images[lb].url}
              alt={`${property.title} ${lb + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[84vh] max-w-[92vw] object-contain"
            />
            <button
              aria-label="Siguiente"
              className="absolute right-3 sm:right-8 text-ivory p-3"
              onClick={(e) => { e.stopPropagation(); setLb((lb + 1) % images.length); }}
            >
              <ChevronRight className="w-8 h-8" strokeWidth={1.5} />
            </button>
            <p className="absolute bottom-5 mono-label text-ivory/60">{lb + 1} / {images.length}</p>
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
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[90] bg-obsidian/70"
          onClick={onClose}
        />
        <motion.div
          key="panel"
          data-lenis-prevent
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ duration: 0.8, ease: EASE }}
          className="fixed inset-0 z-[95] bg-white overflow-y-auto overscroll-contain"
        >
          <PropertyView property={property} mode="drawer" onClose={onClose} />
        </motion.div>
      </>
    )}
  </AnimatePresence>
);
