/**
 * Resizes and compresses an image File in the browser using an HTML5 <canvas>
 * to at most `maxWidth` px wide in WebP (with JPEG fallback) at `quality` (0.8).
 * Returns a ready-to-upload File plus size metadata for UI feedback.
 */
export function compressImageFile(file, maxWidth = 1280, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('El archivo seleccionado no es una imagen válida.'));
    };

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const scale = Math.min(1, maxWidth / img.width);
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('No se pudo inicializar el lienzo de compresión.'));
        return;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);

      const finalize = (blob, mimeType, ext) => {
        if (!blob) {
          reject(new Error('No se pudo comprimir la imagen seleccionada.'));
          return;
        }
        const baseName = (file.name || 'captura')
          .replace(/\.[^.]+$/, '')
          .replace(/[^a-zA-Z0-9_-]/g, '_')
          .slice(0, 40);
        const compressedFile = new File([blob], `${baseName}.${ext}`, {
          type: mimeType,
          lastModified: Date.now(),
        });

        resolve({
          file: compressedFile,
          originalSize: file.size,
          compressedSize: compressedFile.size,
          width,
          height,
          format: ext.toUpperCase(),
        });
      };

      // Prefer WebP; fall back to JPEG if the browser doesn't encode WebP
      canvas.toBlob(
        (webpBlob) => {
          if (webpBlob && webpBlob.type === 'image/webp') {
            finalize(webpBlob, 'image/webp', 'webp');
          } else {
            canvas.toBlob(
              (jpegBlob) => finalize(jpegBlob, 'image/jpeg', 'jpg'),
              'image/jpeg',
              quality
            );
          }
        },
        'image/webp',
        quality
      );
    };

    img.src = objectUrl;
  });
}

export function formatFileSize(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

/**
 * Generates a stylized Vice City / Leonida SVG banner data URL
 * as a clean fallback when a user publishes without uploading a photo.
 */
export function createLeonidaPlaceholder(title, region, accentColor = '#ff2a85') {
  const safeTitle = (title || 'Hallazgo en Leonida').slice(0, 38).replace(/[<>&"']/g, '');
  const safeRegion = (region || 'Vice City').replace(/[<>&"']/g, '');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#130d26"/>
          <stop offset="50%" stop-color="#22113a"/>
          <stop offset="100%" stop-color="#0b0a14"/>
        </linearGradient>
        <linearGradient id="sun" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ff7b00"/>
          <stop offset="60%" stop-color="${accentColor}"/>
          <stop offset="100%" stop-color="#6b1d7a"/>
        </linearGradient>
        <linearGradient id="grid" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#00f0ff" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#00f0ff" stop-opacity="0.03"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="675" fill="url(#bg)"/>
      <circle cx="600" cy="310" r="155" fill="url(#sun)" opacity="0.88"/>
      <g fill="#130d26" opacity="0.85">
        <rect x="420" y="340" width="360" height="8"/>
        <rect x="420" y="362" width="360" height="10"/>
        <rect x="420" y="388" width="360" height="14"/>
        <rect x="420" y="418" width="360" height="18"/>
      </g>
      <g stroke="url(#grid)" stroke-width="1.5">
        <line x1="0" y1="450" x2="1200" y2="450"/>
        <line x1="0" y1="490" x2="1200" y2="490"/>
        <line x1="0" y1="540" x2="1200" y2="540"/>
        <line x1="0" y1="600" x2="1200" y2="600"/>
        <line x1="600" y1="450" x2="120" y2="675"/>
        <line x1="600" y1="450" x2="360" y2="675"/>
        <line x1="600" y1="450" x2="600" y2="675"/>
        <line x1="600" y1="450" x2="840" y2="675"/>
        <line x1="600" y1="450" x2="1080" y2="675"/>
      </g>
      <text x="600" y="545" text-anchor="middle" fill="#00f0ff" font-family="sans-serif" font-size="22" font-weight="700" letter-spacing="6">${safeRegion.toUpperCase()}</text>
      <text x="600" y="592" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="34" font-weight="800">${safeTitle}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
