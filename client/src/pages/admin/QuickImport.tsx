import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Upload,
  CheckCircle2,
  Trash2,
  ArrowUp,
  ArrowDown,
  FileArchive,
  ClipboardPaste,
  ImagePlus,
  Loader2,
  GitMerge,
} from 'lucide-react';
import {
  ParsedPropertyDraft,
  ParseZipResult,
  compressImage,
  extractPropertyFields,
  parseWhatsAppZip,
} from '../../lib/whatsappParser';
import { propertiesApi, uploadApi } from '../../services/api';

const ZONES = ['Villa Balnearia', 'Parque Miguel Lillo', 'Quequén', 'Centro', 'Barrio Norte', 'Costa Bonita'];

export const QuickImport: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'zip' | 'paste'>('zip');

  // Estado Modo 1: Importación desde ZIP de WhatsApp
  const [drafts, setDrafts] = useState<ParsedPropertyDraft[]>([]);
  const [zipStats, setZipStats] = useState<ParseZipResult['stats'] | null>(null);
  const [parsingZip, setParsingZip] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [publishedCount, setPublishedCount] = useState<number | null>(null);

  // Estado Modo 2: Carga rápida 1x1 (Pegar texto + Soltar fotos)
  const [pasteRaw, setPasteRaw] = useState('');
  const [pasteDraft, setPasteDraft] = useState<ParsedPropertyDraft>(() => ({
    id: 'single-1',
    selected: true,
    rawText: '',
    title: '',
    operation: 'TEMPORARIO',
    propertyType: 'DEPARTAMENTO',
    price: '',
    currency: 'ARS',
    consultPrice: true,
    zone: 'Villa Balnearia',
    address: '',
    rooms: '',
    bedrooms: '',
    bathrooms: '1',
    garages: '0',
    disposition: '',
    description: '',
    amenities: [],
    images: [],
  }));
  const [savingSingle, setSavingSingle] = useState(false);
  const [singleSavedTotal, setSingleSavedTotal] = useState(0);

  const handleZipSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsingZip(true);
    setPublishedCount(null);
    try {
      const { drafts: parsed, stats } = await parseWhatsAppZip(file);
      setDrafts(parsed);
      setZipStats(stats);
      if (parsed.length === 0) {
        alert('No se detectaron mensajes con propiedades en ese archivo. Verificá que sea el .zip exportado de WhatsApp.');
      }
    } catch (err) {
      console.error(err);
      alert('Error al leer el archivo .zip. Asegurate de exportarlo desde WhatsApp con "Incluir archivos".');
    } finally {
      setParsingZip(false);
      e.target.value = '';
    }
  };

  const mergeWithPrevious = (idx: number) => {
    if (idx <= 0) return;
    setDrafts((prev) => {
      const copy = [...prev];
      const upper = copy[idx - 1];
      const current = copy[idx];
      const combinedText = [upper.description, current.description]
        .filter((t) => t && !/^Propiedad importada \d+$/.test(t))
        .join('\n')
        .trim();
      const reExtracted = combinedText ? extractPropertyFields(combinedText) : null;
      copy[idx - 1] = {
        ...upper,
        ...(reExtracted || {}),
        images: [...upper.images, ...current.images],
      };
      copy.splice(idx, 1);
      return copy;
    });
  };

  const updateDraft = (id: string, patch: Partial<ParsedPropertyDraft>) => {
    setDrafts((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const removePhotoFromDraft = (draftId: string, imgId: string) => {
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === draftId ? { ...d, images: d.images.filter((im) => im.id !== imgId) } : d
      )
    );
  };

  const movePhotoBetweenDrafts = (fromIdx: number, toIdx: number, imgId: string) => {
    setDrafts((prev) => {
      if (toIdx < 0 || toIdx >= prev.length) return prev;
      const copy = prev.map((d) => ({ ...d, images: [...d.images] }));
      const imgIndex = copy[fromIdx].images.findIndex((i) => i.id === imgId);
      if (imgIndex === -1) return prev;
      const [moved] = copy[fromIdx].images.splice(imgIndex, 1);
      copy[toIdx].images.push(moved);
      return copy;
    });
  };

  const addPhotosToDraft = (draftId: string, files: FileList | null) => {
    if (!files) return;
    const added = Array.from(files).map((f, i) => ({
      id: `manual-${Date.now()}-${i}`,
      file: f,
      previewUrl: URL.createObjectURL(f),
    }));
    setDrafts((prev) =>
      prev.map((d) => (d.id === draftId ? { ...d, images: [...d.images, ...added] } : d))
    );
  };

  const saveOneDraft = async (draft: ParsedPropertyDraft, indexOffset: number) => {
    let uploadedUrls: { url: string; isMain: boolean; order: number }[] = [];
    if (draft.images.length > 0) {
      const compressed = await Promise.all(draft.images.map((im) => compressImage(im.file)));
      const res = await uploadApi.multiple(compressed);
      uploadedUrls = res.files.map((f, i) => ({
        url: f.url,
        isMain: i === 0,
        order: i,
      }));
    }

    const numericPrice = draft.price ? parseFloat(draft.price) : null;
    await propertiesApi.create({
      title: draft.title || `${draft.propertyType} en ${draft.zone}`,
      refCode: `HL-${Math.floor(200 + Date.now() % 800 + indexOffset)}`,
      operation: draft.operation,
      propertyType: draft.propertyType,
      price: draft.consultPrice ? null : numericPrice,
      currency: draft.currency,
      consultPrice: draft.consultPrice || !numericPrice,
      address: draft.address || `${draft.zone}, Necochea`,
      zone: draft.zone,
      city: 'Necochea',
      state: 'Buenos Aires',
      rooms: draft.rooms ? parseInt(draft.rooms, 10) : undefined,
      bedrooms: draft.bedrooms ? parseInt(draft.bedrooms, 10) : undefined,
      bathrooms: draft.bathrooms ? parseInt(draft.bathrooms, 10) : 1,
      garages: draft.garages ? parseInt(draft.garages, 10) : 0,
      disposition: draft.disposition || undefined,
      status: 'DISPONIBLE',
      featured: true,
      description: draft.description || draft.title,
      amenities: JSON.stringify(draft.amenities),
      images: uploadedUrls as any,
    });
  };

  const handlePublishSelected = async () => {
    const selected = drafts.filter((d) => d.selected);
    if (selected.length === 0) return;

    setPublishing(true);
    setProgress({ done: 0, total: selected.length });
    let ok = 0;

    for (let i = 0; i < selected.length; i++) {
      try {
        await saveOneDraft(selected[i], i);
        ok++;
      } catch (err) {
        console.error(`Error al publicar "${selected[i].title}":`, err);
      }
      setProgress({ done: i + 1, total: selected.length });
    }

    setPublishing(false);
    setPublishedCount(ok);
    setDrafts((prev) => prev.filter((d) => !d.selected));
  };

  // Manejadores Modo 2: Pegar texto + Soltar fotos
  const handlePasteTextChange = (val: string) => {
    setPasteRaw(val);
    const extracted = extractPropertyFields(val);
    setPasteDraft((prev) => ({
      ...prev,
      ...extracted,
    }));
  };

  const handleSingleFiles = (files: FileList | null) => {
    if (!files) return;
    const added = Array.from(files).map((f, i) => ({
      id: `single-${Date.now()}-${i}`,
      file: f,
      previewUrl: URL.createObjectURL(f),
    }));
    setPasteDraft((prev) => ({ ...prev, images: [...prev.images, ...added] }));
  };

  const handleSaveSingleAndNext = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteDraft.title.trim()) {
      alert('Completá al menos el título de la propiedad.');
      return;
    }
    setSavingSingle(true);
    try {
      await saveOneDraft(pasteDraft, singleSavedTotal);
      setSingleSavedTotal((n) => n + 1);
      setPasteRaw('');
      setPasteDraft({
        id: `single-${Date.now()}`,
        selected: true,
        rawText: '',
        title: '',
        operation: 'TEMPORARIO',
        propertyType: 'DEPARTAMENTO',
        price: '',
        currency: 'ARS',
        consultPrice: true,
        zone: 'Villa Balnearia',
        address: '',
        rooms: '',
        bedrooms: '',
        bathrooms: '1',
        garages: '0',
        disposition: '',
        description: '',
        amenities: [],
        images: [],
      });
    } catch (err) {
      console.error(err);
      alert('No se pudo guardar la propiedad.');
    } finally {
      setSavingSingle(false);
    }
  };

  const selectedCount = drafts.filter((d) => d.selected).length;

  return (
    <div className="space-y-6 pb-12">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-border pb-5">
        <div>
          <Link
            to="/admin/propiedades"
            className="inline-flex items-center gap-1.5 text-xs text-stone-secondary hover:text-charcoal mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al listado de propiedades</span>
          </Link>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
            Carga Rápida desde WhatsApp
          </h1>
          <p className="text-xs sm:text-sm text-stone-secondary mt-1">
            Subí decenas de propiedades en minutos: importá el chat exportado o pegá cada mensaje y arrastrá sus fotos.
          </p>
        </div>
      </div>

      {/* Selector de Modo */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('zip')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border transition-colors ${
            tab === 'zip'
              ? 'bg-charcoal text-white border-charcoal'
              : 'bg-white text-stone-secondary border-stone-border hover:text-charcoal'
          }`}
        >
          <FileArchive className="w-4 h-4" />
          <span>1. Importar Chat Exportado (.zip)</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('paste')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border transition-colors ${
            tab === 'paste'
              ? 'bg-charcoal text-white border-charcoal'
              : 'bg-white text-stone-secondary border-stone-border hover:text-charcoal'
          }`}
        >
          <ClipboardPaste className="w-4 h-4" />
          <span>2. Carga Rápida (Pegar Texto + Fotos)</span>
        </button>
      </div>

      {/* MODO 1: IMPORTAR DESDE ZIP DE WHATSAPP */}
      {tab === 'zip' && (
        <div className="space-y-6">
          <div className="bg-white border border-stone-border p-6 shadow-subtle">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-2">
                <h2 className="font-serif text-lg font-bold text-charcoal">
                  ¿Cómo exportar el chat desde WhatsApp?
                </h2>
                <ol className="text-xs text-stone-secondary space-y-1.5 list-decimal list-inside">
                  <li>Abrí el chat en tu celular con Horacio o quien te pasó las propiedades.</li>
                  <li>Tocá <strong>⋮ → Más → Exportar chat → Incluir archivos</strong>.</li>
                  <li>Subí ese archivo <strong>.zip</strong> acá. El sistema agrupa fotos y textos aunque haya mandado primero el texto o primero las fotos.</li>
                </ol>
              </div>

              <div className="lg:col-span-5">
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-bronze/50 hover:border-bronze bg-alabaster/60 p-6 cursor-pointer transition-colors text-center">
                  {parsingZip ? (
                    <>
                      <Loader2 className="w-7 h-7 text-bronze animate-spin mb-2" />
                      <span className="text-xs font-semibold text-charcoal">Procesando chat y fotos...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-7 h-7 text-bronze mb-2" />
                      <span className="text-xs font-semibold text-charcoal">
                        Seleccionar archivo .zip de WhatsApp
                      </span>
                      <span className="text-[11px] text-stone-secondary mt-1">
                        Comprime las fotos automáticamente al publicar
                      </span>
                    </>
                  )}
                  <input type="file" accept=".zip" onChange={handleZipSelect} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          {publishedCount !== null && (
            <div className="bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-sm text-emerald-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>
                  Se publicaron <strong>{publishedCount}</strong> propiedades correctamente con sus fotos comprimidas.
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/admin/propiedades')}
                className="px-4 py-2 bg-charcoal text-white text-xs font-semibold uppercase tracking-wider"
              >
                Ir al listado
              </button>
            </div>
          )}

          {drafts.length > 0 && (
            <div className="space-y-4">
              <div className="bg-charcoal text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sticky top-16 z-20 shadow-md">
                <div>
                  <p className="text-xs uppercase tracking-wider text-bronze-light font-semibold">
                    Revisión previa
                  </p>
                  <p className="text-sm font-medium">
                    {selectedCount} de {drafts.length} propiedades listas para publicar
                  </p>
                  {zipStats && (
                    <p className="text-[11px] text-stone-light mt-0.5">
                      {zipStats.parsedMessages} mensajes leídos · {zipStats.matchedImages} de {zipStats.totalImagesInZip} fotos vinculadas
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={publishing || selectedCount === 0}
                  onClick={handlePublishSelected}
                  className="bg-bronze hover:bg-bronze-dark disabled:opacity-50 text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
                >
                  {publishing && progress ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Subiendo {progress.done} / {progress.total}...</span>
                    </>
                  ) : (
                    <span>Publicar {selectedCount} seleccionadas</span>
                  )}
                </button>
              </div>

              {drafts.map((d, idx) => (
                <div
                  key={d.id}
                  className={`bg-white border p-5 transition-opacity ${
                    d.selected ? 'border-stone-border shadow-subtle' : 'border-stone-border/50 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-stone-border">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={d.selected}
                        onChange={(e) => updateDraft(d.id, { selected: e.target.checked })}
                        className="w-4 h-4 accent-bronze"
                      />
                      <span className="text-xs font-mono font-semibold text-charcoal">
                        #{idx + 1} · {d.images.length} {d.images.length === 1 ? 'foto' : 'fotos'}
                        {d.timestampLabel ? ` · ${d.timestampLabel}` : ''}
                      </span>
                    </label>

                    <div className="flex items-center gap-3">
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => mergeWithPrevious(idx)}
                          className="text-xs text-charcoal hover:text-bronze inline-flex items-center gap-1 border border-stone-border px-2.5 py-1 bg-alabaster"
                        >
                          <GitMerge className="w-3.5 h-3.5" /> Unir con la de arriba
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDrafts((prev) => prev.filter((x) => x.id !== d.id))}
                        className="text-xs text-red-600 hover:text-red-800 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Descartar
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    {/* Fotos agrupadas */}
                    <div className="lg:col-span-5 space-y-2">
                      <div className="grid grid-cols-3 gap-2">
                        {d.images.map((im) => (
                          <div key={im.id} className="relative aspect-[4/3] bg-stone-tag border border-stone-border overflow-hidden group">
                            <img src={im.previewUrl} alt="" className="w-full h-full object-cover" />
                            <div className="absolute inset-x-0 bottom-0 bg-black/70 flex items-center justify-around py-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {idx > 0 && (
                                <button
                                  type="button"
                                  title="Mover a la propiedad anterior"
                                  onClick={() => movePhotoBetweenDrafts(idx, idx - 1, im.id)}
                                  className="text-white hover:text-bronze-light p-0.5"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {idx < drafts.length - 1 && (
                                <button
                                  type="button"
                                  title="Mover a la propiedad siguiente"
                                  onClick={() => movePhotoBetweenDrafts(idx, idx + 1, im.id)}
                                  className="text-white hover:text-bronze-light p-0.5"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                title="Quitar foto"
                                onClick={() => removePhotoFromDraft(d.id, im.id)}
                                className="text-red-300 hover:text-red-500 p-0.5"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                        <label className="aspect-[4/3] border border-dashed border-stone-border hover:border-bronze flex flex-col items-center justify-center cursor-pointer text-[11px] text-stone-secondary">
                          <ImagePlus className="w-4 h-4 mb-1" />
                          <span>+ Fotos</span>
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={(e) => addPhotosToDraft(d.id, e.target.files)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Campos editables */}
                    <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="sm:col-span-3">
                        <label className="block text-[10px] uppercase text-stone-secondary mb-1">Título</label>
                        <input
                          value={d.title}
                          onChange={(e) => updateDraft(d.id, { title: e.target.value })}
                          className="w-full border border-stone-border bg-alabaster px-2.5 py-2"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase text-stone-secondary mb-1">Tipo</label>
                        <select
                          value={d.propertyType}
                          onChange={(e) => updateDraft(d.id, { propertyType: e.target.value as any })}
                          className="w-full border border-stone-border bg-alabaster px-2 py-2"
                        >
                          <option value="DEPARTAMENTO">Departamento</option>
                          <option value="CASA">Casa</option>
                          <option value="CHALET">Chalet</option>
                          <option value="LOTE">Lote</option>
                          <option value="LOCAL">Local</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase text-stone-secondary mb-1">Zona</label>
                        <select
                          value={d.zone}
                          onChange={(e) => updateDraft(d.id, { zone: e.target.value })}
                          className="w-full border border-stone-border bg-alabaster px-2 py-2"
                        >
                          {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase text-stone-secondary mb-1">Operación</label>
                        <select
                          value={d.operation}
                          onChange={(e) => updateDraft(d.id, { operation: e.target.value as any })}
                          className="w-full border border-stone-border bg-alabaster px-2 py-2"
                        >
                          <option value="TEMPORARIO">Alquiler Temporal</option>
                          <option value="VENTA">Venta</option>
                          <option value="ALQUILER">Alquiler</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase text-stone-secondary mb-1">Moneda</label>
                        <select
                          value={d.currency}
                          onChange={(e) => updateDraft(d.id, { currency: e.target.value as any })}
                          className="w-full border border-stone-border bg-alabaster px-2 py-2"
                        >
                          <option value="ARS">ARS ($)</option>
                          <option value="USD">USD (u$s)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase text-stone-secondary mb-1">Tarifa / Precio</label>
                        <input
                          type="number"
                          placeholder="Consultar"
                          value={d.price}
                          onChange={(e) =>
                            updateDraft(d.id, { price: e.target.value, consultPrice: !e.target.value })
                          }
                          className="w-full border border-stone-border bg-alabaster px-2.5 py-2"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase text-stone-secondary mb-1">Dormitorios</label>
                        <input
                          type="number"
                          value={d.bedrooms}
                          onChange={(e) => updateDraft(d.id, { bedrooms: e.target.value })}
                          className="w-full border border-stone-border bg-alabaster px-2.5 py-2"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[10px] uppercase text-stone-secondary mb-1">Descripción (texto detectado)</label>
                        <textarea
                          rows={2}
                          value={d.description}
                          onChange={(e) => updateDraft(d.id, { description: e.target.value })}
                          className="w-full border border-stone-border bg-alabaster px-2.5 py-2 resize-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODO 2: CARGA RÁPIDA (PEGAR TEXTO + SOLTAR FOTOS) */}
      {tab === 'paste' && (
        <form onSubmit={handleSaveSingleAndNext} className="bg-white border border-stone-border p-6 shadow-subtle space-y-6">
          {singleSavedTotal > 0 && (
            <div className="bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 flex items-center justify-between">
              <span>Llevás <strong>{singleSavedTotal}</strong> {singleSavedTotal === 1 ? 'propiedad cargada' : 'propiedades cargadas'} en esta sesión.</span>
              <Link to="/admin/propiedades" className="underline font-semibold">Ver todas</Link>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-2">
                1. Pegá acá el mensaje de WhatsApp
              </label>
              <textarea
                rows={6}
                value={pasteRaw}
                onChange={(e) => handlePasteTextChange(e.target.value)}
                placeholder="Ej: Depto 2 ambientes en Villa Balnearia, Calle 4 N° 3890, para 4 personas, cochera, wifi, $85.000 por noche..."
                className="w-full border border-stone-border bg-alabaster p-3 text-xs focus:outline-none focus:border-bronze"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-2">
                2. Seleccioná o arrastrá las fotos de esa propiedad
              </label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-stone-border hover:border-bronze bg-alabaster p-5 cursor-pointer text-center mb-3">
                <ImagePlus className="w-6 h-6 text-bronze mb-1.5" />
                <span className="text-xs font-medium text-charcoal">Elegir fotos ({pasteDraft.images.length} cargadas)</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleSingleFiles(e.target.files)}
                  className="hidden"
                />
              </label>

              {pasteDraft.images.length > 0 && (
                <div className="grid grid-cols-4 gap-2">
                  {pasteDraft.images.map((im) => (
                    <div key={im.id} className="relative aspect-[4/3] border border-stone-border overflow-hidden group">
                      <img src={im.previewUrl} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setPasteDraft((p) => ({ ...p, images: p.images.filter((x) => x.id !== im.id) }))
                        }
                        className="absolute top-1 right-1 bg-black/70 text-white p-1 opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-stone-border grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="block text-[10px] uppercase text-stone-secondary mb-1">Título autocompletado *</label>
              <input
                required
                value={pasteDraft.title}
                onChange={(e) => setPasteDraft((p) => ({ ...p, title: e.target.value }))}
                className="w-full border border-stone-border bg-alabaster px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-stone-secondary mb-1">Tipo</label>
              <select
                value={pasteDraft.propertyType}
                onChange={(e) => setPasteDraft((p) => ({ ...p, propertyType: e.target.value as any }))}
                className="w-full border border-stone-border bg-alabaster px-2.5 py-2"
              >
                <option value="DEPARTAMENTO">Departamento</option>
                <option value="CASA">Casa</option>
                <option value="CHALET">Chalet</option>
                <option value="LOTE">Lote</option>
                <option value="LOCAL">Local</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase text-stone-secondary mb-1">Zona</label>
              <select
                value={pasteDraft.zone}
                onChange={(e) => setPasteDraft((p) => ({ ...p, zone: e.target.value }))}
                className="w-full border border-stone-border bg-alabaster px-2.5 py-2"
              >
                {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase text-stone-secondary mb-1">Moneda</label>
              <select
                value={pasteDraft.currency}
                onChange={(e) => setPasteDraft((p) => ({ ...p, currency: e.target.value as any }))}
                className="w-full border border-stone-border bg-alabaster px-2.5 py-2"
              >
                <option value="ARS">ARS ($)</option>
                <option value="USD">USD (u$s)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase text-stone-secondary mb-1">Tarifa / Precio</label>
              <input
                type="number"
                placeholder="Consultar"
                value={pasteDraft.price}
                onChange={(e) =>
                  setPasteDraft((p) => ({ ...p, price: e.target.value, consultPrice: !e.target.value }))
                }
                className="w-full border border-stone-border bg-alabaster px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-stone-secondary mb-1">Dormitorios</label>
              <input
                type="number"
                value={pasteDraft.bedrooms}
                onChange={(e) => setPasteDraft((p) => ({ ...p, bedrooms: e.target.value }))}
                className="w-full border border-stone-border bg-alabaster px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-stone-secondary mb-1">Capacidad / Ubicación</label>
              <input
                value={pasteDraft.disposition}
                placeholder="Ej. Hasta 4 huéspedes"
                onChange={(e) => setPasteDraft((p) => ({ ...p, disposition: e.target.value }))}
                className="w-full border border-stone-border bg-alabaster px-3 py-2"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSingle}
              className="bg-charcoal hover:bg-bronze text-white px-6 py-3 text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              {savingSingle && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{savingSingle ? 'Guardando...' : 'Guardar y cargar la siguiente'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
