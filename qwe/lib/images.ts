export async function compressImageToWebp(file: File) {
  if (!file.type.startsWith('image/')) throw new Error('Выберите файл изображения.');
  if (file.size > 20 * 1024 * 1024) throw new Error('Изображение должно быть меньше 20 МБ.');

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) { bitmap.close(); throw new Error('Браузер не смог обработать это изображение.'); }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const webp = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => result ? resolve(result) : reject(new Error('Не удалось преобразовать изображение в WebP.')), 'image/webp', 0.84);
  });
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Не удалось прочитать результат обработки.'));
    reader.onerror = () => reject(new Error('Не удалось прочитать результат обработки.'));
    reader.readAsDataURL(webp);
  });
}
