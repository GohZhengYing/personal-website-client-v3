/**
 * Reads an image file as a data URL, downscaling and re-encoding it so uploads stay
 * small (images are stored inline in the database). SVGs and GIFs are kept as-is.
 */
export async function imageToDataUrl(file: File, maxSize = 1200, quality = 0.85): Promise<string> {
  const original = await readAsDataUrl(file);
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') return original;

  const img = await loadImage(original);
  const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
  const width = Math.round(img.width * scale);
  const height = Math.round(img.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return original;
  ctx.drawImage(img, 0, 0, width, height);

  // WebP keeps transparency (logos/icons) and is much smaller than PNG.
  const encoded = canvas.toDataURL('image/webp', quality);
  const result = encoded.startsWith('data:image/webp') ? encoded : canvas.toDataURL('image/png');
  return result.length < original.length ? result : original;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read image'));
    img.src = src;
  });
}
