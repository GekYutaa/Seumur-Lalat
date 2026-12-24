/* =====================================================================
   SEUMUR LALAT
   JavaScript biasa, tanpa library. Kalimat dan angkanya ada di isi.js.

   1. Alat bantu
   2. Warna menurut umur
   3. Hidupnya (disimpan supaya jalan terus walau halaman ditutup)
   4. Panggung: kanvas dan cahaya
   5. Terbang
   6. Menggambar lalat dan sekitarnya
   7. Tulisan yang mengikuti umur
   8. Selesai: seluruh hidupnya jadi satu garis
   9. Gambar untuk disimpan dan dibagikan
   10. Laut: waktu menurut hewan lain
   11. Suara
   12. Mulai
   ===================================================================== */
'use strict';

/* ---------- 1. Alat bantu ---------- */
const $ = (selektor, induk = document) => induk.querySelector(selektor);
const jepit = (n, min = 0, maks = 1) => Math.min(maks, Math.max(min, n));
const campur = (a, b, n) => a + (b - a) * n;
const antara = (n, a, b) => jepit((n - a) / (b - a));
const acak = (a, b) => a + Math.random() * (b - a);
const hematGerak = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const isiTeks = (teks, isi) => teks.replace(/\{(\w+)\}/g, (_, kunci) => isi[kunci] ?? '');
const formatJam = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
const ribuan = new Intl.NumberFormat('id-ID');

const simpanan = {
  ambil() {
    try { return JSON.parse(localStorage.getItem('seumur-lalat')); } catch { return null; }
  },
  taruh(nilai) {
    try { localStorage.setItem('seumur-lalat', JSON.stringify(nilai)); } catch { /* mode privat: tidak apa-apa */ }
  },
};

/* Bikin elemen dengan aman: isinya selalu teks, tidak pernah HTML. */
function buat(tag, atribut = {}, ...anak) {
  const elemen = document.createElement(tag);
  for (const [nama, nilai] of Object.entries(atribut)) {
    if (nilai !== false && nilai != null) elemen.setAttribute(nama, nilai === true ? '' : nilai);
  }
  elemen.append(...anak);
  return elemen;
}

/* Tulis teks yang angkanya sering berganti. Tiap digit dapat kotak
   selebar yang sama, jadi kalimatnya tidak bergoyang. */
function tulisAngka(elemen, teks) {
  if (elemen.dataset.teks === teks) return;
  elemen.dataset.teks = teks;
  elemen.replaceChildren(...teks.split(/([\d.,:]*\d)/).filter(Boolean).map((bagian) => (
    /\d/.test(bagian)
      ? buat('span', { class: 'n' }, ...[...bagian].map((h) => (/\d/.test(h) ? buat('span', { class: 'd' }, h) : h)))
      : bagian
  )));
}

/* Kata ulang seperti "jalan-jalan" tidak boleh terpotong di ujung baris. */
const utuh = (teks) => teks.split(/(\S+-\S+)/).map((bagian) => (/-/.test(bagian) ? buat('span', { class: 'n' }, bagian) : bagian));

/* "40 menit 59 detik": satuan pertama besar, sisanya kecil di sebelahnya. */
function tulisSetara(elemen, teks) {
  if (!elemen.firstChild) elemen.append(buat('span'), ' ', buat('small'));
  const [, besar, kecil = ''] = teks.match(/^(\S+ \S+)(?: (.+))?$/) ?? [null, teks];
  tulisAngka(elemen.firstChild, besar);
  tulisAngka(elemen.lastChild, kecil);
}

const jamMenit = (detik) => `${Math.floor(detik / 60)}:${String(Math.floor(detik % 60)).padStart(2, '0')}`;

/* 5400 -> "1 jam 30 menit". Dua satuan terbesar saja. */
function lama(detik) {
  const susun = (besar, namaBesar, kecil, namaKecil) => (
    kecil ? `${ribuan.format(besar)} ${namaBesar} ${kecil} ${namaKecil}` : `${ribuan.format(besar)} ${namaBesar}`
  );
  if (detik >= TAHUN) return susun(Math.floor(detik / TAHUN), 'tahun', Math.floor((detik % TAHUN) / (TAHUN / 12)), 'bulan');
  if (detik >= HARI) return susun(Math.floor(detik / HARI), 'hari', Math.floor((detik % HARI) / 3600), 'jam');
  if (detik >= 3600) return susun(Math.floor(detik / 3600), 'jam', Math.floor((detik % 3600) / 60), 'menit');
  if (detik >= 60) return susun(Math.floor(detik / 60), 'menit', Math.floor(detik % 60), 'detik');
  if (detik >= 10 || Number.isInteger(detik)) return `${Math.floor(detik)} detik`;
  return `${detik.toFixed(detik >= 1 ? 1 : 2).replace('.', ',')} detik`;
}

const el = {
  atas: $('#atas'), pKunjungan: $('#p-kunjungan'), pDalam: $('#p-dalam'), suara: $('#tombol-suara'),
  fajar: $('#fajar'), kisah: $('#kisah'), kHidup: $('#k-hidup'), kSelesai: $('#k-selesai'), jeda: $('#jeda'),
  sapaan: $('#sapaan'), nama: $('#nama-lalat'), umur: $('#umur'), kalimat: $('#kalimat'), umurAsli: $('#umur-asli'),
  tombolNama: $('#tombol-nama'), formNama: $('#form-nama'), isianNama: $('#nama'),
  garis: $('#garis-umur'), sisa: $('#sisa'), laju: $('#tombol-laju'),
  matahari: $('#matahari'), bolaMatahari: $('#bola-matahari'), pantulan: $('#pantulan-matahari'),
  sJudul: $('#s-judul'), sDekat: $('#s-dekat'), sCatatan: $('#s-catatan'), sAnak: $('#s-anak'),
  simpan: $('#tombol-simpan'), bagikan: $('#tombol-bagikan'), berikutnya: $('#tombol-berikutnya'),
  laut: $('#laut'), lKunjungan: $('#l-kunjungan'), daftarHewan: $('#daftar-hewan'), dasar: $('#dasar-teks'),
  sumber: $('#sumber'), kabar: $('#kabar'), bilah: $('meta[name="theme-color"]'),
};

/* ---------- 2. Warna menurut umur ---------- */
const uraiHex = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const keLinear = (n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
const keSrgb = (n) => (n <= 0.0031308 ? n * 12.92 : 1.055 * n ** (1 / 2.4) - 0.055);

/* Dicampur di ruang warna OKLab, supaya peralihannya tidak lewat abu-abu. */
function keOklab(hex) {
  const [r, g, b] = uraiHex(hex).map(keLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function dariOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((n) => jepit(n));
}
const campurLab = (a, b, n) => a.map((x, i) => campur(x, b[i], n));
const tulisWarna = (lab, alfa = 1) => `rgb(${dariOklab(lab).map((n) => Math.round(keSrgb(n) * 255)).join(' ')} / ${alfa})`;
const tulisHex = (lab) => `#${dariOklab(lab).map((n) => Math.round(keSrgb(n) * 255).toString(16).padStart(2, '0')).join('')}`;
const terangnya = (lab) => {
  const [r, g, b] = dariOklab(lab);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/* umur 0..1, langit atas, tengah, bawah, tinta bukit, air atas, air bawah.
   Terangnya melompat di antara 0.515 dan 0.545: di situ matahari terbit, dan
   tulisannya ganti dari putih ke gelap. Kalau warnanya diganti, jaga supaya
   sebelum lompatan tetap cukup gelap dan sesudahnya cukup terang. */
const LANGIT = [
  [0.00, '#061627', '#0F3045', '#2C6470', '#04101B', '#1E4F5C', '#0A2C3A'],
  [0.22, '#0F2447', '#25406F', '#6C78A4', '#0A1B30', '#3C5184', '#123049'],
  [0.42, '#1F376B', '#434F8B', '#C08197', '#0F1B38', '#615B8B', '#1D3A5C'],
  [0.515, '#26407A', '#4A5695', '#E29894', '#121E3E', '#72648C', '#214263'],
  [0.545, '#6F98CA', '#A8ADD5', '#F8B49E', '#25395E', '#E0B4AA', '#24506E'],
  [0.72, '#79AEDA', '#C4CCE2', '#FFC495', '#3D5E73', '#ECC2A2', '#215873'],
  [1.00, '#86C5E8', '#CDE7E6', '#FFE59B', '#528F7F', '#BFE0CE', '#125B66'],
].map(([kapan, ...warna]) => [kapan, warna.map(keOklab)]);

const JEJAK_WARNA = [[0, '#10314B'], [0.25, '#3F4FA0'], [0.5, '#A0579F'], [0.75, '#E8605F'], [1, '#F29A1F']]
  .map(([kapan, hex]) => [kapan, keOklab(hex)]);
const warnaJejak = (u) => {
  const i = Math.max(1, JEJAK_WARNA.findIndex(([kapan]) => kapan >= u));
  const [a, wa] = JEJAK_WARNA[i - 1];
  const [b, wb] = JEJAK_WARNA[i];
  return tulisWarna(campurLab(wa, wb, antara(u, a, b)));
};

const PUTIH = keOklab('#FFFFFF');
const TINTA = keOklab('#0C2233');
const MADU = [keOklab('#FFD98A'), keOklab('#F0831A')]; // garis umur: malam, siang
const suasana = { u: -1, teks: '#F4FAF6', siang: 0, langit: '#061627' };

/* Warna bilah browser di HP ikut langit, atau ikut laut kalau sedang menyelam. */
const warnaiBilah = () => { el.bilah.content = el.atas.classList.contains('di-laut') ? '#0A2D4C' : suasana.langit; };

function warnai(u) {
  if (Math.abs(u - suasana.u) < 0.0012) return;
  suasana.u = u;
  suasana.siang = antara(u, 0.42, 0.7);
  const i = Math.max(1, LANGIT.findIndex(([kapan]) => kapan >= u));
  const n = antara(u, LANGIT[i - 1][0], LANGIT[i][0]);
  const [l1, l2, l3, tinta, a1, a2] = LANGIT[i][1].map((w, k) => campurLab(LANGIT[i - 1][1][k], w, n));
  const gelap = terangnya(campurLab(l1, l2, 0.8)) < 0.2;
  suasana.teks = gelap ? '#F4FAF6' : '#0C2233';

  const akar = document.documentElement.style;
  const pasang = {
    l1: tulisWarna(l1), l2: tulisWarna(l2), l3: tulisWarna(l3),
    g1: tulisWarna(campurLab(l3, tinta, 0.44)), g2: tulisWarna(campurLab(l3, tinta, 0.7)),
    g3: tulisWarna(campurLab(l3, tinta, 0.87)), g4: tulisWarna(campurLab(tinta, TINTA, 0.45)),
    a1: tulisWarna(a1), a2: tulisWarna(a2), awan: tulisWarna(campurLab(l3, PUTIH, 0.25)),
    teks: suasana.teks, 'teks-balik': gelap ? '#0C2233' : '#F4FAF6',
    'teks-air': terangnya(campurLab(a1, a2, 0.25)) < 0.2 ? '#F4FAF6' : '#0C2233',
    garis: tulisWarna(campurLab(...MADU, suasana.siang)),
    sinar: antara(u, 0.32, 0.92).toFixed(3), matahari: antara(u, 0.66, 0.74).toFixed(3),
  };
  for (const [nama, nilai] of Object.entries(pasang)) akar.setProperty(`--${nama}`, nilai);
  el.bolaMatahari.setAttribute('cy', campur(790, sempit() ? 506 : 584, antara(u, 0.66, 1)).toFixed(1));
  panggung.bintang.canvas.style.opacity = (1 - antara(u, 0.04, 0.4)).toFixed(3);
  suasana.langit = tulisHex(l1);
  warnaiBilah();
}

/* ---------- 3. Hidupnya ---------- */
const hidupBaru = (ke, nama = '') => ({
  umur: 0, dekat: 0, pergi: 0, nama, ke, selesai: false, cepat: false, jejak: [], rasio: 1.6,
});
let hidup = hidupBaru(1);
let kunjungan = 0; // detik, selama halaman ini benar-benar dilihat
let laju = 1;
const LAJU_CEPAT = 15;

const panggilan = () => hidup.nama || 'Dia';
const panggilanKecil = () => hidup.nama || 'lalatnya';
const bagianUmur = () => jepit(hidup.umur / UMUR_LALAT);

function simpanHidup() {
  const { jejak, ...sisanya } = hidup;
  const lompat = Math.max(1, Math.ceil(jejak.length / 1400));
  simpanan.taruh({
    ...sisanya, waktu: Date.now(),
    jejak: jejak.filter((_, i) => i % lompat === 0).map(([x, y, u]) => [+x.toFixed(4), +y.toFixed(4), +u.toFixed(3)]),
  });
}

/* Waktu tetap jalan walau halamannya ditutup. Kalau pengunjung kembali
   sebelum lima menit, lalatnya masih yang tadi. */
let ditinggal = 0; // detik, sejak halaman ini terakhir ditutup

function lanjutkanHidup() {
  const tadi = simpanan.ambil();
  const lengkap = tadi && Number.isFinite(tadi.umur) && Number.isFinite(tadi.waktu) && Array.isArray(tadi.jejak);
  if (!lengkap) return TEKS.sapaan;
  const ke = (Number(tadi.ke) || 1) + 1;
  if (tadi.selesai) {
    hidup = hidupBaru(ke);
    return TEKS.sapaan;
  }
  const jeda = Math.max(0, (Date.now() - tadi.waktu) / 1000);
  if (tadi.umur + jeda >= UMUR_LALAT) {
    hidup = hidupBaru(ke);
    return isiTeks(TEKS.terlewat, { jam: formatJam.format(tadi.waktu + (UMUR_LALAT - tadi.umur) * 1000) });
  }
  ditinggal = jeda;
  hidup = {
    ...hidupBaru(ke - 1), ...tadi,
    nama: typeof tadi.nama === 'string' ? tadi.nama.slice(0, 16) : '', dekat: Number(tadi.dekat) || 0, pergi: Number(tadi.pergi) || 0,
    jejak: tadi.jejak.filter((titik) => Array.isArray(titik) && titik.length === 3 && titik.every(Number.isFinite)),
  };
  return TEKS.kembali;
}

/* ---------- 4. Panggung: kanvas dan cahaya ---------- */
const panggung = {
  L: 0, T: 0, skala: 1, terlihat: true,
  air: 0.802, // letak garis air, dalam bagian tinggi panggung
  bintang: $('#bintang').getContext('2d'), jejak: $('#jejak').getContext('2d'), hidup: $('#hidup').getContext('2d'),
};
const sempit = () => panggung.L < 860;

/* Cahayanya adalah pengunjung. */
const cahaya = { x: 0, y: 0, keX: 0, keY: 0, digeser: false };

function ukurPanggung() {
  const L = el.fajar.clientWidth;
  const T = el.fajar.clientHeight;
  if (L === panggung.L && T === panggung.T) return;
  const lamaL = panggung.L || L;
  const lamaT = panggung.T || T;
  const rapat = Math.min(devicePixelRatio || 1, 2);
  // gambarnya 1600 x 900 dan airnya mulai di 722; ikuti cara SVG-nya dipotong
  const tinggiAir = 178 * Math.max(L / 1600, T / 900);
  Object.assign(panggung, { L, T, skala: jepit(L / 1250, 0.6, 1.05), air: 1 - tinggiAir / T });
  el.fajar.style.setProperty('--tinggi-air', `${tinggiAir.toFixed(1)}px`);
  for (const kanvas of [panggung.bintang, panggung.jejak, panggung.hidup]) {
    kanvas.canvas.width = Math.round(L * rapat);
    kanvas.canvas.height = Math.round(T * rapat);
    kanvas.setTransform(rapat, 0, 0, rapat, 0, 0);
  }
  for (const benda of [lalat, teman, cahaya]) {
    benda.x *= L / lamaL;
    benda.y *= T / lamaT;
  }
  cahaya.keX *= L / lamaL;
  cahaya.keY *= T / lamaT;
  // di layar sempit hanya bagian tengah pemandangan yang kelihatan
  for (const benda of [el.matahari, el.pantulan]) benda.setAttribute('transform', `translate(${sempit() ? 690 : 1056} 0)`);
  gambarBintang();
  if (hidup.selesai) {
    siapkanGaris();
    gambarAkhir(goresan);
  }
}

function gambarBintang() {
  const c = panggung.bintang;
  const { L, T } = panggung;
  c.clearRect(0, 0, L, T);
  c.fillStyle = '#F2FBF6';
  const jumlah = Math.round(jepit((L * T) / 9000, 50, 170));
  for (let i = 0; i < jumlah; i++) {
    c.globalAlpha = 0.18 + Math.random() ** 3 * 0.75;
    c.beginPath();
    c.arc(Math.random() * L, Math.random() ** 1.4 * T * 0.66, 0.5 + Math.random() ** 4 * 1.4, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
}

let sentuhanTerakhir = null;
function geserCahaya(peristiwa) {
  // browser kadang mengirim satu gerakan palsu waktu halaman baru dibuka
  const titik = `${peristiwa.clientX},${peristiwa.clientY}`;
  const palsu = peristiwa.type === 'pointermove' && !cahaya.digeser && (!sentuhanTerakhir || sentuhanTerakhir === titik);
  sentuhanTerakhir = titik;
  if (palsu) return;
  cahaya.digeser = true;
  const kotak = el.fajar.getBoundingClientRect();
  if (peristiwa.clientY > kotak.bottom) return;
  cahaya.keX = jepit(peristiwa.clientX - kotak.left, 10, panggung.L - 10);
  cahaya.keY = jepit(peristiwa.clientY - kotak.top, 10, panggung.T * 0.84);
}

/* ---------- 5. Terbang ---------- */
const lalat = { x: 0, y: 0, vx: 0, vy: 0, arah: 1, hadap: 1, miring: 0, kepak: 0, keX: 0, keY: 0, sisa: 0, tidur: 0 };
const teman = { x: 0, y: 0, vx: 0, vy: 0, arah: -1, hadap: -1, miring: 0, kepak: 0, ada: false };
let riakAir = [];
let jamTerbang = 0;

/* Bagian-bagian hidupnya, dalam 0..1 */
const FASE = { muncul: 0.012, berdua: [0.415, 0.49], bertelur: [0.735, 0.785], turun: 0.955 };
const di = (u, [a, b]) => u >= a && u < b;

const goyang = (t, benih) => Math.sin(t * 1.3 + benih) * 0.5 + Math.sin(t * 2.9 + benih * 2.1) * 0.3 + Math.sin(t * 5.3 + benih * 0.7) * 0.2;

function pilihTujuan(u) {
  const { L, T, skala } = panggung;
  const lebih = sempit()
    ? { x: [0.1, 0.9], y: [0.52, 0.73] }
    : { x: [0.46, 0.94], y: [0.13, 0.7] };
  if (panggung.terlihat && Math.random() < 0.8) {
    const sudut = acak(0, Math.PI * 2);
    const jarak = acak(18, 118) * skala;
    lalat.keX = cahaya.x + Math.cos(sudut) * jarak;
    lalat.keY = cahaya.y + Math.sin(sudut) * jarak * 0.8;
    lalat.sisa = acak(0.5, 1.5);
  } else {
    lalat.keX = acak(...lebih.x) * L;
    lalat.keY = acak(...lebih.y) * T;
    lalat.sisa = acak(1.1, 2.4);
  }
  // makin tua, terbangnya makin rendah dan tidak buru-buru
  const tua = antara(u, 0.8, FASE.turun);
  lalat.keY = Math.min(campur(lalat.keY, T * 0.72, tua * 0.6), T * (panggung.air - 0.045));
  lalat.sisa *= 1 + tua;
}

function gerakkan(siapa, dt, { kuat = 5.2, rem = 2.5, usil = 1, cepatMaks = 330, benih = 0 }) {
  const { skala } = panggung;
  const lambat = hematGerak() ? 0.35 : 1;
  siapa.vx += ((siapa.keX - siapa.x) * kuat - siapa.vx * rem + goyang(jamTerbang, benih) * 520 * usil * skala) * dt;
  siapa.vy += ((siapa.keY - siapa.y) * kuat - siapa.vy * rem + (goyang(jamTerbang, benih + 9) * 420 + Math.sin(jamTerbang * 8.4 + benih) * 380) * usil * skala) * dt;
  const kencang = Math.hypot(siapa.vx, siapa.vy);
  const batas = cepatMaks * skala;
  if (kencang > batas) {
    siapa.vx *= batas / kencang;
    siapa.vy *= batas / kencang;
  }
  siapa.x += siapa.vx * dt * lambat;
  siapa.y += siapa.vy * dt * lambat;
  if (Math.abs(siapa.vx) > 26 * skala) siapa.arah = Math.sign(siapa.vx);
  siapa.hadap += (siapa.arah - siapa.hadap) * jepit(dt * 11);
  siapa.miring += (jepit(siapa.vy / 420, -0.5, 0.5) * 0.7 - siapa.miring) * jepit(dt * 7);
  // naik dengan mengepak, turun dengan melayang
  const tenaga = siapa.vy < 20 ? 1 : 0.22;
  siapa.kepak = hematGerak() ? 0 : Math.sin(jamTerbang * 62 + benih) * tenaga;
}

function langkah(dt) {
  const { L, T, skala } = panggung;
  hidup.umur = Math.min(UMUR_LALAT, hidup.umur + dt);
  jamTerbang += dt;
  const u = bagianUmur();

  if (u < FASE.muncul) {
    // naik dari permukaan air
    lalat.keX = L * (sempit() ? 0.6 : 0.66);
    lalat.keY = T * campur(panggung.air, sempit() ? 0.66 : 0.5, antara(u, 0.002, FASE.muncul));
    gerakkan(lalat, dt, { usil: 0.25, cepatMaks: 150 });
  } else if (di(u, FASE.berdua)) {
    const t = jamTerbang;
    const tengahX = L * (sempit() ? 0.5 : 0.68) + Math.sin(t * 0.55) * L * 0.11;
    const tengahY = T * (sempit() ? 0.62 : 0.38) + Math.sin(t * 0.83) * T * 0.07;
    lalat.keX = tengahX + Math.cos(t * 3.1) * 46 * skala;
    lalat.keY = tengahY + Math.sin(t * 3.1) * 32 * skala;
    Object.assign(teman, { keX: tengahX - Math.cos(t * 3.1) * 46 * skala, keY: tengahY - Math.sin(t * 3.1) * 32 * skala });
    gerakkan(lalat, dt, { kuat: 9, rem: 3.4, usil: 0.5 });
  } else if (di(u, FASE.bertelur)) {
    // turun menyentuh air beberapa kali
    const maju = antara(u, ...FASE.bertelur);
    const sentuh = Math.abs(Math.sin(maju * Math.PI * 4));
    lalat.keX = L * campur(0.82, sempit() ? 0.3 : 0.5, maju);
    lalat.keY = T * campur(panggung.air + 0.012, panggung.air - 0.13, sentuh);
    gerakkan(lalat, dt, { kuat: 11, rem: 4.6, usil: 0.12 });
    if (lalat.y > T * (panggung.air - 0.004) && !lalat.basah) tambahRiak(lalat.x, T * (panggung.air + 0.016));
    lalat.basah = lalat.y > T * (panggung.air - 0.012);
  } else if (u >= FASE.turun) {
    const maju = antara(u, FASE.turun, 0.994);
    if (!lalat.pulang) lalat.pulang = { x: lalat.x, y: lalat.y, ke: jepit(lalat.x + lalat.arah * 120 * skala, L * 0.2, L * 0.78) };
    const halus = 1 - (1 - maju) ** 1.6;
    lalat.keX = campur(lalat.pulang.x, lalat.pulang.ke, halus) + Math.sin(maju * 13) * 34 * skala * (1 - maju);
    lalat.keY = campur(lalat.pulang.y, T * (panggung.air + 0.058), halus);
    gerakkan(lalat, dt, { kuat: 7, rem: 4.4, usil: 0.1 * (1 - maju), cepatMaks: 150 });
    if (u > 0.99 && !lalat.mendarat) {
      lalat.mendarat = true;
      tambahRiak(lalat.x, T * (panggung.air + 0.07));
    }
    lalat.tidur = antara(u, 0.988, 1);
  } else {
    lalat.sisa -= dt;
    if (lalat.sisa <= 0) pilihTujuan(u);
    gerakkan(lalat, dt, { cepatMaks: campur(350, 170, u) });
    lalat.y = Math.min(lalat.y, T * (panggung.air - 0.02));
  }

  // yang satu lagi: datang, menari sebentar, lalu pergi
  const [mulai, usai] = FASE.berdua;
  if (u > mulai - 0.012 && u < usai + 0.03) {
    if (!teman.ada) Object.assign(teman, { ada: true, x: L + 60, y: T * 0.2, vx: 0, vy: 0, keX: L * 0.8, keY: T * 0.3 });
    if (u >= usai) Object.assign(teman, { keX: L + 260, keY: T * 0.08 });
    gerakkan(teman, dt, { kuat: u >= usai ? 1.6 : 8, rem: u >= usai ? 1.4 : 3.2, usil: 0.6, benih: 4 });
  } else {
    teman.ada = false;
  }

  const dekat = Math.hypot(lalat.x - cahaya.x, lalat.y - cahaya.y) < 165 * skala;
  if (dekat && panggung.terlihat) hidup.dekat += dt;
  catatJejak(u);
}

/* Waktu halamannya ditinggal, dia tetap terbang. Bagian yang tidak
   dilihat dihitung sekaligus begitu pengunjung kembali. */
function terbangSendiri(detik) {
  const sisaUmur = UMUR_LALAT - hidup.umur;
  const sampaiUmur = Math.min(UMUR_LALAT, hidup.umur + detik);
  const { terlihat } = panggung;
  panggung.terlihat = false; // tidak digambar, dan tidak dihitung menemani
  for (let sisa = Math.min(detik, sisaUmur); sisa > 0; sisa -= 0.025) langkah(Math.min(0.025, sisa));
  panggung.terlihat = terlihat;
  hidup.umur = sampaiUmur;
  hidup.pergi += detik;
  if (detik > 5 && detik >= sisaUmur) hidup.pukul = Date.now() - (detik - sisaUmur) * 1000;
  riakAir = [];
}

function catatJejak(u) {
  const { L, T, skala } = panggung;
  const akhir = hidup.jejak.at(-1);
  if (akhir && Math.hypot(akhir[0] * L - lalat.x, akhir[1] * T - lalat.y) < 6 * skala) return;
  if (panggung.terlihat && akhir) {
    const c = panggung.jejak;
    c.strokeStyle = suasana.teks;
    c.globalAlpha = 0.26;
    c.lineWidth = 1.3;
    c.lineCap = 'butt';
    c.beginPath();
    c.moveTo(akhir[0] * L, akhir[1] * T);
    c.lineTo(lalat.x, lalat.y);
    c.stroke();
    c.globalAlpha = 1;
  }
  hidup.jejak.push([lalat.x / L, lalat.y / T, u]);
  hidup.rasio = L / T;
}

const tambahRiak = (x, y) => riakAir.push({ x, y, t: 0 });

/* ---------- 6. Menggambar lalat dan sekitarnya ---------- */

/* Lalat sehari menghadap ke kanan, titik (0,0) di dadanya. */
function gambarLalat(c, { x, y, besar = 1, hadap = 1, miring = 0, kepak = 0, siang = 0, tua = 0, tidur = 0, alfa = 1 }) {
  c.save();
  c.translate(x, y);
  c.scale((Math.abs(hadap) < 0.12 ? 0.12 * (Math.sign(hadap) || 1) : hadap) * besar, besar);
  c.rotate(miring);
  c.globalAlpha *= alfa;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const terang = siang > 0.5;
  const badan = terang ? ['#6E4F68', '#8E6C86', '#4A3246'] : ['#B493AE', '#D3B7CC', '#7C5D78'];

  // ekor: dua panjang, satu pendek
  c.strokeStyle = badan[terang ? 0 : 1];
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(-33, -9); c.quadraticCurveTo(-62, -22, -96, -46);
  c.moveTo(-33, -8); c.quadraticCurveTo(-66, -14, -102, -22);
  c.moveTo(-33, -9); c.quadraticCurveTo(-46, -14, -58, -21);
  c.stroke();

  const sayap = (sudut, alfaSayap, susut) => {
    c.save();
    c.translate(10, -5);
    c.rotate(sudut);
    c.scale(susut, susut);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-12, -20, -24, -46, -20, -66);
    c.bezierCurveTo(-17, -76, -2, -80, 9, -71);
    c.bezierCurveTo(19, -61, 18, -40, 11, -22);
    c.bezierCurveTo(8, -12, 5, -4, 0, 0);
    c.fillStyle = `rgb(255 252 246 / ${alfaSayap})`;
    c.fill();
    c.strokeStyle = terang ? `rgb(84 58 80 / ${0.75 * alfaSayap + 0.2})` : `rgb(255 255 255 / ${alfaSayap})`;
    c.lineWidth = 0.9;
    c.stroke();
    c.lineWidth = 0.55;
    c.beginPath();
    for (const [a, b, p, q] of [[-7, -30, -16, -66], [-4, -32, -8, -74], [0, -34, 1, -75], [4, -30, 9, -68], [6, -24, 14, -52]]) {
      c.moveTo(0, -2);
      c.quadraticCurveTo(a, b, p, q);
    }
    c.moveTo(-17, -46); c.quadraticCurveTo(-2, -50, 15, -44);
    c.moveTo(-20, -60); c.quadraticCurveTo(-4, -64, 14, -58);
    if (tua > 0.55) { c.moveTo(-14, -70); c.lineTo(-9, -60); c.lineTo(-6, -68); } // sayapnya mulai sobek
    c.stroke();
    c.restore();
  };
  sayap(campur(-0.18 + kepak * 0.5, 1.25, tidur), 0.34, 0.95);
  c.fillStyle = 'rgb(255 252 246 / .35)';
  c.beginPath();
  c.moveTo(4, -4); c.bezierCurveTo(-8, -10, -20, -20, -18, -30); c.bezierCurveTo(-10, -36, 4, -26, 7, -10);
  c.fill();

  // perut beruas, melengkung ke atas
  for (let i = 9; i >= 0; i--) {
    const n = i / 9;
    c.fillStyle = badan[i % 2 ? 0 : 1];
    c.beginPath();
    c.ellipse(4 - n * 38, 1 - n * n * 10, 3.4, 4.6 - n * 2.7, -0.2 - n * 0.5, 0, 7);
    c.fill();
  }
  // dada, kaki, kepala
  c.fillStyle = badan[0];
  c.beginPath(); c.ellipse(10, -1, 9, 6.6, -0.15, 0, 7); c.fill();
  c.fillStyle = badan[1];
  c.beginPath(); c.ellipse(10, -3.4, 6.4, 2.6, -0.15, 0, 7); c.fill();
  c.strokeStyle = badan[2];
  c.lineWidth = 1.1;
  c.beginPath();
  c.moveTo(14, 4); c.lineTo(20, 9); c.lineTo(25, 8);
  c.moveTo(10, 5); c.lineTo(12, 12); c.lineTo(9, 15);
  c.moveTo(5, 5); c.lineTo(3, 11); c.lineTo(-1, 13);
  c.moveTo(23, -5.5); c.lineTo(27, -10);
  c.moveTo(22, -6); c.lineTo(24, -11);
  c.stroke();
  c.fillStyle = badan[2];
  c.beginPath(); c.ellipse(20.5, -2, 4.4, 4.2, 0, 0, 7); c.fill();
  c.fillStyle = '#2B1826';
  c.beginPath(); c.arc(21.8, -3, 2.9, 0, 7); c.fill();
  c.fillStyle = '#FFFFFF';
  c.beginPath(); c.arc(22.7, -4, 0.9, 0, 7); c.fill();
  sayap(campur(-0.42 + kepak * 0.62, -1.35, tidur), 0.6, 1);
  c.restore();
}

function gambarCahaya(c) {
  const { T, skala } = panggung;
  const { siang } = suasana;
  const jari = 190 * skala;
  const rona = siang > 0.5 ? '255 158 54' : '255 222 150';
  const gradasi = c.createRadialGradient(cahaya.x, cahaya.y, 0, cahaya.x, cahaya.y, jari);
  gradasi.addColorStop(0, `rgb(${rona} / ${campur(0.62, 0.5, siang)})`);
  gradasi.addColorStop(0.16, `rgb(${rona} / ${campur(0.3, 0.24, siang)})`);
  gradasi.addColorStop(1, `rgb(${rona} / 0)`);
  c.fillStyle = gradasi;
  c.fillRect(cahaya.x - jari, cahaya.y - jari, jari * 2, jari * 2);
  c.fillStyle = siang > 0.5 ? '#FF9E36' : '#FFF6DC';
  c.beginPath();
  c.arc(cahaya.x, cahaya.y, 6 * skala + 1, 0, 7);
  c.fill();
  // pantulannya di air
  const p = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  p.addColorStop(0, `rgb(${rona} / ${campur(0.34, 0.12, siang)})`);
  p.addColorStop(1, `rgb(${rona} / 0)`);
  c.save();
  c.beginPath();
  c.rect(0, T * panggung.air, panggung.L, T);
  c.clip();
  c.translate(cahaya.x, T * (panggung.air + 0.05));
  c.scale(40 * skala, T * 0.13);
  c.fillStyle = p;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

let labelSampai = 0; // detik kunjungan; label "kamu" dan "dia" hilang setelahnya

function gambarPanggung(dt) {
  const c = panggung.hidup;
  const { L, T, skala } = panggung;
  c.clearRect(0, 0, L, T);

  if (!cahaya.digeser) { // belum disentuh: bergoyang sendiri
    cahaya.keX = L * (sempit() ? 0.66 : 0.72) + Math.sin(jamTerbang * 0.5) * 22 * skala;
    cahaya.keY = T * (sempit() ? 0.66 : 0.42) + Math.cos(jamTerbang * 0.7) * 14 * skala;
  }
  cahaya.x += (cahaya.keX - cahaya.x) * jepit(dt * 9);
  cahaya.y += (cahaya.keY - cahaya.y) * jepit(dt * 9);
  if (!hidup.selesai) gambarCahaya(c);

  riakAir = riakAir.filter((r) => r.t < 2.6);
  for (const r of riakAir) {
    r.t += dt;
    c.strokeStyle = `rgb(255 255 255 / ${0.7 * (1 - r.t / 2.6)})`;
    c.lineWidth = 1.6;
    for (const susul of [0, 0.35]) {
      const jari = Math.max(0, r.t - susul) * 34 * skala;
      c.beginPath();
      c.ellipse(r.x, r.y, jari, jari * 0.28, 0, 0, 7);
      c.stroke();
    }
  }

  const u = bagianUmur();
  const umum = { siang: suasana.siang, besar: 0.98 * skala };
  if (teman.ada) gambarLalat(c, { ...umum, ...teman, besar: 0.86 * skala, alfa: 0.92 });
  const apung = lalat.tidur ? Math.sin(jamTerbang * 1.4) * 2 * lalat.tidur : 0;
  gambarLalat(c, { ...umum, ...lalat, y: lalat.y + apung, tua: u, alfa: antara(u, 0, 0.004) });

  if (kunjungan < labelSampai && !hidup.selesai) {
    c.globalAlpha = jepit(labelSampai - kunjungan);
    c.fillStyle = suasana.teks;
    c.font = `600 ${sempit() ? 16 : 17}px Commissioner, sans-serif`;
    c.textAlign = 'left';
    const label = (teks, x, y) => c.fillText(teks, jepit(x, 8, L - c.measureText(teks).width - 8), y);
    label(matchMedia('(hover: none)').matches ? 'kamu (sentuh untuk pindah)' : 'kamu', cahaya.x + 15, cahaya.y + 27);
    label(hidup.nama || 'dia', lalat.x + 30 * skala, lalat.y - 42 * skala);
    c.globalAlpha = 1;
  }
}

/* Jejaknya memudar pelan, seperti ditelan pagi. Dikerjakan sesekali saja,
   karena memudar sedikit-sedikit tiap bingkai tidak pernah sampai habis. */
let sejakPudar = 0;
function pudarkanJejak(dt) {
  sejakPudar += dt;
  if (sejakPudar < 0.5) return;
  const c = panggung.jejak;
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = `rgb(0 0 0 / ${jepit(sejakPudar * 0.075, 0, 0.3)})`;
  sejakPudar = 0;
  c.fillRect(0, 0, panggung.L, panggung.T);
  c.globalCompositeOperation = 'source-over';
}

/* ---------- 7. Tulisan yang mengikuti umur ---------- */
let kalimatKe = -1;

function tulisUmur() {
  const u = bagianUmur();
  const tahun = Math.floor(u * UMUR_MANUSIA);
  if (el.umur.textContent !== String(tahun)) {
    el.umur.textContent = tahun;
    el.umur.closest('strong').style.setProperty('--tebal', Math.round(campur(860, 140, u)));
  }
  const ke = KALIMAT.findLastIndex(([mulai]) => tahun >= mulai);
  if (ke !== kalimatKe && ke >= 0) {
    kalimatKe = ke;
    el.kalimat.replaceChildren(...utuh(KALIMAT[ke][1]));
    el.kalimat.classList.remove('baru');
    void el.kalimat.offsetWidth;
    el.kalimat.classList.add('baru');
  }
  tulisAngka(el.umurAsli, lama(Math.floor(hidup.umur)));
  tulisAngka(el.sisa, hidup.selesai ? 'selesai' : `sisa ${jamMenit(Math.ceil(UMUR_LALAT - hidup.umur))}`);
  el.garis.style.setProperty('--maju', u.toFixed(4));
  el.garis.setAttribute('aria-valuenow', Math.round(u * 100));
}

function tulisJudulTab() {
  if (hidup.selesai) {
    document.title = `${panggilan() === 'Dia' ? 'Lalatnya' : hidup.nama} sudah selesai`;
    return;
  }
  // waktu tab ini ditinggal, umurnya tetap bertambah
  const lewat = document.hidden ? (Date.now() - terakhir) / 1000 : 0;
  const umur = Math.min(UMUR_LALAT, hidup.umur + lewat);
  document.title = umur >= UMUR_LALAT
    ? `${hidup.nama || 'Lalatnya'} sudah selesai`
    : `${hidup.nama || 'Lalatnya'} ${Math.floor((umur / UMUR_LALAT) * UMUR_MANUSIA)} tahun`;
}

function pasangNama() {
  el.nama.textContent = panggilan();
  el.tombolNama.textContent = hidup.nama ? 'Ganti nama' : 'Beri nama';
}

function tutupIsianNama(dipakai) {
  if (dipakai) hidup.nama = el.isianNama.value.replace(/\s+/g, ' ').trim();
  el.formNama.hidden = true;
  el.tombolNama.hidden = false;
  pasangNama();
}

/* ---------- 8. Selesai: seluruh hidupnya jadi satu garis ---------- */
function muatkan(titik, rasio, kotak) {
  const px = titik.map(([x, y, u]) => [x * rasio, y, u]);
  const xs = px.map((p) => p[0]);
  const ys = px.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const skala = Math.min(kotak.l / Math.max(0.05, x1 - x0), kotak.t / Math.max(0.05, y1 - y0));
  const geserX = kotak.x + (kotak.l - (x1 - x0) * skala) / 2;
  const geserY = kotak.y + (kotak.t - (y1 - y0) * skala) / 2;
  return px.map(([x, y, u]) => [geserX + (x - x0) * skala, geserY + (y - y0) * skala, u]);
}

/* Satu garis dari awal sampai akhir. Warnanya adalah warna langit pada
   saat itu: biru waktu masih gelap, jingga waktu matahari terbit.
   Mengembalikan titik berikutnya, supaya goresannya bisa dilanjutkan. */
function goresGaris(c, titik, tebal, dari, sampai) {
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.lineWidth = tebal;
  let i = dari;
  while (i < sampai - 1) {
    const usai = Math.min(i + 6, sampai - 1);
    c.strokeStyle = warnaJejak(titik[i][2]);
    c.beginPath();
    c.moveTo((titik[i - 1][0] + titik[i][0]) / 2, (titik[i - 1][1] + titik[i][1]) / 2);
    for (; i < usai; i++) {
      c.quadraticCurveTo(titik[i][0], titik[i][1], (titik[i][0] + titik[i + 1][0]) / 2, (titik[i][1] + titik[i + 1][1]) / 2);
    }
    c.stroke();
  }
  return i;
}

function kotakGaris() {
  const { L, T } = panggung;
  if (sempit()) {
    const atas = el.kisah.offsetTop + el.kisah.offsetHeight + 16;
    const sampaiAir = T * (panggung.air - 0.012) - atas;
    // di HP yang pendek, garisnya boleh lewat ke atas air
    return { x: 24, y: atas, l: L - 48, t: sampaiAir > 150 ? sampaiAir : T - 62 - atas };
  }
  const kiri = Math.max(L * 0.5, el.kisah.offsetLeft + el.kisah.offsetWidth + 30);
  return { x: kiri, y: T * 0.15, l: L - kiri - el.kisah.offsetLeft, t: T * 0.57 };
}

let goresan = 0; // 0..1, seberapa jauh garisnya sudah digambar ulang
let garisAkhir = { titik: [], lanjut: 1 };

function siapkanGaris() {
  panggung.jejak.clearRect(0, 0, panggung.L, panggung.T);
  garisAkhir = { titik: hidup.jejak.length < 4 ? [] : muatkan(hidup.jejak, hidup.rasio, kotakGaris()), lanjut: 1 };
}

/* Hanya bagian yang belum ada yang digores, jadi HP lama tetap lancar. */
function gambarAkhir(bagian) {
  const { titik, lanjut } = garisAkhir;
  garisAkhir.lanjut = goresGaris(panggung.jejak, titik, sempit() ? 1.5 : 2, lanjut, Math.floor(titik.length * bagian));
}

function selesaikan() {
  if (!el.formNama.hidden) tutupIsianNama(true); // namanya sedang diketik: tetap dipakai
  hidup.selesai = true;
  laju = 1;
  lalat.tidur = 1;
  const dekat = hidup.dekat;
  const setara = lama(Math.max(1, Math.round((dekat / UMUR_LALAT) * UMUR_MANUSIA)) * TAHUN);
  el.sJudul.textContent = TEKS.selesai;
  el.sDekat.replaceChildren(...utuh(dekat > UMUR_LALAT * 0.04
    ? isiTeks(TEKS.dekat, { nama: panggilan(), lama: lama(Math.floor(dekat)), setara })
    : isiTeks(TEKS.jauh, { nama: panggilan() })));
  el.sCatatan.replaceChildren(...utuh([
    hidup.pukul
      ? isiTeks(TEKS.pergiSelesai, { nama: panggilan(), jam: formatJam.format(hidup.pukul) })
      : hidup.pergi > 5 && isiTeks(TEKS.pergi, { lama: lama(Math.floor(hidup.pergi)) }),
    hidup.cepat && TEKS.dipercepat,
  ].filter(Boolean).join(' ')));
  el.sCatatan.hidden = !el.sCatatan.textContent;
  el.sAnak.replaceChildren(...utuh(TEKS.anak));
  el.kHidup.hidden = true;
  el.kSelesai.hidden = false;
  el.fajar.classList.add('usai');
  el.laju.hidden = true;
  goresan = hematGerak() ? 1 : 0;
  tulisUmur();
  tulisJudulTab();
  simpanHidup();
  siapkanGaris();
  gambarAkhir(goresan);
  if (panggung.terlihat) el.sJudul.focus({ preventScroll: true });
  else kabari(isiTeks(TEKS.kabarSelesai, { nama: panggilanKecil() }), 'Naik', () => el.fajar.scrollIntoView());
  siapkanBerkas();
}

/* Lalat berikutnya. Aslinya butuh dua tahun, di sini dua detik. */
async function lalatBerikutnya() {
  el.kSelesai.hidden = true;
  el.fajar.classList.remove('usai');
  el.jeda.textContent = TEKS.jeda;
  el.jeda.hidden = false;
  panggung.jejak.clearRect(0, 0, panggung.L, panggung.T);
  goresan = 1;
  const mulai = performance.now();
  const tempo = hematGerak() ? 1 : 2400;
  await new Promise((beres) => {
    (function mundur(kini) {
      const n = jepit((kini - mulai) / tempo);
      suasana.mundur = 1 - n * n * (3 - 2 * n);
      if (n < 1) requestAnimationFrame(mundur);
      else beres();
    }(mulai));
  });
  suasana.mundur = null;
  hidup = hidupBaru(hidup.ke + 1);
  tataLalat();
  el.jeda.hidden = true;
  el.sapaan.textContent = TEKS.lalatBaru;
  el.kHidup.hidden = false;
  el.laju.hidden = false;
  tulisLaju();
  kalimatKe = -1;
  pasangNama();
  labelSampai = kunjungan + 9;
  simpanHidup();
}

function tataLalat() {
  const { L, T } = panggung;
  const u = bagianUmur();
  const akhir = hidup.jejak.at(-1); // kalau halamannya dibuka lagi, lanjut dari tempat terakhir
  Object.assign(lalat, {
    x: akhir ? akhir[0] * L : L * (sempit() ? 0.56 : 0.64),
    y: akhir ? akhir[1] * T : T * (u < FASE.muncul ? panggung.air + 0.03 : sempit() ? 0.62 : 0.4),
    vx: 0, vy: 0, arah: 1, hadap: 1, sisa: 0, tidur: 0, basah: false, mendarat: false, pulang: null,
  });
  teman.ada = false;
  riakAir = [];
  if (u < FASE.muncul && !akhir) tambahRiak(lalat.x, T * (panggung.air + 0.03));
}

/* ---------- 9. Gambar untuk disimpan dan dibagikan ---------- */
const hurufSiap = () => Promise.all([
  document.fonts.load('500 60px Imbue'), document.fonts.load('600 30px Commissioner'), document.fonts.load('400 30px Commissioner'),
]).catch(() => {});

function potongBaris(c, teks, lebar) {
  const baris = [''];
  for (const kata of teks.split(' ')) {
    const coba = baris.at(-1) ? `${baris.at(-1)} ${kata}` : kata;
    if (c.measureText(coba).width <= lebar || !baris.at(-1)) baris[baris.length - 1] = coba;
    else baris.push(kata);
  }
  return baris;
}

function gambarKartu() {
  const L = 1080;
  const T = 1350;
  const garisAir = 1052;
  const kanvas = document.createElement('canvas');
  kanvas.width = L;
  kanvas.height = T;
  const c = kanvas.getContext('2d');
  const [l1, l2, l3, tinta, a1, a2] = LANGIT.at(-1)[1];

  const langit = c.createLinearGradient(0, 0, 0, garisAir);
  langit.addColorStop(0, tulisWarna(l1));
  langit.addColorStop(0.62, tulisWarna(l2));
  langit.addColorStop(1, tulisWarna(l3));
  c.fillStyle = langit;
  c.fillRect(0, 0, L, T);
  c.fillStyle = '#FFF6D8';
  c.beginPath();
  c.arc(430, 938, 40, 0, 7);
  c.fill();
  // bukit yang sama dengan di halaman
  c.save();
  c.translate(-90, garisAir - 724 * 0.8);
  c.scale(0.8, 0.8);
  for (const [kelas, pekat] of [['g1', 0.44], ['g2', 0.7], ['g3', 0.87]]) {
    c.fillStyle = tulisWarna(campurLab(l3, tinta, pekat));
    c.fill(new Path2D($(`path.${kelas}`).getAttribute('d')));
  }
  c.restore();
  const air = c.createLinearGradient(0, garisAir, 0, T);
  air.addColorStop(0, tulisWarna(campurLab(a1, a2, 0.72)));
  air.addColorStop(0.3, tulisWarna(a2));
  air.addColorStop(1, tulisWarna(campurLab(a2, keOklab('#0A2C3A'), 0.45)));
  c.fillStyle = air;
  c.fillRect(0, garisAir - 2, L, T);

  c.fillStyle = '#0C2233';
  c.textBaseline = 'alphabetic';
  c.font = '520 104px Imbue, "Times New Roman", serif';
  potongBaris(c, TEKS.kartuJudul, 900).forEach((baris, i) => c.fillText(baris, 70, 142 + i * 96));

  if (hidup.jejak.length > 3) {
    const titik = muatkan(hidup.jejak, hidup.rasio, { x: 80, y: 300, l: L - 160, t: 520 });
    const [x, y] = titik.at(-1);
    goresGaris(c, titik, 3, 1, titik.length);
    gambarLalat(c, { x, y, besar: 0.8, siang: 1, tua: 1, tidur: 1 });
  }

  c.fillStyle = '#F4FAF6';
  c.font = '600 37px Commissioner, sans-serif';
  const setara = `${Math.max(1, Math.round((hidup.dekat / UMUR_LALAT) * UMUR_MANUSIA))} tahun`;
  const cerita = hidup.dekat > UMUR_LALAT * 0.04
    ? isiTeks(TEKS.kartuDekat, { nama: panggilan(), lama: lama(Math.floor(hidup.dekat)), setara })
    : isiTeks(TEKS.kartuJauh, { nama: panggilan() });
  potongBaris(c, cerita, 930).forEach((baris, i) => c.fillText(baris, 70, garisAir + 78 + i * 48));
  const diInternet = /^https?:$/.test(location.protocol) && /\.[a-z]{2,}$/i.test(location.hostname);
  const alamat = diInternet ? (location.host + location.pathname).replace(/index\.html$/, '').replace(/\/$/, '') : 'Seumur Lalat';
  c.font = '400 29px Commissioner, sans-serif';
  c.fillText(alamat, 70, T - 52);
  return kanvas;
}

let bisaBagikan = false;
let berkasSiap = null;
async function buatBerkas() {
  await hurufSiap();
  const blob = await new Promise((beres) => gambarKartu().toBlob(beres, 'image/png'));
  const nama = (hidup.nama || 'lalat').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lalat';
  return new File([blob], `jejak-${nama}.png`, { type: 'image/png' });
}
/* HP hanya mengizinkan "bagikan" sesaat setelah tombol disentuh, jadi
   gambarnya disiapkan begitu hidupnya selesai. */
function siapkanBerkas() {
  berkasSiap = null;
  buatBerkas().then((berkas) => { berkasSiap = berkas; }).catch(() => {});
}

async function simpanGambar() {
  el.simpan.disabled = true;
  try {
    const berkas = berkasSiap ?? await buatBerkas();
    const alamat = URL.createObjectURL(berkas);
    const tautan = buat('a', { href: alamat, download: berkas.name });
    document.body.append(tautan);
    tautan.click();
    tautan.remove();
    setTimeout(() => URL.revokeObjectURL(alamat), 10000);
    kabari('Jejaknya tersimpan.');
  } catch {
    kabari('Gagal menyimpan. Coba screenshot saja.');
  }
  el.simpan.disabled = false;
}

async function bagikanGambar() {
  try {
    const berkas = berkasSiap ?? await buatBerkas();
    await navigator.share({ files: [berkas], text: `${TEKS.kartuJudul} ${location.href.split('#')[0]}` });
  } catch (galat) {
    if (galat.name !== 'AbortError') kabari('Gagal membagikan. Coba simpan dulu.');
  }
}

let waktuKabar = 0;
function kabari(teks, tombol, lakukan) {
  clearTimeout(waktuKabar);
  const isi = [buat('span', {}, teks)];
  if (tombol) {
    const t = buat('button', { type: 'button' }, tombol);
    t.addEventListener('click', () => {
      el.kabar.classList.remove('tampil');
      lakukan();
    });
    isi.push(t);
  }
  el.kabar.replaceChildren(...isi);
  el.kabar.classList.add('tampil');
  waktuKabar = setTimeout(() => el.kabar.classList.remove('tampil'), tombol ? 9000 : 3200);
}

/* ---------- 10. Laut: waktu menurut hewan lain ---------- */
const SVG = 'http://www.w3.org/2000/svg';
const kartuHewan = [];
let diLaut = false;

function buatHewan(hewan) {
  const simbol = document.getElementById(hewan.id);
  const gambar = document.createElementNS(SVG, 'svg');
  gambar.setAttribute('viewBox', simbol.getAttribute('viewBox'));
  gambar.setAttribute('aria-hidden', 'true');
  const pakai = document.createElementNS(SVG, 'use');
  pakai.setAttribute('href', `#${hewan.id}`);
  gambar.append(pakai);

  const setara = buat('strong');
  tulisSetara(setara, lama(0)); // diisi dari awal, supaya tinggi halaman tidak berubah waktu digulir
  const artikel = buat('article', {
    class: ['hewan', hewan.id, hewan.ukuran, hewan.gelembung && 'gelembung'].filter(Boolean).join(' '), id: `${hewan.id}-di-sini`,
  },
  buat('div', { class: 'gambar', style: `--lama: ${acak(6, 9).toFixed(1)}s` }, gambar),
  buat('div', { class: 'cerita' },
    buat('h3', {}, hewan.nama),
    buat('p', { class: 'hidupnya' }, hewan.hidup),
    buat('p', { class: 'setara' }, hewan.pembuka ?? 'Buat dia, kamu sudah di sini', ' ', setara),
    buat('p', { class: 'celetuk' }, ...utuh(hewan.celetuk)),
  ));
  kartuHewan.push({ hewan, artikel, setara });
  return artikel;
}

function tulisLaut() {
  tulisAngka(el.lKunjungan, lama(Math.floor(kunjungan)));
  for (const { hewan, artikel, setara } of kartuHewan) {
    const kotak = artikel.getBoundingClientRect();
    if (kotak.bottom < -200 || kotak.top > innerHeight + 200) continue;
    tulisSetara(setara, lama((kunjungan / hewan.umur) * UMUR_MANUSIA * TAHUN));
  }
  el.dasar.textContent = isiTeks(hidup.selesai ? TEKS.dasarSelesai : TEKS.dasarMasih, {
    nama: panggilanKecil(), umur: Math.floor(bagianUmur() * UMUR_MANUSIA),
  });
}

/* Kedalaman dihitung dalam umur. Di antara dua hewan, angkanya berjalan
   dengan skala logaritma: dari hari, ke tahun, ke ribuan tahun. */
function tulisKedalaman() {
  const tengah = innerHeight * 0.55;
  const titik = [[el.laut.getBoundingClientRect().top, UMUR_LALAT]];
  for (const { hewan, artikel } of kartuHewan) {
    const kotak = artikel.getBoundingClientRect();
    titik.push([kotak.top + kotak.height / 2, Number.isFinite(hewan.umur) ? hewan.umur : 4e9 * TAHUN, hewan.kedalaman]);
  }
  const berikut = titik.findIndex(([y]) => y > tengah);
  if (berikut === -1) return HEWAN.at(-1).kedalaman;
  if (berikut === 0) return '5 menit';
  const [y0, u0, nama0] = titik[berikut - 1];
  const [y1, u1, nama1] = titik[berikut];
  const n = antara(tengah, y0, y1);
  if (n < 0.14 && nama0) return nama0;
  if (n > 0.86 && nama1) return nama1;
  const detik = Math.exp(campur(Math.log(u0), Math.log(u1), n));
  if (detik < 3600) return `${Math.floor(detik / 60)} menit`;
  if (detik < 2 * HARI) return `${Math.floor(detik / 3600)} jam`;
  if (detik < 60 * HARI) return `${Math.floor(detik / HARI)} hari`;
  if (detik < 2 * TAHUN) return `${Math.floor(detik / (TAHUN / 12))} bulan`;
  const tahun = detik / TAHUN;
  if (tahun >= 1e9) return `${Math.floor(tahun / 1e9)} miliar tahun`;
  if (tahun >= 1e6) return `${Math.floor(tahun / 1e6)} juta tahun`;
  const bulat = 10 ** Math.max(0, Math.floor(Math.log10(tahun)) - 1);
  return `${ribuan.format(Math.floor(tahun / bulat) * bulat)} tahun`;
}

/* Butiran kecil di air, dan cahaya pengunjung yang ikut menyelam. */
const renik = { c: $('#renik').getContext('2d'), butir: [], L: 0, T: 0, x: -1, y: -1 };
function gambarRenik(dt) {
  const { c } = renik;
  if (renik.L !== innerWidth || renik.T !== innerHeight) {
    renik.L = c.canvas.width = innerWidth;
    renik.T = c.canvas.height = innerHeight;
    renik.butir = Array.from({ length: Math.round(jepit(renik.L / 26, 18, 52)) }, () => ({
      x: Math.random() * renik.L, y: Math.random() * renik.T, r: acak(0.7, 2.3), v: acak(5, 19), b: acak(0, 9),
    }));
  }
  c.clearRect(0, 0, renik.L, renik.T);
  if (renik.x >= 0) {
    const g = c.createRadialGradient(renik.x, renik.y, 0, renik.x, renik.y, 330);
    g.addColorStop(0, 'rgb(255 226 160 / .2)');
    g.addColorStop(1, 'rgb(255 226 160 / 0)');
    c.fillStyle = g;
    c.fillRect(renik.x - 330, renik.y - 330, 660, 660);
  }
  c.fillStyle = '#CFF1EC';
  for (const b of renik.butir) {
    if (!hematGerak()) {
      b.y -= b.v * dt;
      b.x += Math.sin(jamTerbang * 0.6 + b.b) * 7 * dt;
    }
    if (b.y < -5) Object.assign(b, { y: renik.T + 5, x: Math.random() * renik.L });
    c.globalAlpha = 0.16 + 0.2 * Math.sin(b.b) ** 2;
    c.beginPath();
    c.arc(b.x, b.y, b.r, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
}

/* ---------- 11. Suara ---------- */
/* Semua suara dibuat di sini, tidak ada file rekaman: arus sungai,
   jangkrik sebelum terang, burung setelahnya. Di bawah air semuanya
   lewat saringan, jadi terdengar teredam. */
const suara = { nyala: false, ctx: null };

function bukaSuara() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const saring = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 16000, Q: 0.3 });
  const keluar = new GainNode(ctx, { gain: 0 });
  saring.connect(keluar).connect(ctx.destination);

  const R = ctx.sampleRate;
  const lingkar = (detik, isi) => {
    const penyangga = ctx.createBuffer(1, Math.floor(R * detik), R);
    isi(penyangga.getChannelData(0));
    const sumber = new AudioBufferSourceNode(ctx, { buffer: penyangga, loop: true });
    sumber.start();
    return sumber;
  };
  const arus = lingkar(7, (d) => {
    let n = 0;
    for (let i = 0; i < d.length; i++) {
      n = n * 0.985 + (Math.random() * 2 - 1) * 0.12;
      d[i] = n;
    }
    for (let i = 0; i < R; i++) d[i] = d[i] * (i / R) + d[d.length - R + i] * (1 - i / R); // sambungan halus
  });
  const arusKeras = new GainNode(ctx, { gain: 0.17 });
  arus.connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 750 })).connect(arusKeras).connect(saring);

  const jangkrik = lingkar(5.3, (d) => {
    for (const [mulai, nada, keras] of [[0, 4350, 1], [1.02, 4350, 1], [2.1, 4310, 0.9], [3.15, 4350, 1], [4.2, 4330, 0.8], [0.55, 4920, 0.35], [2.65, 4900, 0.4]]) {
      for (let p = 0; p < 4; p++) {
        const awal = Math.floor((mulai + p * 0.062) * R);
        for (let i = 0; i < 0.042 * R; i++) {
          if (awal + i < d.length) d[awal + i] += Math.sin((2 * Math.PI * nada * i) / R) * Math.sin((Math.PI * i) / (0.042 * R)) ** 2 * keras;
        }
      }
    }
  });
  const jangkrikKeras = new GainNode(ctx, { gain: 0 });
  jangkrik.connect(jangkrikKeras).connect(saring);

  Object.assign(suara, { ctx, saring, keluar, jangkrikKeras, burungLagi: 0 });
}

function kicau() {
  const { ctx, saring } = suara;
  const dasar = acak(2300, 3600);
  const keras = acak(0.025, 0.06);
  const sisi = new StereoPannerNode(ctx, { pan: acak(-0.8, 0.8) });
  sisi.connect(saring);
  for (let i = 0, t = ctx.currentTime + 0.02; i < Math.floor(acak(2, 6)); i++, t += acak(0.09, 0.17)) {
    const nada = new OscillatorNode(ctx, { frequency: dasar * acak(0.92, 1.1) });
    const amplop = new GainNode(ctx, { gain: 0 });
    nada.frequency.exponentialRampToValueAtTime(dasar * acak(1.05, 1.4), t + 0.08);
    amplop.gain.setValueAtTime(0, t);
    amplop.gain.linearRampToValueAtTime(keras, t + 0.015);
    amplop.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    nada.connect(amplop).connect(sisi);
    nada.start(t);
    nada.stop(t + 0.1);
  }
}

function aturSuara() {
  if (!suara.nyala || !suara.ctx) return;
  const t = suara.ctx.currentTime;
  const u = suasana.u;
  const dalam = antara(-el.laut.getBoundingClientRect().top + innerHeight * 0.4, 0, innerHeight * 2.5);
  suara.saring.frequency.setTargetAtTime(dalam > 0 ? campur(900, 210, dalam) : 16000, t, 0.25);
  suara.jangkrikKeras.gain.setTargetAtTime(0.055 * (1 - antara(u, 0.15, 0.55)), t, 0.6);
  if (u > 0.42 && dalam === 0 && t > suara.burungLagi) {
    kicau();
    suara.burungLagi = t + acak(1, 5.5) * campur(1.8, 0.7, antara(u, 0.42, 1));
  }
}

function gantiSuara() {
  suara.nyala = !suara.nyala;
  try {
    if (!suara.ctx) bukaSuara();
    suara.ctx.resume();
    suara.keluar.gain.setTargetAtTime(suara.nyala ? 0.8 : 0, suara.ctx.currentTime, 0.3);
  } catch {
    suara.nyala = false;
  }
  $('span', el.suara).textContent = suara.nyala ? 'Suara nyala' : 'Suara mati';
  el.suara.setAttribute('aria-pressed', String(suara.nyala));
  setTimeout(() => { if (!suara.nyala) suara.ctx?.suspend(); }, 1500); // sesudah suaranya habis pelan-pelan
  aturSuara();
}

/* ---------- 12. Mulai ---------- */
let terakhir = Date.now();
let hitungan = 0; // untuk hal-hal yang cukup diperbarui beberapa kali sedetik

function tulisLaju() {
  el.laju.textContent = laju > 1 ? 'Dipercepat 15 kali. Dia tidak tahu. Kembalikan' : 'Tidak punya lima menit? Percepat';
  el.kalimat.setAttribute('aria-live', laju > 1 ? 'off' : 'polite');
}

function bingkai() {
  requestAnimationFrame(bingkai);
  const kini = Date.now();
  let dt = (kini - terakhir) / 1000;
  terakhir = kini;
  if (dt <= 0) return;

  const berjalan = !hidup.selesai && suasana.mundur == null;
  if (dt > 1) { // tab ini ditinggal atau laptopnya tidur
    if (berjalan) terbangSendiri(dt);
    dt = 0.016;
  } else {
    kunjungan += dt;
  }

  if (berjalan) {
    const total = dt * laju;
    for (let sisa = total; sisa > 0; sisa -= 0.02) langkah(Math.min(0.02, sisa));
    if (hidup.umur >= UMUR_LALAT) selesaikan();
  } else {
    jamTerbang += dt;
    if (hidup.selesai && lalat.x < panggung.L * 0.9) lalat.x += dt * 1.6; // hanyut pelan
  }

  if (panggung.terlihat) {
    warnai(suasana.mundur ?? bagianUmur());
    if (berjalan) pudarkanJejak(dt * laju);
    gambarPanggung(dt);
    if (hidup.selesai && goresan < 1) {
      goresan = Math.min(1, goresan + dt / 6);
      gambarAkhir(1 - (1 - goresan) ** 1.7);
    }
  }
  if (diLaut) gambarRenik(dt);

  hitungan += dt;
  if (hitungan > 0.1) {
    hitungan = 0;
    if (!hidup.selesai) tulisUmur();
    tulisAngka(el.pKunjungan, jamMenit(kunjungan));
    if (diLaut) {
      tulisLaut();
      tulisAngka(el.pDalam, tulisKedalaman());
    }
  }
}

function pasangKejadian() {
  addEventListener('resize', ukurPanggung);
  addEventListener('pointermove', (p) => {
    geserCahaya(p);
    if (p.pointerType === 'mouse' && cahaya.digeser) Object.assign(renik, { x: p.clientX, y: p.clientY });
  }, { passive: true });
  addEventListener('pointerdown', geserCahaya, { passive: true });

  new IntersectionObserver(([entri]) => { panggung.terlihat = entri.isIntersecting; }, { threshold: 0.12 }).observe(el.fajar);
  new IntersectionObserver(([entri]) => {
    diLaut = entri.isIntersecting;
    $('#renik').classList.toggle('tampil', diLaut);
  }, { rootMargin: '0px 0px -40px' }).observe(el.laut); // yang cuma menempel di tepi layar belum dihitung
  const cekAtas = () => {
    const laut = el.laut.getBoundingClientRect().top < 44;
    if (laut === el.atas.classList.contains('di-laut')) return;
    el.atas.classList.toggle('di-laut', laut);
    warnaiBilah();
  };
  addEventListener('scroll', cekAtas, { passive: true });
  cekAtas();

  el.tombolNama.addEventListener('click', () => {
    el.formNama.hidden = false;
    el.tombolNama.hidden = true;
    el.isianNama.value = hidup.nama;
    el.isianNama.focus();
  });
  el.formNama.addEventListener('submit', (p) => {
    p.preventDefault();
    tutupIsianNama(true);
    labelSampai = Math.max(labelSampai, kunjungan + 6);
    simpanHidup();
    el.tombolNama.focus({ preventScroll: true });
  });
  el.formNama.addEventListener('keydown', (p) => {
    if (p.key !== 'Escape') return;
    tutupIsianNama(false);
    el.tombolNama.focus({ preventScroll: true });
  });
  el.laju.addEventListener('click', () => {
    laju = laju > 1 ? 1 : LAJU_CEPAT;
    if (laju > 1) hidup.cepat = true;
    tulisLaju();
  });
  el.simpan.addEventListener('click', simpanGambar);
  el.bagikan.addEventListener('click', bagikanGambar);
  el.berikutnya.addEventListener('click', lalatBerikutnya);
  el.suara.addEventListener('click', gantiSuara);

  addEventListener('pagehide', simpanHidup);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      simpanHidup();
      suara.ctx?.suspend();
    } else if (suara.nyala) {
      suara.ctx.resume();
    }
  });
  setInterval(() => {
    tulisJudulTab();
    aturSuara();
  }, 1000);
  setInterval(() => { if (!document.hidden) simpanHidup(); }, 5000);
}

function mulai() {
  el.sapaan.textContent = lanjutkanHidup();
  el.daftarHewan.append(...HEWAN.map(buatHewan));
  el.sumber.append(...SUMBER.map(([apa, siapa, alamat]) => buat('li', {}, `${apa}: `, buat('a', { href: alamat, rel: 'noopener' }, siapa))));
  ukurPanggung();
  Object.assign(cahaya, { x: panggung.L * 0.72, y: panggung.T * (sempit() ? 0.66 : 0.42) });
  tataLalat();
  if (ditinggal > 0) terbangSendiri(ditinggal);
  warnai(bagianUmur());
  pasangNama();
  tulisUmur();
  tulisLaut();
  tulisLaju();
  labelSampai = 13;
  try {
    bisaBagikan = Boolean(navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }));
  } catch { /* biarkan tersembunyi */ }
  el.bagikan.hidden = !bisaBagikan;
  pasangKejadian();
  terakhir = Date.now();
  requestAnimationFrame(bingkai);
}

mulai();
