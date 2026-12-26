// Opsional: tempel URL Cloudflare Worker langsung di sini, atau isi lewat tombol di halaman studio-ai.html
const DEFAULT_CLOUDFLARE_WORKER_URL = '';

// Kompres foto unggahan agar ringan & cepat dibaca Llama Vision di Cloudflare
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
  const workerUrl = (state.cloudflareWorkerUrl || DEFAULT_CLOUDFLARE_WORKER_URL || '').trim();

  if (state.quota.freeRemaining <= 0 && state.quota.topUpSaved <= 0) {
    throw new Error('Kuota AI harian habis. Silakan Top-Up Kuota AI di halaman Profil.');
  }

  let imageBase64 = null;
  if (uploadedFile) {
    imageBase64 = await compressImageToDataURL(uploadedFile);
  }

  let result = null;

  if (workerUrl.startsWith('http')) {
    try {
      const response = await fetch(workerUrl, {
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

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
      result = data;
    } catch (err) {
      console.warn('Cloudflare Worker gagal, beralih ke simulasi lokal:', err.message);
      if (typeof showToast === 'function') {
        showToast('Cloudflare Worker belum merespons — memakai simulasi lokal sementara.');
      }
    }
  }

  // Fallback lokal jika Worker URL belum dipasang
  if (!result) {
    await new Promise(r => setTimeout(r, 850));
    const estPrice = style === 'Streetwear' ? 50000 : style === 'Modifikasi Model' ? 75000 : 65000;
    result = {
      detectedGarment: uploadedFile
        ? `Simulasi lokal aktif — hubungkan URL Cloudflare Worker agar Llama Vision menganalisis warna & bahan dari foto "${uploadedFile.name}".`
        : `Profil contoh: ${baseGarment} dengan struktur serat sedang, cocok untuk modifikasi ${style}.`,
      title: `${style} ${perca.replace('Perca ', '')}`,
      summary: `Pratinjau datar 2D mengubah ${baseGarment.toLowerCase()} menjadi siluet ${style.toLowerCase()} dengan aksen ${perca} pada ${(areas || ['Kerah']).join(' & ').toLowerCase()}.`,
      fiberReminder: 'Wajib validasi fisik Pre-Cutting Check oleh penjahit untuk memastikan serat bahu & kelim kuat.',
      estimatedPrice: estPrice,
      techNotes: [
        `Sesuaikan lingkar dada ke ${measurements.chest} cm dan panjang badan ${measurements.cropLength} cm (toleransi maks. ±2 cm).`,
        `Pasang panel ${perca} pada area ${(areas || ['Kerah', 'Saku Dada']).join(', ')} dengan obras penguat bagian dalam.`,
        'Gunakan kancing/benang kontras dan kemas akhir memakai kraft paper eco-packaging.'
      ],
      mockupImageUrl: null,
      usedVision: false,
      usedCloudflare: false
    };
  }

  // Simpan hasil & kurangi kuota (aman terhadap batas kapasitas localStorage)
  try {
    updateState(s => {
      if (s.quota.freeRemaining > 0) s.quota.freeRemaining -= 1;
      else s.quota.topUpSaved = Math.max(0, s.quota.topUpSaved - 1);

      s.activeDesign = {
        title: result.title,
        baseGarment,
        detectedGarment: result.detectedGarment,
        style,
        perca,
        prompt: promptText,
        areas,
        estPrice: result.estimatedPrice || 65000,
        mockupImageUrl: result.mockupImageUrl || null,
        techNotes: result.techNotes || []
      };
    });
  } catch {
    updateState(s => {
      if (s.quota.freeRemaining > 0) s.quota.freeRemaining -= 1;
      else s.quota.topUpSaved = Math.max(0, s.quota.topUpSaved - 1);

      s.activeDesign = {
        title: result.title,
        baseGarment,
        detectedGarment: result.detectedGarment,
        style,
        perca,
        prompt: promptText,
        areas,
        estPrice: result.estimatedPrice || 65000,
        mockupImageUrl: null,
        techNotes: result.techNotes || []
      };
    });
  }

  return result;
}