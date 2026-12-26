const NAV_CONFIG = {
  konsumen: [
    { key: 'beranda', label: 'Beranda', href: 'beranda.html' },
    { key: 'studio', label: 'Studio AI', href: 'studio-ai.html' },
    { key: 'penjahit', label: 'Penjahit', href: 'penjahit.html' },
    { key: 'pesanan', label: 'Pesanan', href: 'pesanan.html' },
    { key: 'profil', label: 'Profil', href: 'profil.html' }
  ],
  mitra: [
    { key: 'mitra-dashboard', label: 'Dasbor', href: 'mitra-dashboard.html' },
    { key: 'mitra-techpack', label: 'Tech-Pack', href: 'mitra-techpack.html' },
    { key: 'mitra-dompet', label: 'Dompet', href: 'mitra-dompet.html' },
    { key: 'mitra-profil', label: 'Profil', href: 'mitra-profil.html' }
  ]
};

function initAppShell(activeKey, expectedRole = 'konsumen') {
  const links = NAV_CONFIG[expectedRole];
  const isMitra = expectedRole === 'mitra';

  const navRoot = document.getElementById('floating-nav-root');
  if (navRoot) {
    navRoot.innerHTML = `
      <div class="floating-nav-wrap">
        <nav class="floating-nav" id="mainFloatingNav" aria-label="Navigasi Utama">
          <a href="${isMitra ? 'mitra-dashboard.html' : 'beranda.html'}" class="brand-mark">
            <img src="assets/logo.png" alt="ReWear.ID" class="brand-logo" />
            <!-- Hapus baris <span>ReWear.ID</span> di bawah ini jika di dalam gambar logomu SUDAH ada teks "ReWear.ID" -->
            <span>ReWear.ID</span>
            <span class="role-pill ${isMitra ? 'mitra' : ''}">${isMitra ? 'Mitra' : 'Konsumen'}</span>
          </a>

          <ul class="nav-links">
            ${links.map(l => `<li><a href="${l.href}" class="${l.key === activeKey ? 'active' : ''}">${l.label}</a></li>`).join('')}
          </ul>

          <div class="nav-actions">
            <a href="${isMitra ? 'beranda.html' : 'mitra-dashboard.html'}" class="btn btn-outline btn-sm" title="Pindah Portal Demo">
              ${isMitra ? 'Mode Konsumen' : 'Portal Mitra'}
            </a>
            <a href="index.html" class="btn btn-soft btn-sm">Keluar</a>
            <button class="nav-toggle" id="navToggleBtn" aria-label="Buka Menu">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>
              </svg>
            </button>
          </div>
        </nav>
      </div>
      <div class="mobile-drawer" id="mobileDrawer">
        ${links.map(l => `<a href="${l.href}" class="${l.key === activeKey ? 'active' : ''}">${l.label}</a>`).join('')}
        <div class="divider" style="margin:6px 0"></div>
        <a href="${isMitra ? 'beranda.html' : 'mitra-dashboard.html'}">Pindah ke ${isMitra ? 'Sisi Konsumen' : 'Portal Mitra Penjahit'}</a>
        <a href="index.html">Halaman Login / Daftar</a>
      </div>
    `;

    const navEl = document.getElementById('mainFloatingNav');
    window.addEventListener('scroll', () => {
      navEl.classList.toggle('scrolled', window.scrollY > 18);
    }, { passive: true });

    const toggleBtn = document.getElementById('navToggleBtn');
    const drawer = document.getElementById('mobileDrawer');
    toggleBtn?.addEventListener('click', () => drawer.classList.toggle('open'));
  }

  // Toast container
  if (!document.getElementById('appToast')) {
    const t = document.createElement('div');
    t.id = 'appToast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
}

let toastTimer;
function showToast(msg) {
  const t = document.getElementById('appToast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

// Flat 2D Editorial Garment SVG Renderer (strictly 2D, no 3D/sablon)
function renderFlatGarmentSVG(options = {}) {
  const { style = 'Crop Jacket', perca = 'Perca Batik Kawung', showTechLines = false, measurements = null } = options;
  const isTenun = perca.toLowerCase().includes('tenun');
  const isBlazer = style.toLowerCase().includes('blazer') || style.toLowerCase().includes('modifikasi');
  const isShirt = style.toLowerCase().includes('streetwear') || style.toLowerCase().includes('kemeja');
  const bodyColor = isBlazer ? '#3E4649' : (isShirt ? '#EAE4D8' : '#4C6478');
  const strokeColor = isShirt ? '#8A8374' : '#26333D';
  const patchColor = isTenun ? '#B86B5E' : '#C98A3A';
  const m = measurements || getState().measurements;

  return `
  <svg viewBox="0 0 360 270" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ilustrasi Datar 2D ${style}">
    <defs>
      <pattern id="kawungPat" width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" fill="${patchColor}"/>
        <circle cx="7" cy="3" r="2.2" fill="#FAF7F2" opacity="0.72"/>
        <circle cx="7" cy="11" r="2.2" fill="#FAF7F2" opacity="0.72"/>
        <circle cx="3" cy="7" r="2.2" fill="#FAF7F2" opacity="0.72"/>
        <circle cx="11" cy="7" r="2.2" fill="#FAF7F2" opacity="0.72"/>
      </pattern>
      <pattern id="tenunPat" width="16" height="12" patternUnits="userSpaceOnUse">
        <rect width="16" height="12" fill="${patchColor}"/>
        <path d="M0 6 L8 1 L16 6 L8 11 Z" fill="none" stroke="#FAF7F2" stroke-width="1.2" opacity="0.8"/>
      </pattern>
    </defs>

    <rect x="8" y="8" width="344" height="254" rx="14" fill="#FAF7F2" stroke="#E6E3DA"/>
    ${showTechLines ? `
      <g stroke="#DCE4E1" stroke-width="0.7">
        <line x1="60" y1="8" x2="60" y2="262"/><line x1="120" y1="8" x2="120" y2="262"/>
        <line x1="180" y1="8" x2="180" y2="262"/><line x1="240" y1="8" x2="240" y2="262"/>
        <line x1="300" y1="8" x2="300" y2="262"/>
      </g>` : ''}

    <!-- Sleeves -->
    <path d="M122 54 L66 106 L86 198 L116 190 L118 110 Z" fill="${bodyColor}" stroke="${strokeColor}" stroke-width="1.8"/>
    <path d="M238 54 L294 106 L274 198 L244 190 L242 110 Z" fill="${bodyColor}" stroke="${strokeColor}" stroke-width="1.8"/>

    <!-- Torso -->
    <path d="M122 54 L238 54 L244 192 L116 192 Z" fill="${bodyColor}" stroke="${strokeColor}" stroke-width="1.8"/>
    <line x1="180" y1="62" x2="180" y2="192" stroke="${strokeColor}" stroke-width="1.4"/>

    <!-- Perca Nusantara Collar -->
    <path d="M148 48 L180 74 L212 48 L224 62 L180 86 L136 62 Z" fill="url(#${isTenun ? 'tenunPat' : 'kawungPat'})" stroke="${strokeColor}" stroke-width="1.5"/>

    <!-- Perca Nusantara Chest Pockets -->
    <rect x="132" y="102" width="34" height="28" rx="3" fill="url(#${isTenun ? 'tenunPat' : 'kawungPat'})" stroke="${strokeColor}" stroke-width="1.3"/>
    <rect x="194" y="102" width="34" height="28" rx="3" fill="url(#${isTenun ? 'tenunPat' : 'kawungPat'})" stroke="${strokeColor}" stroke-width="1.3"/>

    <!-- Wooden Buttons -->
    <circle cx="180" cy="108" r="3" fill="#F4B942" stroke="#5A4010" stroke-width="1"/>
    <circle cx="180" cy="136" r="3" fill="#F4B942" stroke="#5A4010" stroke-width="1"/>
    <circle cx="180" cy="164" r="3" fill="#F4B942" stroke="#5A4010" stroke-width="1"/>

    <!-- Crop Cutting Line -->
    <line x1="94" y1="192" x2="266" y2="192" stroke="#B86B5E" stroke-width="2" stroke-dasharray="6 4"/>
    <text x="180" y="212" text-anchor="middle" font-family="Montserrat, sans-serif" font-size="10" font-weight="700" fill="#B86B5E">
      GARIS POTONG CROP (${m.cropLength} cm)
    </text>

    ${showTechLines ? `
      <g font-family="Montserrat, sans-serif" font-size="9.5" font-weight="700" fill="#3F6F64">
        <line x1="122" y1="34" x2="238" y2="34" stroke="#629B8E" stroke-width="1.4"/>
        <text x="180" y="28" text-anchor="middle">Bahu ${m.shoulder} cm</text>

        <line x1="116" y1="150" x2="244" y2="150" stroke="#629B8E" stroke-width="1.2" stroke-dasharray="3 3"/>
        <text x="302" y="152" text-anchor="middle">LD ${m.chest} cm</text>

        <line x1="56" y1="106" x2="76" y2="198" stroke="#629B8E" stroke-width="1.3"/>
        <text x="38" y="156" text-anchor="middle">Lengan</text>
        <text x="38" y="168" text-anchor="middle">${m.sleeve} cm</text>
      </g>
    ` : `
      <text x="180" y="242" text-anchor="middle" font-family="Poppins, sans-serif" font-size="10.5" fill="#5A656B">
        Flat 2D Live Mockup • ${style} + ${perca}
      </text>
    `}
  </svg>`;
}