const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/bmp',
  'image/avif',
]);

const ALLOWED_IMAGE_EXT = /\.(jpe?g|png|webp|gif|bmp|avif)$/i;
const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_IMAGE_RAW_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB (sebelum compress)
const MAX_DIMENSION = 1400; // px (lebar atau tinggi)
const TARGET_COMPRESSED_BYTES = 1.5 * 1024 * 1024; // ~1.5 MB sasaran selepas compress

function estimateBase64Bytes(base64) {
  return Math.ceil((base64.length * 3) / 4);
}

export async function processUploadedStudyFile(file, lang = 'ms') {
  const isBM = lang === 'ms' || lang === 'bm';

  if (!file) {
    throw new Error(isBM ? 'Tiada fail dipilih.' : 'No file selected.');
  }

  const fileName = file.name || (isBM ? 'fail' : 'file');
  const isPdf = file.type === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf');
  const isImage = ALLOWED_IMAGE_TYPES.has(file.type) || ALLOWED_IMAGE_EXT.test(fileName);

  // 1. Validasi jenis fail
  if (!isPdf && !isImage) {
    throw new Error(
      isBM
        ? 'Format fail tidak disokong. Sila muat naik gambar (JPG, PNG, WebP) atau fail PDF sahaja.'
        : 'Unsupported file format. Please upload an image (JPG, PNG, WebP) or a PDF file only.'
    );
  }

  // 2. Proses PDF
  if (isPdf) {
    if (file.size > MAX_PDF_SIZE_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      throw new Error(
        isBM
          ? `Saiz fail PDF terlalu besar (${sizeMb} MB). Had maksimum ialah 10 MB.`
          : `PDF file is too large (${sizeMb} MB). Maximum size is 10 MB.`
      );
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const base64 = result.split(',')[1];
        if (!base64) {
          reject(new Error(isBM ? 'Gagal membaca fail PDF.' : 'Failed to read PDF file.'));
          return;
        }
        resolve({
          name: fileName,
          mimeType: 'application/pdf',
          base64,
        });
      };
      reader.onerror = () =>
        reject(
          new Error(
            isBM
              ? 'Gagal membaca fail PDF. Sila cuba semula.'
              : 'Failed to read PDF file. Please try again.'
          )
        );
      reader.readAsDataURL(file);
    });
  }

  // 3. Validasi saiz mentah gambar
  if (file.size > MAX_IMAGE_RAW_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    throw new Error(
      isBM
        ? `Saiz gambar terlalu besar (${sizeMb} MB). Had maksimum ialah 15 MB.`
        : `Image is too large (${sizeMb} MB). Maximum size is 15 MB.`
    );
  }

  // 4. Resize & compress gambar ke JPEG standard
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const originalDataUrl = String(event.target?.result || '');
      const img = new Image();

      img.onload = () => {
        let { width, height } = img;

        // Kecilkan jika lebar ATAU tinggi melebihi MAX_DIMENSION (sokong potret & landskap)
        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
          const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        // Isi latar putih supaya PNG/WEBP lutsinar tidak bertukar hitam
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Turunkan kualiti secara berperingkat jika masih melebihi sasaran
        const qualitySteps = [0.85, 0.72, 0.58];
        let base64 = '';
        for (const quality of qualitySteps) {
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          base64 = dataUrl.split(',')[1] || '';
          if (estimateBase64Bytes(base64) <= TARGET_COMPRESSED_BYTES) {
            break;
          }
        }
        const finalSizeKB = (estimateBase64Bytes(base64) / 1024).toFixed(1);
        const rawSizeKB = (file.size / 1024).toFixed(1);
        console.log(
          `[Image Compressed] ${fileName}: ${img.width}x${img.height} (${rawSizeKB} KB) → ${width}x${height} (${finalSizeKB} KB, JPEG)`
        );
        resolve({
          name: fileName,
          mimeType: 'image/jpeg',
          base64,
        });
      };

      img.onerror = () => {
        reject(
          new Error(
            isBM
              ? 'Fail gambar rosak atau tidak dapat diproses. Sila cuba gambar lain.'
              : 'Corrupted or unreadable image file. Please try another image.'
          )
        );
      };

      img.src = originalDataUrl;
    };

    reader.onerror = () =>
      reject(
        new Error(
          isBM
            ? 'Gagal membaca fail gambar. Sila cuba semula.'
            : 'Failed to read image file. Please try again.'
        )
      );
    reader.readAsDataURL(file);
  });
}