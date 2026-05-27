/* =============== GUEST NAME (dari URL) ===============
   Contoh: index.html?to=Fikar  atau  index.html#fahri
   Saat dideploy ke hosting yang mendukung clean URL:
     domain.com/fikar -> akan diparse otomatis
==================================================== */
(function () {
  function formatName(raw) {
    if (!raw) return null;
    try { raw = decodeURIComponent(raw); } catch (e) {}
    return raw.replace(/[-_+]/g, ' ')
      .split(' ').filter(Boolean)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }
  const params = new URLSearchParams(location.search);
  let guest = formatName(params.get('to') || params.get('guest'));
  if (!guest && location.hash.length > 1) guest = formatName(location.hash.slice(1));
  if (!guest) {
    // dari pathname: /fikar -> Fikar
    const seg = location.pathname.split('/').filter(Boolean).pop();
    if (seg && !/\.(html?|php)$/i.test(seg) && seg !== 'index') guest = formatName(seg);
  }
  if (guest) {
    document.getElementById('guestName').textContent = guest;
    const inp = document.getElementById('rsvpName');
    if (inp) inp.value = guest;
  }
})();

/* =============== BUKA UNDANGAN =============== */
const btnOpen = document.getElementById('btnOpen');
const hero = document.getElementById('hero');
const content = document.getElementById('content');
const floating = document.getElementById('floating');
const bgm = document.getElementById('bgm');

btnOpen.addEventListener('click', () => {
  document.body.classList.remove('locked');
  content.classList.remove('hidden');
  requestAnimationFrame(() => content.classList.add('visible'));
  hero.classList.add('gone');
  setTimeout(() => hero.style.display = 'none', 800);
  floating.hidden = false;
  // play music
  bgm.volume = 0.5;
  bgm.play().then(() => document.getElementById('btnMusic').classList.add('playing')).catch(()=>{});
  window.scrollTo({ top: 0 });
});

/* =============== COUNTDOWN =============== */
const TARGET = new Date('2026-10-10T08:00:00+07:00').getTime();
function tick() {
  const diff = Math.max(0, TARGET - Date.now());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  document.getElementById('cd-d').textContent = String(d).padStart(2, '0');
  document.getElementById('cd-h').textContent = String(h).padStart(2, '0');
  document.getElementById('cd-m').textContent = String(m).padStart(2, '0');
  document.getElementById('cd-s').textContent = String(s).padStart(2, '0');
}
tick(); setInterval(tick, 1000);

/* =============== REVEAL ON SCROLL =============== */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* =============== COPY REKENING =============== */
document.querySelectorAll('.btn-copy').forEach(btn => {
  btn.addEventListener('click', async () => {
    const txt = btn.dataset.copy;
    try { await navigator.clipboard.writeText(txt); }
    catch { const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove(); }
    const old = btn.textContent;
    btn.textContent = 'Tersalin ✓';
    setTimeout(() => btn.textContent = old, 1800);
  });
});

/* =============== GALLERY LIGHTBOX =============== */
const lb = document.getElementById('lightbox');
const lbImg = document.getElementById('lightboxImg');
document.querySelectorAll('.g-item').forEach(it => {
  it.addEventListener('click', () => {
    lbImg.src = it.dataset.src;
    lb.hidden = false;
  });
});
document.getElementById('lbClose').addEventListener('click', e => { e.stopPropagation(); lb.hidden = true; });
lb.addEventListener('click', () => lb.hidden = true);

/* =============== RSVP =============== */
document.getElementById('rsvpForm').addEventListener('submit', e => {
    e.preventDefault();
    
    // Ambil data dari form
    const nama = document.getElementById('rsvpName').value;
    const kehadiran = e.target.attendance.value;
    const ucapan = e.target.message.value;

    // Ubah format status kehadiran agar lebih enak dibaca
    let statusKehadiran = "";
    if (kehadiran === "hadir") statusKehadiran = "Hadir";
    else if (kehadiran === "tidak") statusKehadiran = "Tidak Hadir";
    else statusKehadiran = "Masih Ragu";

    // NOMOR WHATSAPP KAMU (Ganti dengan nomor aslimu, gunakan awalan 62)
    const nomorWA = "62895321163483"; 

    // Format pesan WA
    const teksWA = `Halo! Saya ingin konfirmasi kehadiran untuk acara pernikahan Fazza & Luluk.%0A%0A*Nama:* ${nama}%0A*Kehadiran:* ${statusKehadiran}%0A*Ucapan/Doa:* ${ucapan}%0A%0ATerima kasih!`;

    // Buka WhatsApp
    window.open(`https://wa.me/${nomorWA}?text=${teksWA}`, '_blank');
    
    // Tampilkan pesan sukses di website dan kosongkan form
    document.getElementById('rsvpSuccess').hidden = false;
    e.target.reset();
});

/* =============== MUSIC TOGGLE =============== */
document.getElementById('btnMusic').addEventListener('click', () => {
  if (bgm.paused) {
    bgm.play(); document.getElementById('btnMusic').classList.add('playing');
  } else {
    bgm.pause(); document.getElementById('btnMusic').classList.remove('playing');
  }
});
