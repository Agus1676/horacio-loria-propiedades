import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { propertiesApi, uploadApi } from '../../services/api';
import { Property, PropertyBooking, PropertyImage } from '../../types';
import { AvailabilityCalendar } from '../../components/common/AvailabilityCalendar';
import {
  ArrowLeft,
  Upload,
  Trash2,
  Star,
  CheckCircle2,
  Plus,
  Image as ImageIcon,
  MoveUp,
  MoveDown
} from 'lucide-react';

const COMMON_AMENITIES = [
  'Vista al mar',
  'Balcón terraza con parrilla',
  'Cochera cubierta',
  'Wi-Fi fibra óptica',
  'Aire acondicionado',
  'Smart TV',
  'Piscina con solárium',
  'Gran parque cercado',
  'Quincho con parrilla',
  'Lavarropas automático',
  'Ropa blanca opcional',
  'Acepta mascotas (Pet Friendly)',
  'A 1 cuadra de la playa',
  'Microondas y cafetera',
  'Vajilla completa',
  'Edificio con ascensor',
  'Calefacción',
  'Ducha exterior post-playa',
];

export const PropertyForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [zones, setZones] = useState<string[]>([]);

  // Datos del Formulario
  const [title, setTitle] = useState('');
  const [refCode, setRefCode] = useState('');
  const [operation, setOperation] = useState<'VENTA' | 'ALQUILER' | 'TEMPORARIO'>('TEMPORARIO');
  const [propertyType, setPropertyType] = useState('DEPARTAMENTO');
  const [currency, setCurrency] = useState<'USD' | 'ARS'>('USD');
  const [price, setPrice] = useState<string>('');
  const [consultPrice, setConsultPrice] = useState(false);
  const [expenses, setExpenses] = useState<string>('');

  const [address, setAddress] = useState('');
  const [zone, setZone] = useState('Villa Balnearia');
  const [city, setCity] = useState('Necochea');
  const [state, setState] = useState('Buenos Aires');

  const [totalSurface, setTotalSurface] = useState<string>('');
  const [coveredSurface, setCoveredSurface] = useState<string>('');
  const [rooms, setRooms] = useState<string>('');
  const [bedrooms, setBedrooms] = useState<string>('');
  const [bathrooms, setBathrooms] = useState<string>('');
  const [garages, setGarages] = useState<string>('');
  const [age, setAge] = useState<string>('');
  const [disposition, setDisposition] = useState('');
  const [floor, setFloor] = useState('');

  const [status, setStatus] = useState<'DISPONIBLE' | 'RESERVADO' | 'VENDIDO' | 'PAUSADO'>('DISPONIBLE');
  const [featured, setFeatured] = useState(false);
  const [description, setDescription] = useState('');

  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [customAmenity, setCustomAmenity] = useState('');

  // Galería de Imágenes y Videos
  const [images, setImages] = useState<{ id?: string; url: string; isMain: boolean; order: number }[]>([]);
  const [videos, setVideos] = useState<{ id?: string; url: string; title?: string; order: number }[]>([]);
  const [bookings, setBookings] = useState<PropertyBooking[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingVideos, setUploadingVideos] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [videoUrlInput, setVideoUrlInput] = useState('');

  useEffect(() => {
    propertiesApi.getZones().then(setZones).catch(console.error);

    if (isEditing && id) {
      setLoading(true);
      propertiesApi
        .getBySlugOrId(id)
        .then((prop) => {
          setTitle(prop.title);
          setRefCode(prop.refCode);
          setOperation(prop.operation);
          setPropertyType(prop.propertyType);
          setCurrency(prop.currency);
          setPrice(prop.price ? String(prop.price) : '');
          setConsultPrice(prop.consultPrice);
          setExpenses(prop.expenses ? String(prop.expenses) : '');
          setAddress(prop.address);
          setZone(prop.zone);
          setCity(prop.city);
          setState(prop.state);
          setTotalSurface(prop.totalSurface ? String(prop.totalSurface) : '');
          setCoveredSurface(prop.coveredSurface ? String(prop.coveredSurface) : '');
          setRooms(prop.rooms ? String(prop.rooms) : '');
          setBedrooms(prop.bedrooms ? String(prop.bedrooms) : '');
          setBathrooms(prop.bathrooms ? String(prop.bathrooms) : '');
          setGarages(prop.garages ? String(prop.garages) : '');
          setAge(prop.age !== null && prop.age !== undefined ? String(prop.age) : '');
          setDisposition(prop.disposition || '');
          setFloor(prop.floor || '');
          setStatus(prop.status);
          setFeatured(prop.featured);
          setDescription(prop.description);

          try {
            setSelectedAmenities(JSON.parse(prop.amenities || '[]'));
          } catch {
            setSelectedAmenities([]);
          }

          if (prop.images && prop.images.length > 0) {
            setImages(
              prop.images.map((img, idx) => ({
                id: img.id,
                url: img.url,
                isMain: img.isMain,
                order: img.order ?? idx,
              }))
            );
          }
          setBookings(prop.bookings || []);
          setVideos(
            (prop.videos || []).map((v, idx) => ({
              id: v.id,
              url: v.url,
              title: v.title || undefined,
              order: v.order ?? idx,
            }))
          );
        })
        .catch((err) => {
          console.error('Error al cargar propiedad:', err);
          alert('Error al cargar la propiedad.');
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEditing]);

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const handleAddCustomAmenity = () => {
    if (customAmenity.trim() && !selectedAmenities.includes(customAmenity.trim())) {
      setSelectedAmenities((prev) => [...prev, customAmenity.trim()]);
      setCustomAmenity('');
    }
  };

  // Subir archivos mediante el input file (Multer)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImages(true);
    try {
      const fileList = Array.from(files);
      const res = await uploadApi.multiple(fileList);
      const newImgs = res.files.map((f, i) => ({
        url: f.url,
        isMain: images.length === 0 && i === 0,
        order: images.length + i,
      }));
      setImages((prev) => [...prev, ...newImgs]);
    } catch (err) {
      console.error('Error al subir imágenes:', err);
      alert('Error al subir archivos.');
    } finally {
      setUploadingImages(false);
      e.target.value = '';
    }
  };

  // Agregar imagen mediante URL
  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setImages((prev) => [
      ...prev,
      {
        url: imageUrlInput.trim(),
        isMain: prev.length === 0,
        order: prev.length,
      },
    ]);
    setImageUrlInput('');
  };

  const handleSetMainImage = (index: number) => {
    setImages((prev) =>
      prev.map((img, i) => ({
        ...img,
        isMain: i === index,
      }))
    );
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => {
      const filtered = prev.filter((_, i) => i !== index);
      // Si borramos la principal y quedan fotos, marcamos la primera como principal
      if (filtered.length > 0 && !filtered.some((i) => i.isMain)) {
        filtered[0].isMain = true;
      }
      return filtered;
    });
  };

  const handleMoveImage = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    const reordered = [...images];
    const temp = reordered[index];
    reordered[index] = reordered[targetIndex];
    reordered[targetIndex] = temp;
    // Actualizar órdenes
    setImages(reordered.map((img, i) => ({ ...img, order: i })));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      title,
      refCode: refCode || undefined,
      operation,
      propertyType: propertyType as any,
      price: consultPrice ? null : price ? parseFloat(price) : null,
      currency,
      consultPrice,
      expenses: expenses ? parseFloat(expenses) : null,
      address,
      zone,
      city,
      state,
      totalSurface: totalSurface ? parseFloat(totalSurface) : null,
      coveredSurface: coveredSurface ? parseFloat(coveredSurface) : null,
      rooms: rooms ? parseInt(rooms, 10) : null,
      bedrooms: bedrooms ? parseInt(bedrooms, 10) : null,
      bathrooms: bathrooms ? parseInt(bathrooms, 10) : null,
      garages: garages ? parseInt(garages, 10) : null,
      age: age ? parseInt(age, 10) : null,
      disposition: disposition || null,
      floor: floor || null,
      status,
      featured,
      description,
      amenities: JSON.stringify(selectedAmenities),
      images: images as any,
      videos: videos as any,
    };

    try {
      if (isEditing && id) {
        await propertiesApi.update(id, payload);
      } else {
        await propertiesApi.create(payload);
      }
      navigate('/admin/propiedades');
    } catch (err: any) {
      console.error('Error al guardar propiedad:', err);
      alert(err.response?.data?.error || 'Error al guardar la propiedad.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="w-8 h-8 border-2 border-bronze border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <span className="text-xs text-stone-secondary uppercase tracking-wider">Cargando datos...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6 pb-16">
      {/* Encabezado */}
      <div className="flex items-center justify-between pb-4 border-b border-stone-border">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/propiedades"
            className="p-1.5 text-stone-secondary hover:text-charcoal transition-colors border border-stone-border bg-surface"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-bronze font-semibold">
              {isEditing ? 'Edición de Inmueble' : 'Alta de Inmueble'}
            </span>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-charcoal">
              {isEditing ? `Editar: ${title}` : 'Crear Nueva Propiedad'}
            </h1>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* BLOQUE 1: INFORMACIÓN BÁSICA Y VALORES */}
        <section className="bg-surface p-6 border border-stone-border shadow-subtle flex flex-col gap-4">
          <h2 className="text-xs uppercase tracking-[0.16em] font-semibold text-bronze pb-2 border-b border-stone-border">
            1. Datos Principales & Precios
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Título del Inmueble *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Exclusivo Semipiso con Vista al Mar"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Código de Referencia
              </label>
              <input
                type="text"
                value={refCode}
                onChange={(e) => setRefCode(e.target.value)}
                placeholder="Ej. HL-101 (auto si vacío)"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none focus:border-bronze font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Operación *
              </label>
              <select
                value={operation}
                onChange={(e) => setOperation(e.target.value as any)}
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none"
              >
                <option value="VENTA">Venta</option>
                <option value="ALQUILER">Alquiler</option>
                <option value="TEMPORARIO">Alquiler Temporario</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Tipo de Inmueble *
              </label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none"
              >
                <option value="DEPARTAMENTO">Departamento</option>
                <option value="CASA">Casa</option>
                <option value="CHALET">Chalet</option>
                <option value="LOTE">Lote / Terreno</option>
                <option value="LOCAL">Local Comercial</option>
                <option value="OFICINA">Oficina</option>
                <option value="CAMPO">Campo</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Moneda & Precio
              </label>
              <div className="flex gap-1">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as any)}
                  className="bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none"
                >
                  <option value="USD">USD</option>
                  <option value="ARS">ARS</option>
                </select>
                <input
                  type="number"
                  disabled={consultPrice}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0"
                  className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none disabled:opacity-40"
                />
              </div>
              <label className="flex items-center gap-2 mt-1.5 text-[10px] text-stone-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={consultPrice}
                  onChange={(e) => setConsultPrice(e.target.checked)}
                  className="rounded border-stone-border"
                />
                <span>Marcar como "Consultar precio"</span>
              </label>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Expensas (ARS)
              </label>
              <input
                type="number"
                value={expenses}
                onChange={(e) => setExpenses(e.target.value)}
                placeholder="0"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* BLOQUE 2: UBICACIÓN */}
        <section className="bg-surface p-6 border border-stone-border shadow-subtle flex flex-col gap-4">
          <h2 className="text-xs uppercase tracking-[0.16em] font-semibold text-bronze pb-2 border-b border-stone-border">
            2. Ubicación en Necochea / Quequén
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Dirección Completa *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ej. Calle 4 N° 3943 e/ 79 y 81"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Zona / Barrio *
              </label>
              <input
                type="text"
                required
                list="zones-list"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                placeholder="Ej. Villa Balnearia"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none"
              />
              <datalist id="zones-list">
                {zones.map((z) => (
                  <option key={z} value={z} />
                ))}
                <option value="Villa Balnearia" />
                <option value="Centro" />
                <option value="Parque Miguel Lillo" />
                <option value="Quequén" />
                <option value="Barrio Norte" />
                <option value="Bahía de los Vientos" />
              </datalist>
            </div>
          </div>
        </section>

        {/* BLOQUE 3: FICHA TÉCNICA */}
        <section className="bg-surface p-6 border border-stone-border shadow-subtle flex flex-col gap-4">
          <h2 className="text-xs uppercase tracking-[0.16em] font-semibold text-bronze pb-2 border-b border-stone-border">
            3. Especificaciones Técnicas
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Sup. Total (m²)
              </label>
              <input
                type="number"
                value={totalSurface}
                onChange={(e) => setTotalSurface(e.target.value)}
                placeholder="Ej. 120"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Sup. Cubierta (m²)
              </label>
              <input
                type="number"
                value={coveredSurface}
                onChange={(e) => setCoveredSurface(e.target.value)}
                placeholder="Ej. 95"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Ambientes
              </label>
              <input
                type="number"
                value={rooms}
                onChange={(e) => setRooms(e.target.value)}
                placeholder="Ej. 3"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Dormitorios
              </label>
              <input
                type="number"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                placeholder="Ej. 2"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Baños
              </label>
              <input
                type="number"
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                placeholder="Ej. 2"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Cocheras
              </label>
              <input
                type="number"
                value={garages}
                onChange={(e) => setGarages(e.target.value)}
                placeholder="Ej. 1"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Antigüedad (años)
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="0 = a estrenar"
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Disposición
              </label>
              <select
                value={disposition}
                onChange={(e) => setDisposition(e.target.value)}
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2"
              >
                <option value="">Indistinto</option>
                <option value="Frente">Frente</option>
                <option value="Contrafrente">Contrafrente</option>
                <option value="Lateral">Lateral</option>
              </select>
            </div>
          </div>
        </section>

        {/* BLOQUE 4: GESTOR DE GALERÍA DE IMÁGENES */}
        <section className="bg-surface p-6 border border-stone-border shadow-subtle flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-stone-border">
            <h2 className="text-xs uppercase tracking-[0.16em] font-semibold text-bronze">
              4. Galería Fotográfica ({images.length} fotos)
            </h2>
            <span className="text-[11px] text-stone-secondary">
              La foto marcada con estrella dorada es la portada principal.
            </span>
          </div>

          {/* Opciones de Carga: Archivo Local o URL */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-alabaster p-4 border border-stone-border">
            {/* Carga por Archivo (Multer) */}
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1.5">
                Subir desde su computadora (JPG, PNG, WEBP)
              </label>
              <label className="cursor-pointer bg-surface border border-dashed border-stone-border hover:border-bronze p-3 flex items-center justify-center gap-2 text-xs text-stone-secondary hover:text-charcoal transition-colors">
                <Upload className="w-4 h-4 text-bronze" />
                <span>{uploadingImages ? 'Subiendo archivos...' : 'Seleccionar fotos múltiples'}</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  disabled={uploadingImages}
                  className="hidden"
                />
              </label>
            </div>

            {/* Carga por URL directa */}
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1.5">
                O pegar URL de imagen externa
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className="w-full bg-surface border border-stone-border text-xs text-charcoal p-2 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="bg-charcoal text-white text-xs px-4 py-2 hover:bg-bronze transition-colors shrink-0"
                >
                  Agregar
                </button>
              </div>
            </div>
          </div>

          {/* Lista de Fotos Cargadas */}
          {images.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-2">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className={`relative group bg-stone-tag border-2 overflow-hidden aspect-[4/3] flex flex-col justify-between ${
                    img.isMain ? 'border-bronze shadow-card' : 'border-stone-border'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />

                  {/* Acciones flotantes */}
                  <div className="absolute top-1.5 right-1.5 flex items-center gap-1 bg-black/60 backdrop-blur-xs p-1">
                    <button
                      type="button"
                      onClick={() => handleSetMainImage(idx)}
                      className={`p-1 transition-colors ${
                        img.isMain ? 'text-amber-400' : 'text-white hover:text-amber-300'
                      }`}
                      title={img.isMain ? 'Foto de portada actual' : 'Establecer como portada'}
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="p-1 text-white hover:text-red-400 transition-colors"
                      title="Eliminar foto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Botones de Reordenar */}
                  <div className="absolute bottom-1.5 left-1.5 flex items-center gap-1 bg-black/60 backdrop-blur-xs p-1">
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => handleMoveImage(idx, 'up')}
                        className="text-white hover:text-bronze p-0.5"
                        title="Mover adelante"
                      >
                        <MoveUp className="w-3 h-3" />
                      </button>
                    )}
                    {idx < images.length - 1 && (
                      <button
                        type="button"
                        onClick={() => handleMoveImage(idx, 'down')}
                        className="text-white hover:text-bronze p-0.5"
                        title="Mover atrás"
                      >
                        <MoveDown className="w-3 h-3" />
                      </button>
                    )}
                    <span className="text-[10px] text-white px-1 font-mono">#{idx + 1}</span>
                  </div>

                  {img.isMain && (
                    <div className="absolute top-1.5 left-1.5 bg-bronze text-white text-[9px] uppercase tracking-wider px-1.5 py-0.5 font-semibold">
                      Portada
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-stone-secondary border border-dashed border-stone-border">
              No hay fotos cargadas aún. Suba archivos o pegue URLs para ilustrar la ficha.
            </div>
          )}

          {/* Videos de la Propiedad */}
          <div className="pt-4 mt-4 border-t border-stone-border space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-xs uppercase tracking-wider font-semibold text-charcoal">
                  Videos del Recorrido (Opcional)
                </h3>
                <p className="text-[11px] text-stone-secondary">Formatos soportados: MP4, WEBM, MOV (máx. 50MB).</p>
              </div>
              <label className="cursor-pointer bg-alabaster hover:bg-stone-border/30 border border-stone-border px-4 py-2 text-xs font-medium text-charcoal flex items-center gap-2 transition-colors self-start">
                <Upload className="w-3.5 h-3.5 text-bronze" />
                {uploadingVideos ? 'Subiendo video...' : 'Subir Video(s)'}
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  multiple
                  disabled={uploadingVideos}
                  onChange={async (e) => {
                    const files = e.target.files;
                    if (!files || files.length === 0) return;
                    setUploadingVideos(true);
                    try {
                      const res = await uploadApi.multiple(Array.from(files));
                      setVideos((prev) => [
                        ...prev,
                        ...res.files.map((f, idx) => ({
                          url: f.url,
                          order: prev.length + idx,
                        })),
                      ]);
                    } catch (err) {
                      console.error(err);
                      alert('Error al subir el video.');
                    } finally {
                      setUploadingVideos(false);
                      e.target.value = '';
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                placeholder="O pegá una URL directa de video (.mp4)..."
                value={videoUrlInput}
                onChange={(e) => setVideoUrlInput(e.target.value)}
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (!videoUrlInput.trim()) return;
                  setVideos((prev) => [...prev, { url: videoUrlInput.trim(), order: prev.length }]);
                  setVideoUrlInput('');
                }}
                className="bg-surface border border-stone-border hover:border-bronze text-charcoal text-xs px-4 py-2 shrink-0 font-medium"
              >
                + Añadir Video
              </button>
            </div>

            {videos.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {videos.map((vid, idx) => (
                  <div key={idx} className="relative border border-stone-border bg-black rounded overflow-hidden">
                    <video src={vid.url} controls preload="metadata" className="w-full aspect-video object-contain" />
                    <button
                      type="button"
                      onClick={() => setVideos((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded shadow hover:bg-red-700"
                      title="Eliminar video"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* BLOQUE 5: AMENITIES Y DESCRIPCIÓN */}
        <section className="bg-surface p-6 border border-stone-border shadow-subtle flex flex-col gap-4">
          <h2 className="text-xs uppercase tracking-[0.16em] font-semibold text-bronze pb-2 border-b border-stone-border">
            5. Amenities & Memoria Descriptiva
          </h2>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-2">
              Checklist de Características
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {COMMON_AMENITIES.map((amenity) => {
                const active = selectedAmenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`text-left p-2 border text-xs flex items-center gap-2 transition-colors ${
                      active
                        ? 'bg-alabaster border-bronze text-charcoal font-medium'
                        : 'bg-surface border-stone-border text-stone-secondary hover:border-charcoal'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-bronze' : 'text-stone-border'}`}
                    />
                    <span className="truncate">{amenity}</span>
                  </button>
                );
              })}
            </div>

            {/* Agregar Amenity personalizado */}
            <div className="flex gap-2 mt-3">
              <input
                type="text"
                placeholder="Otro amenity (ej. Lavadero, Quincho...)"
                value={customAmenity}
                onChange={(e) => setCustomAmenity(e.target.value)}
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomAmenity}
                className="bg-surface border border-stone-border hover:border-bronze text-charcoal text-xs px-4 py-2 shrink-0 font-medium"
              >
                + Añadir
              </button>
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1.5">
              Descripción Editorial Completa *
            </label>
            <textarea
              rows={6}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describa la propiedad con detalle de arquitectura, distribución, luminosidad y entorno..."
              className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-3 focus:outline-none focus:border-bronze leading-relaxed resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-stone-border">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-secondary font-medium mb-1">
                Estado de Publicación
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-alabaster border border-stone-border text-xs text-charcoal p-2.5 focus:outline-none font-medium"
              >
                <option value="DISPONIBLE">Disponible (Pública)</option>
                <option value="RESERVADO">Reservado</option>
                <option value="VENDIDO">Vendido</option>
                <option value="PAUSADO">Pausado (Oculta)</option>
              </select>
            </div>

            <div className="flex items-center pt-5">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 rounded text-bronze focus:ring-bronze"
                />
                <span className="text-xs uppercase tracking-wider text-charcoal font-semibold">
                  Destacar en la Portada (Home)
                </span>
              </label>
            </div>
          </div>
        </section>

        {isEditing && id && operation !== 'VENTA' && (
          <section className="bg-pure border border-stone-border p-6 space-y-4">
            <h2 className="text-xs uppercase tracking-widest text-bronze font-semibold border-b border-stone-border pb-2">
              Calendario de Disponibilidad (Verde = Disponible · Rojo = Reservado)
            </h2>
            <p className="text-xs text-stone-secondary">
              Marcá los rangos de fechas reservadas para que aparezcan en rojo en la ficha pública de la propiedad.
            </p>
            <AvailabilityCalendar
              bookings={bookings}
              propertyStatus={status}
              editable
              onAddBooking={async (data) => {
                const created = await propertiesApi.addBooking(id, data);
                setBookings((prev) =>
                  [...prev, created].sort((a, b) => a.startDate.localeCompare(b.startDate))
                );
              }}
              onRemoveBooking={async (bookingId) => {
                await propertiesApi.removeBooking(id, bookingId);
                setBookings((prev) => prev.filter((b) => b.id !== bookingId));
              }}
            />
          </section>
        )}

        {/* Botones de Envío */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-border">
          <Link
            to="/admin/propiedades"
            className="px-6 py-3 border border-stone-border text-xs uppercase tracking-wider font-medium text-stone-secondary hover:text-charcoal"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="bg-charcoal hover:bg-bronze text-white px-8 py-3 text-xs uppercase tracking-[0.18em] font-medium transition-colors disabled:opacity-50 shadow-subtle"
          >
            {submitting ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Publicar Propiedad'}
          </button>
        </div>
      </form>
    </div>
  );
};
