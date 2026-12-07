export async function processUploadedStudyFile(file) {
  // Jika PDF, terus baca sebagai base64
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          name: file.name,
          mimeType: 'application/pdf',
          base64: reader.result.split(',')[1],
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // Untuk SEMUA jenis gambar (JPG, PNG, WEBP, GIF, BMP, SVG, AVIF, dll.)
  // Tukar ke JPEG standard melalui Canvas supaya 100% serasi dengan Gemini & OpenRouter
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const MAX_WIDTH = 1400;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        // Isi latar putih dahulu (supaya gambar PNG/WEBP lutsinar tidak bertukar hitam)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
        resolve({
          name: file.name,
          mimeType: 'image/jpeg',
          base64: dataUrl.split(',')[1],
        });
      };
      img.onerror = () => {
        // Fallback jika pelayar tidak dapat render format tertentu ke canvas
        resolve({
          name: file.name,
          mimeType: file.type || 'image/jpeg',
          base64: event.target.result.split(',')[1],
        });
      };
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}