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
    <footer className="bg-[#141414] text-[#E5E2DC] pt-16 pb-12 border-t border-[#262626]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-14 border-b border-[#262626]">
          {/* Columna 1: Identidad */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col">
              <span className="font-serif text-2xl font-bold tracking-[0.14em] text-white uppercase leading-none">
                {config?.name || 'HORACIO LORIA'}
              </span>
              <span className="text-xs tracking-[0.28em] text-[#A58B6D] uppercase font-medium mt-1">
                {config?.subtitle || 'Propiedades'}
              </span>
            </div>
            <p className="text-xs text-[#8C8C88] leading-relaxed mt-2 max-w-xs font-light">
              Bienes raíces de distinción y gestión inmobiliaria integral en Necochea y Quequén. Asesoramiento con rigor técnico, criterio arquitectónico y compromiso personalizado.
            </p>
            {config?.matricula && (
              <div className="flex items-start gap-2 mt-2 pt-2 border-t border-[#262626]">
                <ShieldCheck className="w-4 h-4 text-[#8C7355] shrink-0 mt-0.5" strokeWidth={1.5} />
                <span className="text-[11px] text-[#8C8C88] leading-tight">
                  Matrícula Profesional: <br />
                  <strong className="text-[#C2BFB9] font-normal">{config.matricula}</strong>
                </span>
              </div>
            )}
          </div>

          {/* Columna 2: Navegación Rápida */}
          <div className="flex flex-col gap-3">
            <span className="text-[11px] tracking-[0.22em] uppercase font-semibold text-white/90">
              Explorar
            </span>
            <ul className="flex flex-col gap-2.5 text-xs text-[#8C8C88]">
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

          {/* Columna 3: Información de Contacto */}
          <div className="flex flex-col gap-3">
            <span className="text-[11px] tracking-[0.22em] uppercase font-semibold text-white/90">
              Atención & Oficina
            </span>
            <ul className="flex flex-col gap-3 text-xs text-[#8C8C88]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#8C7355] shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>{config?.address || 'Calle 4 N° 3943, Necochea, Pcia. Bs. As.'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#8C7355] shrink-0" strokeWidth={1.5} />
                <span>{config?.hours || 'De 9:00 a 16:00 hs'}</span>
              </li>
              {config?.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#8C7355] shrink-0" strokeWidth={1.5} />
                  <span>{config.phone}</span>
                </li>
              )}
              {config?.email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#8C7355] shrink-0" strokeWidth={1.5} />
                  <span>{config.email}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Columna 4: Canal WhatsApp & Redes */}
          <div className="flex flex-col gap-4">
            <span className="text-[11px] tracking-[0.22em] uppercase font-semibold text-white/90">
              Canal Directo
            </span>
            <p className="text-xs text-[#8C8C88] font-light">
              Respuestas ágiles para consultas comerciales, visitas a propiedades o coordinación de tasaciones.
            </p>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#8C7355] hover:bg-[#725C43] text-white py-2.5 px-4 text-xs uppercase tracking-[0.15em] font-medium transition-colors"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
              <span>WhatsApp: {config?.whatsappNumber || '2262 61-4161'}</span>
            </a>

            {/* Redes Sociales */}
            <div className="flex items-center gap-3 pt-2">
              {config?.instagram && (
                <a
                  href={config.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-8 h-8 rounded-full border border-[#262626] hover:border-[#8C7355] flex items-center justify-center text-[#8C8C88] hover:text-white transition-colors"
                >
                  <Instagram className="w-4 h-4" strokeWidth={1.5} />
                </a>
              )}
              {config?.facebook && (
                <a
                  href={config.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-8 h-8 rounded-full border border-[#262626] hover:border-[#8C7355] flex items-center justify-center text-[#8C8C88] hover:text-white transition-colors"
                >
                  <Facebook className="w-4 h-4" strokeWidth={1.5} />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Barra Inferior con Firma de Desarrollador */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-[#7A7A75] border-t border-[#262626]/80 mt-2">
          <p className="text-center md:text-left">
            © {currentYear} {config?.name || 'Horacio Loria'} — Todos los derechos reservados. Necochea, Argentina.
          </p>

          {/* Firma de Autor */}
          <div className="flex items-center gap-1.5 text-center">
            <span>Sitio desarrollado por</span>
            <a
              href="https://agustinpollan.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#C5A880] hover:text-white underline underline-offset-4 font-medium transition-colors inline-flex items-center gap-1"
            >
              <span>Agustín Pollán</span>
            </a>
          </div>

          <div className="flex items-center gap-4 text-center">
            <Link to="/contacto" className="hover:text-white transition-colors">
              Términos & Contacto
            </Link>
            <span className="text-[#3D3D3D]">•</span>
            <Link to="/admin" className="hover:text-white text-[#7A7A75] transition-colors flex items-center gap-1">
              <span>Panel CMS</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
