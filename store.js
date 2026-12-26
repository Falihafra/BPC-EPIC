const STORAGE_KEY = 'rewear_id_state_v2';

const DEFAULT_STATE = {
  auth: {
    role: 'konsumen', // 'konsumen' | 'mitra'
    loggedIn: true,
    userName: 'Nadia Rahma',
    userCity: 'Lowokwaru, Kota Malang',
    mitraName: 'Jahit Bu Sari',
    mitraOwner: 'Sari Rahmawati',
    mitraBank: 'Bank BRI •••• 4821'
  },
  quota: {
    freeRemaining: 2,
    freeMax: 3,
    topUpSaved: 0
  },
  ecoPoints: 120,
  measurements: {
    chest: 92,
    cropLength: 48,
    shoulder: 42,
    sleeve: 56,
    waist: 74
  },
  favorites: [
    {
      id: 'fav-1',
      title: 'Crop Jacket Perca Kawung',
      base: 'Jaket Denim Lama',
      style: 'Crop Jacket',
      perca: 'Perca Batik Kawung',
      estPrice: 65000,
      source: 'Mockup AI Kamu'
    },
    {
      id: 'fav-2',
      title: 'Kemeja Streetwear Tenun',
      base: 'Kemeja Kebesaran',
      style: 'Streetwear',
      perca: 'Perca Tenun Nusantara',
      estPrice: 50000,
      source: 'Inspirasi'
    },
    {
      id: 'fav-3',
      title: 'Blazer Vest Patchwork',
      base: 'Blazer Lama',
      style: 'Modifikasi Model',
      perca: 'Perca Batik Kawung',
      estPrice: 75000,
      source: 'Inspirasi'
    }
  ],
  activeDesign: {
    title: 'Crop Jacket Perca Batik Kawung',
    baseGarment: 'Jaket Denim Lama',
    detectedGarment: 'Belum ada foto diunggah — memakai profil contoh Jaket Denim Lama.',
    style: 'Crop Jacket',
    perca: 'Perca Batik Kawung',
    prompt: 'Potong panjang jaket jadi model crop 48 cm, tambahkan aksen perca Batik Kawung di bagian kerah dan saku dada, ganti kancing kayu.',
    areas: ['Kerah', 'Saku Dada'],
    estPrice: 65000,
    mockupImageUrl: null,
    techNotes: [
      'Potong bagian bawah badan 14 cm hingga panjang akhir 48 cm.',
      'Lapisi kerah dan tutup saku dada dengan Perca Batik Kawung.',
      'Jahit ulang kelim bawah dengan benang topstitch kontras (toleransi maks. ±2 cm).'
    ]
  },
  orderRW104: {
    id: '#RW-104',
    title: 'Crop Jacket Perca Batik Kawung',
    customer: 'Nadia Rahma',
    mitra: 'Jahit Bu Sari — Lowokwaru',
    subtotal: 65000,
    ecoDiscount: 5000,
    customerPaid: 60000,
    mitraNet: 58500, // 90% dari subtotal penuh
    platformFee: 6500, // 10%
    delivery: 'Antar Langsung Rp0 (Group Order)',
    packaging: 'Eco-Packaging Kraft Paper',
    acceptedByMitra: true,
    // 'pending_check' | 'alert_sent' | 'patchwork_approved' | 'refunded' | 'sewing' | 'done'
    status: 'alert_sent',
    preCuttingNote: 'Serat kain di bagian bahu agak tipis. Disarankan tambah patchwork penguat perca sebelum digunting.',
    escrowStatus: 'Ditahan di Escrow'
  },
  wallet: {
    available: 840000,
    escrowHeld: 175500,
    history: [
      { id: '#RW-101', label: 'Modifikasi Kemeja (90% Bersih)', amount: 45000, status: 'Cair', date: 'Kemarin' },
      { id: '#RW-099', label: 'Blazer Perca Tenun (90% Bersih)', amount: 72000, status: 'Cair', date: '4 hari lalu' },
      { id: 'WD-01', label: 'Penarikan ke Bank BRI •••• 4821', amount: -320000, status: 'Berhasil', date: 'Minggu lalu' }
    ]
  },
  cloudflareWorkerUrl: '' // Contoh: 'https://rewear-ai.akunmu.workers.dev'
};

function getState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STATE));
      return structuredClone(DEFAULT_STATE);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState(nextState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  return nextState;
}

function updateState(mutator) {
  const s = getState();
  mutator(s);
  return saveState(s);
}

function formatRp(num) {
  return 'Rp' + Number(num || 0).toLocaleString('id-ID');
}