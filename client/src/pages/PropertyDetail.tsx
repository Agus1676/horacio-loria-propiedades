import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { propertiesApi, inquiriesApi } from '../services/api';
import { useSiteConfig } from '../context/SiteConfigContext';
import { Property } from '../types';
import {
  MapPin,
  Maximize2,
  Bed,
  Bath,
  Car,
  Calendar,
  Layers,
  Compass,
  MessageCircle,
  Share2,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  Building,
  DollarSign
} from 'lucide-react';

export const PropertyDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { config } = useSiteConfig();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Estados de la Galería / Lightbox
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);

  // Estados del Formulario de Consulta Rápida y Fechas (Alquiler Temporal)
  const [checkIn, setCheckIn] = useState<string>('');
  const [checkOut, setCheckOut] = useState<string>('');
  const [guests, setGuests] = useState<string>('2');
  const [inquiryName, setInquiryName] = useState<string>('');
  const [inquiryEmail, setInquiryEmail] = useState<string>('');
  const [inquiryPhone, setInquiryPhone] = useState<string>('');
  const [inquiryMessage, setInquiryMessage] = useState<string>('');
  const [submittingInquiry, setSubmittingInquiry] = useState<boolean>(false);
  const [inquirySuccess, setInquirySuccess] = useState<boolean>(false);

  useEffect(() => {
    if (!slug) return;
    const fetchProperty = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await propertiesApi.getBySlugOrId(slug);
        setProperty(data);
        setInquiryMessage(
          `Hola Horacio Loria Propiedades, quiero consultar disponibilidad y tarifa para "${data.title}" (Ref: ${data.refCode}).`
        );
      } catch (err: any) {
        console.error('Error al cargar propiedad:', err);
        setError('No se pudo encontrar la propiedad solicitada.');
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
    window.scrollTo(0, 0);
  }, [slug]);

  // Manejo de teclado para el Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!lightboxOpen || !property?.images?.length) return;
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setActiveImageIndex((prev) => (prev + 1) % property.images.length);
      }
      if (e.key === 'ArrowLeft') {
        setActiveImageIndex((prev) => (prev - 1 + property.images.length) % property.images.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, property?.images]);

  if (loading) {
    return (
      <div className="pt-32 pb-24 min-h-screen bg-alabaster flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-bronze border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs uppercase tracking-[0.2em] text-stone-secondary">Cargando propiedad...</span>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="pt-32 pb-24 min-h-screen bg-alabaster flex items-center justify-center">
        <div className="bg-surface p-8 border border-stone-border text-center max-w-md mx-auto shadow-subtle">
          <h2 className="font-serif text-2xl font-bold text-charcoal mb-2">Propiedad no disponible</h2>
          <p className="text-xs text-stone-secondary mb-6">{error || 'La propiedad solicitada no existe o fue retirada.'}</p>
          <Link
            to="/propiedades"
            className="inline-block bg-charcoal hover:bg-bronze text-white px-6 py-2.5 text-xs uppercase tracking-[0.16em] font-medium transition-colors"
          >
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const images = property.images && property.images.length > 0
    ? property.images
    : [{ id: '1', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', isMain: true, order: 0, propertyId: property.id }];

  const isTemporal = property.operation === 'TEMPORARIO';

  const formatPrice = () => {
    if (property.consultPrice || !property.price) return 'Consultar Tarifa';
    return `${property.currency} ${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(property.price)}`;
  };

  const amenitiesList: string[] = (() => {
    try {
      return JSON.parse(property.amenities || '[]');
    } catch {
      return [];
    }
  })();

  // Mensaje y Link de WhatsApp Dinámico para Alquiler Temporal
  const propertyUrl = typeof window !== 'undefined' ? window.location.href : `https://horacioloriapropiedades.com.ar/propiedades/${property.slug}`;
  const datesPart = checkIn || checkOut
    ? ` | Fechas: ${checkIn || 'A definir'} al ${checkOut || 'A definir'} | Huéspedes: ${guests}`
    : ` | Huéspedes: ${guests}`;
  const ratePart = isTemporal && !property.consultPrice && property.price ? `${formatPrice()} / noche` : formatPrice();
  const dynamicWaText = `Hola Horacio Loria Propiedades, consulto disponibilidad para "${property.title}" (Ref: ${property.refCode}, ${ratePart})${datesPart}. Link: ${propertyUrl}`;
  const waLink = `https://wa.me/${config?.whatsappLinkNumber || '5492262614161'}?text=${encodeURIComponent(dynamicWaText)}`;

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingInquiry(true);
    try {
      const fullMessage = checkIn || checkOut
        ? `[Ingreso: ${checkIn || 'A definir'} | Salida: ${checkOut || 'A definir'} | Huéspedes: ${guests}]\n${inquiryMessage}`
        : `[Huéspedes: ${guests}]\n${inquiryMessage}`;
      await inquiriesApi.create({
        propertyId: property.id,
        name: inquiryName,
        email: inquiryEmail,
        phone: inquiryPhone,
        message: fullMessage,
      });
      setInquirySuccess(true);
      setInquiryName('');
      setInquiryEmail('');
      setInquiryPhone('');
    } catch (err) {
      console.error('Error al enviar consulta:', err);
      alert('Ocurrió un error al enviar su consulta. Por favor contáctenos por WhatsApp directamente.');
    } finally {
      setSubmittingInquiry(false);
    }
  };

  return (
    <div className="pt-24 pb-28 bg-alabaster min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Acciones */}
        <div className="flex items-center justify-between py-4 text-xs text-stone-secondary border-b border-stone-border mb-6">
          <div className="flex items-center gap-2">
            <Link to="/" className="hover:text-charcoal transition-colors">Inicio</Link>
            <span>/</span>
            <Link to="/propiedades" className="hover:text-charcoal transition-colors">Propiedades</Link>
            <span>/</span>
            <span className="text-charcoal font-medium truncate max-w-xs">{property.zone}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono bg-stone-tag px-2.5 py-1 text-charcoal">
              REF: {property.refCode}
            </span>
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({ title: property.title, url: window.location.href });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Enlace copiado al portapapeles');
                }
              }}
              className="p-1.5 hover:text-bronze transition-colors"
              title="Compartir propiedad"
              aria-label="Compartir ficha de propiedad"
            >
              <Share2 className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Encabezado Principal */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="bg-charcoal text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-2.5 py-1">
              {property.operation}
            </span>
            <span className="bg-surface border border-stone-border text-stone-secondary text-[10px] font-medium uppercase tracking-[0.14em] px-2.5 py-1">
              {property.propertyType}
            </span>
            {property.status === 'RESERVADO' && (
              <span className="bg-amber-700 text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-2.5 py-1">
                Reservado
              </span>
            )}
            {property.status === 'VENDIDO' && (
              <span className="bg-neutral-800 text-white text-[10px] font-semibold uppercase tracking-[0.16em] px-2.5 py-1">
                Vendido
              </span>
            )}
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-semibold text-charcoal leading-tight">
            {property.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 mt-3">
            <div className="flex items-center gap-1.5 text-stone-secondary text-xs sm:text-sm">
              <MapPin className="w-4 h-4 text-bronze shrink-0" strokeWidth={1.5} />
              <span>{property.address}, {property.zone}, {property.city}</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
                {formatPrice()}
              </span>
              {isTemporal && !property.consultPrice && property.price ? (
                <span className="text-xs sm:text-sm text-stone-secondary font-medium">/ noche</span>
              ) : null}
              {property.expenses ? (
                <span className="text-xs text-stone-secondary font-medium">
                  + Expensas: ARS ${new Intl.NumberFormat('es-AR').format(property.expenses)}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        {/* GALERÍA DE FOTOS ARQUITECTÓNICA */}
        <section className="mb-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 aspect-[16/9] max-h-[600px] overflow-hidden">
            {/* Foto Principal Grande (ocupa 2 o 3 columnas) */}
            <div
              onClick={() => {
                setActiveImageIndex(0);
                setLightboxOpen(true);
              }}
              className="md:col-span-3 h-full relative cursor-pointer group bg-stone-tag overflow-hidden"
            >
              <img
                src={images[0]?.url}
                alt={property.title}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
              <div className="absolute bottom-4 left-4 bg-charcoal/80 backdrop-blur-xs text-white text-[10px] tracking-[0.16em] uppercase px-3 py-1.5">
                Ver Galería Completa ({images.length} fotos)
              </div>
            </div>

            {/* Columna de miniaturas laterales */}
            <div className="hidden md:flex flex-col gap-2 h-full overflow-hidden">
              {images.slice(1, 4).map((img, idx) => (
                <div
                  key={img.id || idx}
                  onClick={() => {
                    setActiveImageIndex(idx + 1);
                    setLightboxOpen(true);
                  }}
                  className="flex-1 relative cursor-pointer group bg-stone-tag overflow-hidden"
                >
                  <img
                    src={img.url}
                    alt={`${property.title} ${idx + 2}`}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  {idx === 2 && images.length > 4 && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white font-medium text-sm">
                      +{images.length - 4} más
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CUERPO PRINCIPAL: FICHA + DESCRIPCIÓN + SIDEBAR STICKY */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* COLUMNA IZQUIERDA (CONTENIDO Y FICHA TÉCNICA) */}
          <div className="lg:col-span-8 flex flex-col gap-10">
            {/* Ficha Técnica Cuadrícula */}
            <section className="bg-surface p-6 sm:p-8 border border-stone-border shadow-subtle">
              <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-bronze mb-6">
                Ficha Técnica del Inmueble
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs">
                {property.totalSurface ? (
                  <div className="flex items-start gap-3">
                    <Maximize2 className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <span className="block text-stone-secondary text-[11px] uppercase tracking-wider">Superficie Total</span>
                      <strong className="text-sm font-semibold text-charcoal">{property.totalSurface} m²</strong>
                    </div>
                  </div>
                ) : null}

                {property.coveredSurface ? (
                  <div className="flex items-start gap-3">
                    <Building className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <span className="block text-stone-secondary text-[11px] uppercase tracking-wider">Superficie Cubierta</span>
                      <strong className="text-sm font-semibold text-charcoal">{property.coveredSurface} m²</strong>
                    </div>
                  </div>
                ) : null}

                {property.rooms ? (
                  <div className="flex items-start gap-3">
                    <Layers className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <span className="block text-stone-secondary text-[11px] uppercase tracking-wider">Ambientes</span>
                      <strong className="text-sm font-semibold text-charcoal">{property.rooms}</strong>
                    </div>
                  </div>
                ) : null}

                {property.bedrooms ? (
                  <div className="flex items-start gap-3">
                    <Bed className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <span className="block text-stone-secondary text-[11px] uppercase tracking-wider">Dormitorios</span>
                      <strong className="text-sm font-semibold text-charcoal">{property.bedrooms}</strong>
                    </div>
                  </div>
                ) : null}

                {property.bathrooms ? (
                  <div className="flex items-start gap-3">
                    <Bath className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <span className="block text-stone-secondary text-[11px] uppercase tracking-wider">Baños</span>
                      <strong className="text-sm font-semibold text-charcoal">{property.bathrooms}</strong>
                    </div>
                  </div>
                ) : null}

                {property.garages ? (
                  <div className="flex items-start gap-3">
                    <Car className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <span className="block text-stone-secondary text-[11px] uppercase tracking-wider">Cocheras</span>
                      <strong className="text-sm font-semibold text-charcoal">{property.garages}</strong>
                    </div>
                  </div>
                ) : null}

                {property.age !== null && property.age !== undefined ? (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <span className="block text-stone-secondary text-[11px] uppercase tracking-wider">Antigüedad</span>
                      <strong className="text-sm font-semibold text-charcoal">
                        {property.age === 0 ? 'A estrenar' : `${property.age} años`}
                      </strong>
                    </div>
                  </div>
                ) : null}

                {property.disposition ? (
                  <div className="flex items-start gap-3">
                    <Compass className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <span className="block text-stone-secondary text-[11px] uppercase tracking-wider">Disposición</span>
                      <strong className="text-sm font-semibold text-charcoal">{property.disposition}</strong>
                    </div>
                  </div>
                ) : null}

                {property.floor ? (
                  <div className="flex items-start gap-3">
                    <Building className="w-4 h-4 text-charcoal shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <span className="block text-stone-secondary text-[11px] uppercase tracking-wider">Piso / Nivel</span>
                      <strong className="text-sm font-semibold text-charcoal">{property.floor}</strong>
                    </div>
                  </div>
                ) : null}
              </div>
            </section>

            {/* Descripción Editorial */}
            <section className="bg-surface p-6 sm:p-8 border border-stone-border shadow-subtle">
              <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-bronze mb-4">
                Descripción
              </h2>
              <div className="text-xs sm:text-sm text-stone-secondary leading-relaxed font-light whitespace-pre-line">
                {property.description}
              </div>
            </section>

            {/* Amenities y Características */}
            {amenitiesList.length > 0 && (
              <section className="bg-surface p-6 sm:p-8 border border-stone-border shadow-subtle">
                <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-bronze mb-6">
                  Características & Amenities
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {amenitiesList.map((amenity, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-xs text-charcoal">
                      <CheckCircle2 className="w-4 h-4 text-bronze shrink-0" strokeWidth={1.5} />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Ubicación en Mapa de Necochea / Quequén */}
            <section className="bg-surface p-6 sm:p-8 border border-stone-border shadow-subtle">
              <h2 className="text-xs uppercase tracking-[0.2em] font-semibold text-bronze mb-4">
                Ubicación
              </h2>
              <p className="text-xs text-stone-secondary mb-4">
                {property.address}, Barrio {property.zone}, Necochea.
              </p>
              <div className="aspect-[16/9] w-full bg-stone-tag overflow-hidden border border-stone-border relative">
                <iframe
                  title={`Ubicación de ${property.title}`}
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  scrolling="no"
                  marginHeight={0}
                  marginWidth={0}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(
                    `${property.address}, Necochea, Buenos Aires`
                  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                />
              </div>
            </section>
          </div>

          {/* COLUMNA DERECHA (SIDEBAR STICKY DE CONTACTO Y WHATSAPP) */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 bg-surface p-6 sm:p-7 border border-stone-border shadow-elevated">
              <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-bronze block mb-1">
                Reserva & Disponibilidad
              </span>
              <h3 className="font-serif text-2xl font-bold text-charcoal mb-4">
                Consultá tus fechas
              </h3>

              {/* Selector de Fechas y Huéspedes para Alquiler Temporal */}
              <div className="grid grid-cols-2 gap-2.5 mb-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1">
                    Ingreso
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none focus:border-bronze"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1">
                    Salida
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none focus:border-bronze"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-[10px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1">
                  Cantidad de Huéspedes
                </label>
                <select
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none focus:border-bronze"
                >
                  <option value="1">1 persona</option>
                  <option value="2">2 personas</option>
                  <option value="3">3 personas</option>
                  <option value="4">4 personas</option>
                  <option value="5">5 personas</option>
                  <option value="6">6 personas</option>
                  <option value="7">7 personas</option>
                  <option value="8+">8 o más personas</option>
                </select>
              </div>

              {/* BOTÓN PRINCIPAL DE WHATSAPP DINÁMICO */}
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#1B3B2B] hover:bg-[#142C20] text-white py-3.5 px-4 text-xs uppercase tracking-[0.16em] font-medium transition-colors flex items-center justify-center gap-2.5 mb-6 text-center shadow-subtle"
              >
                <MessageCircle className="w-4 h-4 text-[#C5A880]" strokeWidth={1.5} />
                <span>Consultar Disponibilidad</span>
              </a>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-stone-border"></div>
                <span className="flex-shrink mx-4 text-[10px] uppercase tracking-[0.14em] text-stone-secondary">
                  O envíe un mensaje
                </span>
                <div className="flex-grow border-t border-stone-border"></div>
              </div>

              {/* Formulario de Consulta Rápida */}
              {inquirySuccess ? (
                <div className="p-4 bg-alabaster border border-bronze/40 text-center my-4">
                  <CheckCircle2 className="w-6 h-6 text-bronze mx-auto mb-2" strokeWidth={1.5} />
                  <h4 className="font-serif text-base font-semibold text-charcoal">Consulta Recibida</h4>
                  <p className="text-xs text-stone-secondary mt-1">
                    Nos pondremos en contacto a la brevedad. También puede escribirnos directo a WhatsApp.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="flex flex-col gap-3 mt-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1">
                      Nombre y Apellido *
                    </label>
                    <input
                      type="text"
                      required
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      placeholder="Ej. Juan Pérez"
                      className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1">
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={inquiryPhone}
                      onChange={(e) => setInquiryPhone(e.target.value)}
                      placeholder="Ej. 2262 55-1234"
                      className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={inquiryEmail}
                      onChange={(e) => setInquiryEmail(e.target.value)}
                      placeholder="juan@ejemplo.com"
                      className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.12em] text-stone-secondary font-medium mb-1">
                      Mensaje
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={inquiryMessage}
                      onChange={(e) => setInquiryMessage(e.target.value)}
                      className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingInquiry}
                    className="w-full bg-charcoal hover:bg-bronze text-white py-3 text-xs uppercase tracking-[0.16em] font-medium transition-colors mt-2 disabled:opacity-50"
                  >
                    {submittingInquiry ? 'Enviando...' : 'Enviar Consulta'}
                  </button>
                </form>
              )}

              {/* Información de Oficina */}
              <div className="mt-6 pt-5 border-t border-stone-border text-[11px] text-stone-secondary leading-relaxed">
                <p className="font-medium text-charcoal">Horacio Loria Propiedades</p>
                <p>{config?.address || 'Calle 4 N° 3943, Necochea'}</p>
                <p>Horarios: {config?.hours || 'De 9:00 a 16:00 hs'}</p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* BARRA INFERIOR FIJA EN MOBILE */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-stone-border p-3 px-4 flex items-center justify-between gap-4 shadow-elevated">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-[0.12em] text-stone-secondary">
            {isTemporal ? 'Tarifa / noche' : 'Valor'}
          </span>
          <span className="font-serif text-lg font-bold text-charcoal">{formatPrice()}</span>
        </div>
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-[#1B3B2B] hover:bg-[#142C20] text-white py-2.5 px-5 text-xs uppercase tracking-[0.14em] font-medium flex items-center gap-2"
        >
          <MessageCircle className="w-4 h-4 text-[#C5A880]" strokeWidth={1.5} />
          <span>Disponibilidad</span>
        </a>
      </div>

      {/* MODAL LIGHTBOX A PANTALLA COMPLETA */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 sm:p-6 animate-fade-in">
          {/* Barra Superior del Lightbox */}
          <div className="flex items-center justify-between text-white/80 py-2 border-b border-white/10">
            <span className="text-xs uppercase tracking-[0.18em]">
              Foto {activeImageIndex + 1} de {images.length} — {property.title}
            </span>
            <button
              onClick={() => setLightboxOpen(false)}
              className="p-2 text-white hover:text-bronze transition-colors focus:outline-none"
              aria-label="Cerrar galería"
            >
              <X className="w-6 h-6" strokeWidth={1.5} />
            </button>
          </div>

          {/* Imagen Central con Flechas */}
          <div className="relative flex-1 flex items-center justify-center overflow-hidden my-4">
            <button
              onClick={() => setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length)}
              className="absolute left-2 sm:left-6 p-3 bg-black/40 hover:bg-black/70 text-white transition-colors z-10"
              aria-label="Foto anterior"
            >
              <ChevronLeft className="w-6 h-6" strokeWidth={1.5} />
            </button>

            <img
              src={images[activeImageIndex]?.url}
              alt={`${property.title} foto ${activeImageIndex + 1}`}
              className="max-h-[78vh] max-w-[92vw] object-contain select-none"
            />

            <button
              onClick={() => setActiveImageIndex((prev) => (prev + 1) % images.length)}
              className="absolute right-2 sm:right-6 p-3 bg-black/40 hover:bg-black/70 text-white transition-colors z-10"
              aria-label="Foto siguiente"
            >
              <ChevronRight className="w-6 h-6" strokeWidth={1.5} />
            </button>
          </div>

          {/* Tira de Miniaturas Inferior */}
          <div className="flex gap-2 overflow-x-auto justify-center py-2">
            {images.map((img, idx) => (
              <button
                key={img.id || idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`w-14 h-14 sm:w-16 sm:h-16 shrink-0 border-2 overflow-hidden transition-all ${
                  activeImageIndex === idx ? 'border-bronze scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img.url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
