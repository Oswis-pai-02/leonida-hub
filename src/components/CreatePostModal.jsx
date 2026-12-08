import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ImagePlus,
  Link2,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  DIFFICULTIES,
  REGIONS,
  getCategoryMeta,
  getRegionMeta,
} from '../constants/gameData';
import {
  compressImageFile,
  createLeonidaPlaceholder,
  formatFileSize,
} from '../utils/imageUtils';
import MiniMapPicker from './MiniMapPicker';

export default function CreatePostModal({
  defaultAuthorName,
  authUser,
  onSignInWithGoogle,
  onCreatePost,
  onClose,
}) {
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState(authUser?.name || defaultAuthorName || '');
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [region, setRegion] = useState(REGIONS[0].id);
  const [difficulty, setDifficulty] = useState('Medio');
  const [coordinates, setCoordinates] = useState('');
  const [mapCoords, setMapCoords] = useState(() => {
    const initial = getRegionMeta(REGIONS[0].id)?.mapPos;
    return initial ? { mapX: initial.x, mapY: initial.y } : { mapX: null, mapY: null };
  });
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [isSpoiler, setIsSpoiler] = useState(false);

  const [imageMode, setImageMode] = useState('upload'); // 'upload' | 'url'
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [compressionInfo, setCompressionInfo] = useState(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStage, setSubmitStage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, isSubmitting]);

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleFileSelected = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMessage(
        'Por favor selecciona un archivo de imagen válido (JPG, PNG, WebP).'
      );
      return;
    }

    setErrorMessage('');
    setIsCompressing(true);
    try {
      const result = await compressImageFile(file, 1280, 0.8);
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
      setSelectedFile(result.file);
      setImagePreview(URL.createObjectURL(result.file));
      setCompressionInfo({
        originalSize: result.originalSize,
        compressedSize: result.compressedSize,
        width: result.width,
        height: result.height,
        format: result.format,
      });
    } catch (err) {
      setErrorMessage(err?.message || 'No se pudo optimizar la imagen.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleRemoveFile = () => {
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setSelectedFile(null);
    setImagePreview('');
    setCompressionInfo(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelected(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!title.trim() || !description.trim()) {
      setErrorMessage('El título y la descripción son obligatorios.');
      return;
    }

    const catMeta = getCategoryMeta(category);
    const hasLocalFile = imageMode === 'upload' && Boolean(selectedFile);
    const fallbackUrl =
      imageMode === 'url' && imageUrlInput.trim()
        ? imageUrlInput.trim()
        : createLeonidaPlaceholder(title, region, catMeta.color);

    setIsSubmitting(true);
    setSubmitStage(
      hasLocalFile
        ? 'Subiendo imagen a Supabase Storage...'
        : 'Guardando hallazgo en Supabase...'
    );

    try {
      await onCreatePost({
        title: title.trim(),
        author: authUser?.name || author.trim() || 'Explorador_VC',
        authorAvatar: authUser?.avatarUrl || '',
        userId: authUser?.id || null,
        category,
        region,
        difficulty,
        coordinates: coordinates.trim(),
        mapX: mapCoords.mapX,
        mapY: mapCoords.mapY,
        description: description.trim(),
        instructions: instructions.trim() || description.trim(),
        isSpoiler,
        imageFile: hasLocalFile ? selectedFile : null,
        imageUrl: hasLocalFile ? '' : fallbackUrl,
      });
      onClose();
    } catch (err) {
      setErrorMessage(
        err?.message || 'Ocurrió un error al publicar en Supabase.'
      );
    } finally {
      setIsSubmitting(false);
      setSubmitStage('');
    }
  };

  return (
    <div
      onClick={() => !isSubmitting && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06050c]/85 p-3 backdrop-blur-md sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-modal-title"
        className="glass-panel relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_40px_rgba(0,240,255,0.16)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff2a85] to-[#ff7b00] text-white shadow-[0_0_16px_rgba(255,42,133,0.45)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="create-modal-title"
                className="font-display text-lg font-extrabold text-white sm:text-xl"
              >
                Compartir Nuevo Hallazgo
              </h2>
              <p className="text-xs text-slate-400">
                Se guardará en la base de datos en la nube de Leonida Hub
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Cerrar formulario"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-[#ff2a85]/50 hover:text-white disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body or Google Auth Gate */}
        {!authUser ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#00f0ff]/40 bg-[#00f0ff]/12 text-[#00f0ff] shadow-[0_0_24px_rgba(0,240,255,0.2)]">
              <Sparkles className="h-7 w-7" />
            </div>
            <h3 className="font-display text-xl font-extrabold text-white">
              Inicia sesión con Google para comentar o aportar ubicaciones
            </h3>
            <p className="mt-2 max-w-md text-sm text-slate-300">
              Para mantener la base de datos de Leonida verificada y libre de
              spam, necesitas tu cuenta de Google antes de publicar un hallazgo.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onSignInWithGoogle}
                className="sunset-btn flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white"
              >
                <span>Entrar con Google</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:text-white"
              >
                Seguir explorando
              </button>
            </div>
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-6">
          {errorMessage && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/45 bg-rose-500/15 px-3.5 py-3 text-xs font-medium text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Image Uploader */}
          <div className="mb-5">
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                Captura o Foto del Hallazgo
              </label>
              <div className="flex rounded-lg border border-white/10 bg-[#0b0a14] p-0.5 text-[11px]">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setImageMode('upload')}
                  className={`flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition-colors ${
                    imageMode === 'upload'
                      ? 'bg-[#ff2a85]/25 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Upload className="h-3 w-3" />
                  Subir archivo
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setImageMode('url')}
                  className={`flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition-colors ${
                    imageMode === 'url'
                      ? 'bg-[#00f0ff]/20 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Link2 className="h-3 w-3" />
                  URL de imagen
                </button>
              </div>
            </div>

            {imageMode === 'upload' ? (
              imagePreview ? (
                <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0b0a14]">
                  <img
                    src={imagePreview}
                    alt="Vista previa"
                    className="aspect-[16/9] max-h-56 w-full object-cover"
                  />
                  {compressionInfo && (
                    <div className="absolute bottom-2.5 left-2.5 rounded-lg border border-[#00f0ff]/35 bg-[#0b0a14]/85 px-2.5 py-1 text-[11px] font-medium text-[#8cf8ff] backdrop-blur-md">
                      Optimizada ({compressionInfo.format} · {compressionInfo.width}×{compressionInfo.height}):{' '}
                      <span className="text-slate-400 line-through">
                        {formatFileSize(compressionInfo.originalSize)}
                      </span>{' '}
                      → <strong className="text-white">{formatFileSize(compressionInfo.compressedSize)}</strong>
                    </div>
                  )}
                  {!isSubmitting && (
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="absolute top-3 right-3 flex cursor-pointer items-center gap-1 rounded-xl border border-rose-500/40 bg-[#0b0a14]/85 px-3 py-1.5 text-xs font-semibold text-rose-300 backdrop-blur-md hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Quitar
                    </button>
                  )}
                  {isSubmitting && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b0a14]/75 backdrop-blur-xs">
                      <Loader2 className="h-7 w-7 animate-spin text-[#00f0ff]" />
                      <p className="mt-2 text-xs font-semibold text-white">
                        {submitStage}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => !isSubmitting && fileInputRef.current?.click()}
                  className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-[#0b0a14]/65 px-4 py-7 text-center transition-colors hover:border-[#00f0ff]/50 hover:bg-[#00f0ff]/[0.04]"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    disabled={isSubmitting}
                    onChange={(e) => handleFileSelected(e.target.files?.[0])}
                    className="hidden"
                  />
                  <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl border border-[#00f0ff]/30 bg-[#00f0ff]/10 text-[#00f0ff]">
                    {isCompressing ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <ImagePlus className="h-5 w-5" />
                    )}
                  </div>
                  <p className="text-sm font-semibold text-white">
                    {isCompressing
                      ? 'Redimensionando y comprimiendo imagen...'
                      : 'Haz clic o arrastra tu captura aquí'}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Se optimiza automáticamente (máx. 1280px, WebP/JPEG) antes de subir al bucket{' '}
                    <code className="text-[#00f0ff]">post-images</code>
                  </p>
                </div>
              )
            ) : (
              <div>
                <input
                  type="url"
                  disabled={isSubmitting}
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="https://ejemplo.com/captura-vice-city.jpg"
                  className="w-full rounded-xl border border-white/10 bg-[#0b0a14]/85 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#00f0ff]/60 focus:outline-none"
                />
                {imageUrlInput.trim() && (
                  <div className="mt-2.5 overflow-hidden rounded-xl border border-white/10">
                    <img
                      src={imageUrlInput}
                      alt="Vista previa URL"
                      className="aspect-[16/9] max-h-48 w-full object-cover"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Title & Author */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-300 uppercase">
                Título del Hallazgo *
              </label>
              <input
                type="text"
                disabled={isSubmitting}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Caja fuerte oculta en el hotel de Ocean Beach"
                required
                maxLength={110}
                className="w-full rounded-xl border border-white/10 bg-[#0b0a14]/85 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#ff2a85]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-300 uppercase">
                {authUser ? 'Cuenta Google' : 'Tu Apodo (Invitado)'}
              </label>
              <input
                type="text"
                disabled={isSubmitting || Boolean(authUser)}
                value={authUser ? authUser.name : author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Ej. ViceRunner"
                maxLength={28}
                className="w-full rounded-xl border border-white/10 bg-[#0b0a14]/85 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#00f0ff]/60 focus:outline-none disabled:border-[#00f0ff]/35 disabled:text-[#8cf8ff]"
              />
            </div>
          </div>

          {/* Category, Region & Difficulty */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-300 uppercase">
                Categoría *
              </label>
              <select
                disabled={isSubmitting}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full cursor-pointer rounded-xl border border-white/10 bg-[#0b0a14]/90 px-3 py-2.5 text-sm text-white focus:border-[#ff2a85]/60 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-300 uppercase">
                Región de Leonida *
              </label>
              <select
                disabled={isSubmitting}
                value={region}
                onChange={(e) => {
                  const nextRegion = e.target.value;
                  setRegion(nextRegion);
                  const regPos = getRegionMeta(nextRegion)?.mapPos;
                  if (regPos) {
                    setMapCoords({ mapX: regPos.x, mapY: regPos.y });
                  }
                }}
                className="w-full cursor-pointer rounded-xl border border-white/10 bg-[#0b0a14]/90 px-3 py-2.5 text-sm text-white focus:border-[#ff7b00]/60 focus:outline-none"
              >
                {REGIONS.map((reg) => (
                  <option key={reg.id} value={reg.id}>
                    {reg.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-300 uppercase">
                Nivel de Riesgo
              </label>
              <select
                disabled={isSubmitting}
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full cursor-pointer rounded-xl border border-white/10 bg-[#0b0a14]/90 px-3 py-2.5 text-sm text-white focus:border-[#00f0ff]/60 focus:outline-none"
              >
                {DIFFICULTIES.map((diff) => (
                  <option key={diff.id} value={diff.id}>
                    {diff.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Interactive Mini-Map Picker */}
          <div className="mt-4">
            <MiniMapPicker
              region={region}
              mapX={mapCoords.mapX}
              mapY={mapCoords.mapY}
              onChange={setMapCoords}
              disabled={isSubmitting}
            />
          </div>

          {/* Exact Location Hint */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-300 uppercase">
              Referencia / Coordenadas en el Mapa (Opcional)
            </label>
            <input
              type="text"
              disabled={isSubmitting}
              value={coordinates}
              onChange={(e) => setCoordinates(e.target.value)}
              placeholder="Ej. Detrás del motel neón, al este de la autopista principal"
              maxLength={90}
              className="w-full rounded-xl border border-white/10 bg-[#0b0a14]/85 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#00f0ff]/60 focus:outline-none"
            />
          </div>

          {/* Description */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-300 uppercase">
              Descripción Breve *
            </label>
            <textarea
              disabled={isSubmitting}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              required
              placeholder="Resume qué encontraste, qué recompensa da o cuándo aparece..."
              className="w-full rounded-xl border border-white/10 bg-[#0b0a14]/85 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#ff2a85]/60 focus:outline-none"
            />
          </div>

          {/* Detailed Instructions */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-bold tracking-wider text-slate-300 uppercase">
              Instrucciones Paso a Paso (Opcional)
            </label>
            <textarea
              disabled={isSubmitting}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
              placeholder="1. Acércate de noche...&#10;2. Desactiva la alarma en el callejón...&#10;3. Escapa por el muelle..."
              className="w-full rounded-xl border border-white/10 bg-[#0b0a14]/85 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#00f0ff]/60 focus:outline-none"
            />
          </div>

          {/* Contains Spoilers Checkbox */}
          <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-[#ff2a85]/30 bg-[#ff2a85]/[0.08] p-3.5 transition-colors hover:border-[#ff2a85]/55">
            <input
              type="checkbox"
              disabled={isSubmitting}
              checked={isSpoiler}
              onChange={(e) => setIsSpoiler(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#ff2a85]"
            />
            <div>
              <span className="flex items-center gap-1.5 text-sm font-bold text-white">
                <AlertTriangle className="h-4 w-4 text-[#ff2a85]" />
                Contiene Spoilers
              </span>
              <p className="mt-0.5 text-xs text-slate-300">
                Activa esta casilla si revela partes de la historia, finales, Easter Eggs secretos o recompensas ocultas.
              </p>
            </div>
          </label>

          {/* Footer Buttons */}
          <div className="mt-6 flex items-center justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-300 transition-colors hover:border-white/30 hover:text-white disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isCompressing}
              className="sunset-btn flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-65"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {isSubmitting
                  ? submitStage || 'Publicando...'
                  : 'Publicar en Leonida Hub'}
              </span>
            </button>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}
