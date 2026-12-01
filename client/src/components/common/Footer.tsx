import React from 'react';
import { Link } from 'react-router-dom';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { MessageCircle, MapPin, Clock, Phone, Mail, Instagram, Facebook, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  const { config } = useSiteConfig();
  const currentYear = new Date().getFullYear();

  const waLink = `https://wa.me/${config?.whatsappLinkNumber || '5492262614161'}?text=${encodeURIComponent(
    'Hola, quiero hacer una consulta desde la web de Horacio Loria Propiedades.'
  )}`;

  return (
    <footer className="bg-[#121212] text-[#E5E2DC] pt-8 pb-5 border-t border-[#242424]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Grid Principal Compacto */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 sm:gap-8 pb-6 border-b border-[#242424]">
          {/* Columna 1: Identidad (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-2">
            <Link to="/" className="inline-block">
              {config?.logoUrl ? (
                <img
                  src={config.logoUrl}
                  alt={config.name || 'Horacio Loria Propiedades'}
                  className="h-7 w-auto object-contain brightness-0 invert opacity-95"
                />
              ) : (
                <div className="flex flex-col">
                  <span className="font-serif text-base font-bold tracking-[0.14em] text-white uppercase leading-none">
                    {config?.name || 'HORACIO LORIA'}
                  </span>
                  <span className="text-[9px] tracking-[0.24em] text-[#C5A880] uppercase font-medium mt-0.5">
                    {config?.subtitle || 'Propiedades'}
                  </span>
                </div>
              )}
            </Link>
            <p className="text-[11px] text-[#8C8C88] leading-relaxed max-w-sm font-light">
              Bienes raíces de distinción y gestión inmobiliaria integral en Necochea y Quequén. Asesoramiento con rigor técnico y criterio arquitectónico.
            </p>
            {config?.matricula && (
              <div className="flex items-center gap-1.5 pt-0.5 text-[10px] text-[#7A7A75]">
                <ShieldCheck className="w-3 h-3 text-[#C5A880] shrink-0" strokeWidth={1.5} />
                <span>Matrícula: {config.matricula}</span>
              </div>
            )}
          </div>

          {/* Columna 2: Navegación (2 cols) */}
          <div className="lg:col-span-2 flex flex-col gap-1.5">
            <span className="text-[10px] tracking-[0.18em] uppercase font-semibold text-white/90">
              Explorar
            </span>
            <ul className="flex flex-col gap-1 text-[11px] text-[#8C8C88]">
              <li>
                <Link to="/propiedades?operation=VENTA" className="hover:text-white transition-colors">
                  Propiedades en Venta
                </Link>
              </li>
              <li>
                <Link to="/propiedades?operation=ALQUILER" className="hover:text-white transition-colors">
                  Propiedades en Alquiler
                </Link>
              </li>
              <li>
                <Link to="/propiedades?propertyType=DEPARTAMENTO" className="hover:text-white transition-colors">
                  Departamentos Frente al Mar
                </Link>
              </li>
              <li>
                <Link to="/propiedades?propertyType=CASA" className="hover:text-white transition-colors">
                  Casas & Residencias
                </Link>
              </li>
              <li>
                <Link to="/tasaciones" className="hover:text-white transition-colors">
                  Tasaciones Profesionales
                </Link>
              </li>
              <li>
                <Link to="/nosotros" className="hover:text-white transition-colors">
                  Sobre Horacio Loria
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 3: Información de Contacto (3 cols) */}
          <div className="lg:col-span-3 flex flex-col gap-1.5">
            <span className="text-[10px] tracking-[0.18em] uppercase font-semibold text-white/90">
              Atención & Oficina
            </span>
            <ul className="flex flex-col gap-1.5 text-[11px] text-[#8C8C88]">
              <li className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#C5A880] shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>{config?.address || 'Calle 4 N° 3943, Necochea, Provincia de Buenos Aires'}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#C5A880] shrink-0" strokeWidth={1.5} />
                <span>{config?.hours || 'De 9:00 a 16:00 hs'}</span>
              </li>
              {config?.phone && (
                <li className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#C5A880] shrink-0" strokeWidth={1.5} />
                  <span>{config.phone}</span>
                </li>
              )}
              {config?.email && (
                <li className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#C5A880] shrink-0" strokeWidth={1.5} />
                  <span className="truncate">{config.email}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Columna 4: Canal Directo & WhatsApp (3 cols) */}
          <div className="lg:col-span-3 flex flex-col gap-2">
            <span className="text-[10px] tracking-[0.18em] uppercase font-semibold text-white/90">
              Canal Directo
            </span>
            <p className="text-[11px] text-[#8C8C88] font-light leading-relaxed">
              Respuestas ágiles para consultas comerciales, visitas a propiedades o coordinación de tasaciones.
            </p>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#8C7355] hover:bg-[#725C43] text-white py-2 px-3 text-[11px] uppercase tracking-[0.12em] font-medium transition-colors self-start rounded-xs"
            >
              <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>WhatsApp: {config?.whatsappNumber || '2262 61-4161'}</span>
            </a>

            {/* Redes Sociales */}
            <div className="flex items-center gap-2 pt-0.5">
              {config?.instagram && (
                <a
                  href={config.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-6 h-6 rounded-xs border border-[#2a2a2a] hover:border-[#8C7355] flex items-center justify-center text-[#8C8C88] hover:text-white transition-colors"
                >
                  <Instagram className="w-3 h-3" strokeWidth={1.5} />
                </a>
              )}
              {config?.facebook && (
                <a
                  href={config.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-6 h-6 rounded-xs border border-[#2a2a2a] hover:border-[#8C7355] flex items-center justify-center text-[#8C8C88] hover:text-white transition-colors"
                >
                  <Facebook className="w-3 h-3" strokeWidth={1.5} />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Sub-Footer Compacto con Firma de Autor */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-[10px] text-[#70706B]">
          <p className="text-center sm:text-left">
            © {currentYear} {config?.name || 'HORACIO LORIA'} — Todos los derechos reservados. Necochea, Argentina.
          </p>

          {/* Firma de Autor Agustín Pollán */}
          <div className="flex items-center gap-1.5 text-center">
            <span>Sitio desarrollado por</span>
            <a
              href="https://agustinpollan.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#C5A880] hover:text-white underline underline-offset-2 font-medium transition-colors"
            >
              Agustín Pollán
            </a>
          </div>

          <div className="flex items-center gap-3 text-center">
            <Link to="/contacto" className="hover:text-white transition-colors">
              Términos & Contacto
            </Link>
            <span className="text-[#333333]">&bull;</span>
            <Link to="/admin" className="hover:text-white text-[#70706B] transition-colors">
              Panel CMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
