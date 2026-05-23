export async function resizeImageFile(file: File, maxWidth: number, mime = 'image/webp', quality = 0.8): Promise<Blob> {
  const imgBitmap = await createImageBitmap(file);
  const ratio = imgBitmap.width / imgBitmap.height;
  const width = Math.min(maxWidth, imgBitmap.width);
  const height = Math.round(width / ratio);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to create canvas context');
  ctx.drawImage(imgBitmap, 0, 0, width, height);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('Canvas toBlob failed'));
    }, mime, quality);
  });
}
