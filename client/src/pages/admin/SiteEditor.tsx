import React, { useState, useEffect } from 'react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { uploadApi } from '../../services/api';
import { AboutMetric } from '../../types';
import {
  Sliders,
  Image as ImageIcon,
  Upload,
  Save,
  CheckCircle2,
  Trash2,
  Eye,
  Building2,
  Phone,
  FileText,
  MapPin,
  Clock,
  MessageCircle,
  Share2
} from 'lucide-react';

export const SiteEditor: React.FC = () => {
  const { config, updateConfig } = useSiteConfig();
  const [activeTab, setActiveTab] = useState<'brand' | 'hero' | 'about' | 'contact'>('brand');

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingAbout, setUploadingAbout] = useState(false);

  // Estados del CMS
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [matricula, setMatricula] = useState('');

  const [heroImage, setHeroImage] = useState<string>('');
  const [heroTitle, setHeroTitle] = useState('');
  const [heroSubtitle, setHeroSubtitle] = useState('');
  const [valuationCtaTitle, setValuationCtaTitle] = useState('');
  const [valuationCtaText, setValuationCtaText] = useState('');

  const [aboutPhoto, setAboutPhoto] = useState<string>('');
  const [aboutTitle, setAboutTitle] = useState('');
  const [aboutText, setAboutText] = useState('');
  const [aboutMetrics, setAboutMetrics] = useState<AboutMetric[]>([
    { label: 'Años de Trayectoria', value: '+25' },
    { label: 'Propiedades Gestionadas', value: '+1.400' },
    { label: 'Clientes Satisfechos', value: '99%' },
    { label: 'Zonas de Cobertura', value: 'Necochea & Quequén' },
  ]);

  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [whatsappLinkNumber, setWhatsappLinkNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [hours, setHours] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');

  // Inicializar estados con config actual
  useEffect(() => {
    if (config) {
      setName(config.name || 'HORACIO LORIA');
      setSubtitle(config.subtitle || 'Propiedades');
      setLogoUrl(config.logoUrl || null);
      setMatrículaSafely(config.matricula || 'T° III F° 142 Col. Martilleros Necochea');

      setHeroImage(config.heroImage || '');
      setHeroTitle(config.heroTitle || '');
      setHeroSubtitle(config.heroSubtitle || '');
      setValuationCtaTitle(config.valuationCtaTitle || '');
      setValuationCtaText(config.valuationCtaText || '');

      setAboutPhoto(config.aboutPhoto || '');
      setAboutTitle(config.aboutTitle || '');
      setAboutText(config.aboutText || '');

      try {
        if (config.aboutMetrics) {
          setAboutMetrics(JSON.parse(config.aboutMetrics));
        }
      } catch {
        // fallback
      }

      setWhatsappNumber(config.whatsappNumber || '2262 61-4161');
      setWhatsappLinkNumber(config.whatsappLinkNumber || '5492262614161');
      setPhone(config.phone || '(02262) 42-5588');
      setEmail(config.email || 'contacto@horacioloriapropiedades.com.ar');
      setAddress(config.address || 'Calle 4 N° 3943, Necochea, Provincia de Buenos Aires');
      setHours(config.hours || 'De 9:00 a 16:00 hs');
      setInstagram(config.instagram || '');
      setFacebook(config.facebook || '');
      setGoogleMapsUrl(config.googleMapsUrl || '');
    }
  }, [config]);

  const setMatrículaSafely = (val: string) => setMatricula(val);

  // Subir Logo
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const res = await uploadApi.single(file);
      setLogoUrl(res.url);
    } catch (err) {
      console.error('Error al subir logo:', err);
      alert('Error al subir imagen de logo.');
    } finally {
      setUploadingLogo(false);
    }
  };

  // Subir Foto de Hero
  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHero(true);
    try {
      const res = await uploadApi.single(file);
      setHeroImage(res.url);
    } catch (err) {
      console.error('Error al subir imagen de hero:', err);
      alert('Error al subir imagen de hero.');
    } finally {
      setUploadingHero(false);
    }
  };

  // Subir Foto de Nosotros
  const handleAboutUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAbout(true);
    try {
      const res = await uploadApi.single(file);
      setAboutPhoto(res.url);
    } catch (err) {
      console.error('Error al subir imagen institucional:', err);
      alert('Error al subir imagen institucional.');
    } finally {
      setUploadingAbout(false);
    }
  };

  const handleMetricChange = (index: number, field: 'label' | 'value', val: string) => {
    setAboutMetrics((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: val };
      return updated;
    });
  };

  const handleSaveAll = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);

    try {
      await updateConfig({
        name,
        subtitle,
        logoUrl,
        matricula,
        heroImage,
        heroTitle,
        heroSubtitle,
        valuationCtaTitle,
        valuationCtaText,
        aboutPhoto,
        aboutTitle,
        aboutText,
        aboutMetrics: JSON.stringify(aboutMetrics),
        whatsappNumber,
        whatsappLinkNumber,
        phone,
        email,
        address,
        hours,
        instagram,
        facebook,
        googleMapsUrl,
      });

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      console.error('Error al guardar configuración:', err);
      alert('Ocurrió un error al guardar los cambios.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6 pb-16">
      {/* Encabezado del CMS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-border">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-bronze font-semibold">
            Control Total Sin Código (CMS)
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mt-1">
            Editor del Sitio Web
          </h1>
        </div>

        <button
          onClick={() => handleSaveAll()}
          disabled={saving}
          className="bg-charcoal hover:bg-bronze text-white px-6 py-2.5 text-xs uppercase tracking-[0.16em] font-medium transition-colors flex items-center gap-2 self-start sm:self-center shadow-subtle disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Guardando...' : 'Guardar Todo el Sitio'}</span>
        </button>
      </div>

      {saveSuccess && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-4 text-xs flex items-center gap-2 shadow-subtle animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>
            <strong>¡Cambios guardados con éxito!</strong> Toda la web (header, footer, hero, nosotros, contacto y WhatsApp) se actualizó instantáneamente.
          </span>
        </div>
      )}

      {/* Tabs del Editor */}
      <div className="flex flex-wrap border-b border-stone-border gap-2">
        <button
          onClick={() => setActiveTab('brand')}
          className={`py-2.5 px-4 text-xs uppercase tracking-[0.14em] font-medium transition-colors border-b-2 ${
            activeTab === 'brand'
              ? 'border-bronze text-charcoal font-semibold bg-surface'
              : 'border-transparent text-stone-secondary hover:text-charcoal'
          }`}
        >
          1. Identidad & Marca
        </button>
        <button
          onClick={() => setActiveTab('hero')}
          className={`py-2.5 px-4 text-xs uppercase tracking-[0.14em] font-medium transition-colors border-b-2 ${
            activeTab === 'hero'
              ? 'border-bronze text-charcoal font-semibold bg-surface'
              : 'border-transparent text-stone-secondary hover:text-charcoal'
          }`}
        >
          2. Hero & Portada
        </button>
        <button
          onClick={() => setActiveTab('about')}
          className={`py-2.5 px-4 text-xs uppercase tracking-[0.14em] font-medium transition-colors border-b-2 ${
            activeTab === 'about'
              ? 'border-bronze text-charcoal font-semibold bg-surface'
              : 'border-transparent text-stone-secondary hover:text-charcoal'
          }`}
        >
          3. Sección Nosotros
        </button>
        <button
          onClick={() => setActiveTab('contact')}
          className={`py-2.5 px-4 text-xs uppercase tracking-[0.14em] font-medium transition-colors border-b-2 ${
            activeTab === 'contact'
              ? 'border-bronze text-charcoal font-semibold bg-surface'
              : 'border-transparent text-stone-secondary hover:text-charcoal'
          }`}
        >
          4. Contacto & WhatsApp
        </button>
      </div>

      {/* CONTENIDO PESTAÑA 1: IDENTIDAD Y MARCA */}
      {activeTab === 'brand' && (
        <div className="bg-surface p-6 sm:p-8 border border-stone-border shadow-subtle flex flex-col gap-6">
          <div className="pb-3 border-b border-stone-border">
            <h2 className="text-xs uppercase tracking-[0.18em] font-semibold text-bronze">
              Identidad Visual y Matrícula Profesional
            </h2>
            <p className="text-xs text-stone-secondary mt-1">
              Configure el logotipo de la inmobiliaria o utilice la estética tipográfica editorial generada dinámicamente.
            </p>
          </div>

          {/* Subida de Logo */}
          <div className="bg-alabaster p-5 border border-stone-border flex flex-col sm:flex-row items-center gap-6">
            <div className="w-48 h-20 bg-surface border border-dashed border-stone-border flex items-center justify-center p-2 overflow-hidden shrink-0">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="max-h-full max-w-full object-contain" />
              ) : (
                <div className="text-center">
                  <span className="font-serif font-bold text-sm block uppercase text-charcoal leading-none">
                    {name || 'HORACIO LORIA'}
                  </span>
                  <span className="text-[9px] uppercase tracking-widest text-stone-secondary">
                    {subtitle || 'Propiedades'}
                  </span>
                </div>
              )}
            </div>

            <div className="flex-1 flex flex-col gap-2">
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium">
                Logotipo Oficial (PNG, SVG, JPG o WEBP con fondo transparente recomendado)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="cursor-pointer bg-charcoal hover:bg-bronze text-white text-xs uppercase tracking-wider font-medium px-4 py-2 transition-colors inline-flex items-center gap-2">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingLogo ? 'Subiendo...' : 'Subir Imagen de Logo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    disabled={uploadingLogo}
                    className="hidden"
                  />
                </label>

                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoUrl(null)}
                    className="text-xs text-red-600 hover:text-red-800 p-2 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Quitar logo y usar tipográfico</span>
                  </button>
                )}
              </div>
              <p className="text-[11px] text-stone-secondary mt-1">
                Si no se sube imagen, el sitio renderiza automáticamente el logo tipográfico con tipografía Cormorant Garamond.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Nombre Comercial Principal *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="HORACIO LORIA"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze font-semibold"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Subtítulo / Bajada de Marca *
              </label>
              <input
                type="text"
                required
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Propiedades"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
              Matrícula Oficial del Martillero *
            </label>
            <input
              type="text"
              required
              value={matricula}
              onChange={(e) => setMatrículaSafely(e.target.value)}
              placeholder="T° III F° 142 Col. Martilleros Necochea"
              className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
            />
            <span className="text-[10px] text-stone-secondary mt-1 block">
              Se visualiza en el footer, en la sección institucional y en la página de contacto brindando respaldo legal.
            </span>
          </div>
        </div>
      )}

      {/* CONTENIDO PESTAÑA 2: HERO Y PORTADA */}
      {activeTab === 'hero' && (
        <div className="bg-surface p-6 sm:p-8 border border-stone-border shadow-subtle flex flex-col gap-6">
          <div className="pb-3 border-b border-stone-border">
            <h2 className="text-xs uppercase tracking-[0.18em] font-semibold text-bronze">
              Portada Principal (Hero) & Bloque de Tasaciones
            </h2>
            <p className="text-xs text-stone-secondary mt-1">
              Edite la fotografía de impacto y los textos centrales de la página de inicio.
            </p>
          </div>

          {/* Subida de Imagen Hero */}
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-2">
              Fotografía de Fondo del Hero
            </label>
            <div className="relative aspect-[21/9] bg-stone-tag border border-stone-border overflow-hidden mb-3">
              {heroImage ? (
                <img src={heroImage} alt="Hero Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-stone-secondary">
                  Sin imagen seleccionada
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="cursor-pointer bg-charcoal hover:bg-bronze text-white text-xs uppercase tracking-wider font-medium px-4 py-2.5 transition-colors inline-flex items-center justify-center gap-2">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingHero ? 'Subiendo imagen...' : 'Subir Fotografía Local'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleHeroUpload}
                  disabled={uploadingHero}
                  className="hidden"
                />
              </label>

              <input
                type="url"
                placeholder="O pegar URL de imagen externa..."
                value={heroImage}
                onChange={(e) => setHeroImage(e.target.value)}
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
              Titular del Hero *
            </label>
            <input
              type="text"
              required
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              placeholder="Bienes Raíces de Distinción en Necochea y Costa Atlántica"
              className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none font-serif text-base"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
              Bajada / Subtítulo del Hero *
            </label>
            <textarea
              rows={2}
              required
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
              placeholder="Asesoramiento inmobiliario con visión arquitectónica, transparencia y dedicación absoluta."
              className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none resize-none"
            />
          </div>

          {/* Bloque CTA de Tasaciones */}
          <div className="pt-4 border-t border-stone-border flex flex-col gap-4">
            <h3 className="text-xs uppercase tracking-[0.16em] font-semibold text-charcoal">
              Bloque Promocional de Tasaciones (Home)
            </h3>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Título del Bloque
              </label>
              <input
                type="text"
                value={valuationCtaTitle}
                onChange={(e) => setValuationCtaTitle(e.target.value)}
                placeholder="¿Desea conocer el valor real de su inmueble?"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none font-serif"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Texto del Bloque
              </label>
              <textarea
                rows={2}
                value={valuationCtaText}
                onChange={(e) => setValuationCtaText(e.target.value)}
                placeholder="Realizamos tasaciones profesionales fundamentadas en el mercado actual..."
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none resize-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* CONTENIDO PESTAÑA 3: SECCIÓN NOSOTROS */}
      {activeTab === 'about' && (
        <div className="bg-surface p-6 sm:p-8 border border-stone-border shadow-subtle flex flex-col gap-6">
          <div className="pb-3 border-b border-stone-border">
            <h2 className="text-xs uppercase tracking-[0.18em] font-semibold text-bronze">
              Sección Institucional & Métricas de Confianza
            </h2>
            <p className="text-xs text-stone-secondary mt-1">
              Personalice la historia, fotografía y las métricas clave de Horacio Loria Propiedades.
            </p>
          </div>

          {/* Foto Institucional */}
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-2">
              Fotografía Institucional
            </label>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="w-36 h-44 bg-stone-tag border border-stone-border overflow-hidden shrink-0">
                {aboutPhoto ? (
                  <img src={aboutPhoto} alt="About Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[10px] text-stone-secondary">
                    Sin foto
                  </div>
                )}
              </div>

              <div className="flex-1 flex flex-col gap-3">
                <label className="cursor-pointer bg-charcoal hover:bg-bronze text-white text-xs uppercase tracking-wider font-medium px-4 py-2.5 transition-colors inline-flex items-center justify-center gap-2 self-start">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingAbout ? 'Subiendo...' : 'Subir Fotografía Institucional'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAboutUpload}
                    disabled={uploadingAbout}
                    className="hidden"
                  />
                </label>

                <input
                  type="url"
                  placeholder="O URL directa de imagen..."
                  value={aboutPhoto}
                  onChange={(e) => setAboutPhoto(e.target.value)}
                  className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
              Título Institucional *
            </label>
            <input
              type="text"
              required
              value={aboutTitle}
              onChange={(e) => setAboutTitle(e.target.value)}
              placeholder="Trayectoria, Rigor Profesional y Compromiso"
              className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none font-serif text-base"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
              Historia / Texto Descriptivo *
            </label>
            <textarea
              rows={5}
              required
              value={aboutText}
              onChange={(e) => setAboutText(e.target.value)}
              placeholder="Con más de 25 años de vocación continua..."
              className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-3 focus:outline-none leading-relaxed resize-y"
            />
          </div>

          {/* Editor de Métricas Visuales */}
          <div className="pt-4 border-t border-stone-border">
            <h3 className="text-xs uppercase tracking-[0.16em] font-semibold text-charcoal mb-3">
              Métricas Visibles en la Web
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {aboutMetrics.map((metric, idx) => (
                <div key={idx} className="bg-alabaster p-3 border border-stone-border flex gap-2">
                  <div className="w-1/3">
                    <label className="block text-[9px] uppercase text-stone-secondary mb-1">Valor</label>
                    <input
                      type="text"
                      value={metric.value}
                      onChange={(e) => handleMetricChange(idx, 'value', e.target.value)}
                      placeholder="+25"
                      className="w-full bg-surface border border-stone-border text-xs text-charcoal p-1.5 font-bold font-serif"
                    />
                  </div>
                  <div className="w-2/3">
                    <label className="block text-[9px] uppercase text-stone-secondary mb-1">Etiqueta</label>
                    <input
                      type="text"
                      value={metric.label}
                      onChange={(e) => handleMetricChange(idx, 'label', e.target.value)}
                      placeholder="Años de Trayectoria"
                      className="w-full bg-surface border border-stone-border text-xs text-charcoal p-1.5"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CONTENIDO PESTAÑA 4: CONTACTO Y WHATSAPP */}
      {activeTab === 'contact' && (
        <div className="bg-surface p-6 sm:p-8 border border-stone-border shadow-subtle flex flex-col gap-6">
          <div className="pb-3 border-b border-stone-border">
            <h2 className="text-xs uppercase tracking-[0.18em] font-semibold text-bronze">
              Canales de Contacto, WhatsApp y Ubicación de Oficina
            </h2>
            <p className="text-xs text-stone-secondary mt-1">
              Todos estos datos se reflejan de inmediato en botones de contacto, footer, header y páginas públicas.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                WhatsApp Visible *
              </label>
              <input
                type="text"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="2262 61-4161"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none"
              />
              <span className="text-[10px] text-stone-secondary mt-1 block">Formato que ve el usuario.</span>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                WhatsApp Número Link Internacional *
              </label>
              <input
                type="text"
                required
                value={whatsappLinkNumber}
                onChange={(e) => setWhatsappLinkNumber(e.target.value)}
                placeholder="5492262614161"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none font-mono"
              />
              <span className="text-[10px] text-stone-secondary mt-1 block">
                Formato wa.me sin espacios ni guiones (ej. 5492262614161).
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Teléfono Fijo de Oficina
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(02262) 42-5588"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Email de Contacto Oficial *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contacto@horacioloriapropiedades.com.ar"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Dirección Física de la Oficina *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Calle 4 N° 3943, Necochea, Provincia de Buenos Aires"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Horarios de Atención *
              </label>
              <input
                type="text"
                required
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder="De 9:00 a 16:00 hs"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-stone-border">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Perfil de Instagram
              </label>
              <input
                type="url"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="https://instagram.com/horacioloriapropiedades"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Página de Facebook
              </label>
              <input
                type="url"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                placeholder="https://facebook.com/horacioloriapropiedades"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* Botón flotante de guardar */}
      <div className="flex justify-end pt-4 border-t border-stone-border">
        <button
          onClick={() => handleSaveAll()}
          disabled={saving}
          className="bg-charcoal hover:bg-bronze text-white px-8 py-3 text-xs uppercase tracking-[0.18em] font-medium transition-colors shadow-subtle disabled:opacity-50"
        >
          {saving ? 'Guardando...' : 'Guardar Todo el Sitio'}
        </button>
      </div>
    </div>
  );
};
