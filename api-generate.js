// Ganti dengan URL *.workers.dev milik Worker rewear-ai-api
const AI_ENGINE_URL = 'https://rewear-ai-api.faliha-syakira-34rpl.workers.dev';

// Kompres foto pakaian lama di browser agar proses analisis cepat & akurat
function compressImageToDataURL(file, maxSize = 768, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      let { width, height } = img;
      if (width > height && width > maxSize) {
        height = Math.round((height * maxSize) / width);
        width = maxSize;
      } else if (height > maxSize) {
        width = Math.round((width * maxSize) / height);
        height = maxSize;
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = err => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

async function generateUpcycleMockupAndTechPack({
  baseGarment,
  style,
  perca,
  promptText,
  areas,
  measurements,
  uploadedFile = null
}) {
  const state = getState();

  if (state.quota.freeRemaining <= 0 && state.quota.topUpSaved <= 0) {
    throw new Error('Kuota AI harian habis. Silakan Top-Up Kuota AI di halaman Profil.');
  }

  let imageBase64 = null;
  if (uploadedFile) {
    imageBase64 = await compressImageToDataURL(uploadedFile);
  }

  let response;
  try {
    response = await fetch(AI_ENGINE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        baseGarment,
        style,
        perca,
        promptText,
        areas,
        measurements,
        imageBase64
      })
    });
  } catch (networkErr) {
    console.error('AI Engine network error:', networkErr);
    throw new Error('Koneksi ke Studio AI terputus. Periksa jaringan internetmu lalu coba lagi.');
  }

  const rawText = await response.text();
  let result;
  try {
    result = JSON.parse(rawText);
  } catch {
    console.error('Respons server bukan JSON:', rawText);
    throw new Error('Layanan AI sedang menyiapkan pembaruan. Coba beberapa saat lagi.');
  }

  if (!response.ok) {
    console.error('AI Engine HTTP error:', response.status, result);
    throw new Error(result.error || 'Gagal memproses desain AI. Silakan coba lagi.');
  }

  // Potong kuota & simpan hasil desain setelah benar-benar berhasil
  const saveDesign = (includeImage) => {
    updateState(s => {
      if (s.quota.freeRemaining > 0) s.quota.freeRemaining -= 1;
      else s.quota.topUpSaved = Math.max(0, s.quota.topUpSaved - 1);

      s.activeDesign = {
        title: result.title || `${style} ${perca.replace('Perca ', '')}`,
        baseGarment,
        detectedGarment: result.detectedGarment || `Analisis selesai untuk ${baseGarment}.`,
        style,
        perca,
        prompt: promptText,
        areas,
        estPrice: Number(result.estimatedPrice) || 65000,
        mockupImageUrl: includeImage ? (result.mockupImageUrl || null) : null,
        techNotes: Array.isArray(result.techNotes) ? result.techNotes : []
      };
    });
  };

  try {
    saveDesign(true);
  } catch {
    // Fallback aman bila ukuran gambar melebihi batas localStorage browser
    saveDesign(false);
  }

  return result;
}