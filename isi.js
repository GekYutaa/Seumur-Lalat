/* =====================================================================
   ISI SEUMUR LALAT
   Semua angka dan kalimat ada di sini. Mau mengganti lelucon atau
   menambah hewan? Cukup ubah file ini.
   ===================================================================== */

/* Lalat sehari Dolania americana, betina dewasa: kurang dari lima menit. */
const UMUR_LALAT = 5 * 60; // detik

/* Umur harapan hidup orang Indonesia saat lahir, BPS 2025. Dipakai untuk
   mengubah umur hewan jadi "umur manusia". */
const UMUR_MANUSIA = 74.47; // tahun

const HARI = 86400;
const TAHUN = 365.25 * HARI;

/* ---------------------------------------------------------------------
   Kalimat yang muncul selama dia hidup. Angkanya umur dalam ukuran
   manusia: satu tahun lewat kira-kira tiap empat detik.
   --------------------------------------------------------------------- */
const KALIMAT = [
  [0, 'Baru keluar dari air. Sayapnya masih basah.'],
  [2, 'Belajar terbang. Arahnya belum penting.'],
  [4, 'Tidak mau tidur siang.'],
  [6, 'Masuk SD. Minta duduk dekat jendela.'],
  [9, 'Main sampai dipanggil pulang.'],
  [12, 'Merasa sudah besar.'],
  [14, 'Tidak ada yang mengerti dia.'],
  [17, 'Foto KTP. Matanya merem.'],
  [19, 'Kuliah. Katanya salah jurusan.'],
  [21, 'Skripsi. Dosennya sedang di luar kota.'],
  [22, 'Revisi.'],
  [23, 'Wisuda. Toganya kebesaran.'],
  [25, 'Gaji pertama. Habis buat traktiran.'],
  [28, 'Ditanya “kapan nikah” oleh orang yang baru kenal.'],
  [31, 'Ketemu seseorang di udara.'],
  [34, 'Sempat menari berdua. Sebentar, tapi cukup.'],
  [37, 'Punggungnya mulai bunyi.'],
  [41, 'Tiba-tiba suka tanaman.'],
  [45, 'Bilang “zaman saya dulu” untuk pertama kali.'],
  [49, 'Mencari kacamata yang sedang dipakai.'],
  [52, 'Mengirim gambar “selamat pagi” ke grup keluarga.'],
  [55, 'Menitipkan enam puluh telur di air.'],
  [58, 'Percaya semuanya bisa sendiri.'],
  [61, 'Pensiun. Tetap bangun jam empat.'],
  [64, 'Ceritanya itu-itu lagi, tapi makin seru.'],
  [67, 'Duduk sore di teras. Tidak menunggu siapa-siapa.'],
  [70, 'Terbangnya makin rendah.'],
  [72, 'Mataharinya sudah kelihatan.'],
];

/* {nama} diganti nama lalatnya, atau "Dia" kalau tidak diberi nama. */
const TEKS = {
  sapaan: 'Lalat ini jadi dewasa tepat waktu kamu membuka halaman ini. Umurnya cuma lima menit.',
  kembali: 'Kamu kembali, dan dia masih di sini.',
  terlewat: 'Lalat yang tadi selesai pukul {jam}, waktu kamu tidak di sini. Yang ini lalat baru.',
  lalatBaru: 'Yang ini lalat baru. Umurnya juga cuma lima menit.',
  jeda: 'Dua tahun kemudian.',

  selesai: 'Lima menit, dan semuanya sempat.',
  dekat: '{nama} menghabiskan {lama} di dekat cahayamu. Buat dia, itu {setara}.',
  jauh: '{nama} lebih sering terbang sendiri. Tidak apa-apa, dia memang suka jalan-jalan.',
  pergi: 'Kamu sempat pergi {lama}. Dia lanjut terbang.',
  pergiSelesai: '{nama} selesai pukul {jam}, waktu kamu sedang pergi.',
  dipercepat: 'Lima menitnya kamu percepat. Aslinya dia tidak buru-buru.',
  anak: 'Anak-anaknya tinggal di dasar sungai dulu, bisa sampai dua tahun, sebelum dapat lima menitnya sendiri.',

  kabarSelesai: 'Di atas sana, {nama} baru saja selesai.',
  dasarMasih: 'Sudah sampai dasar. Di atas sana {nama} sudah {umur} tahun. Masih sempat kalau mau naik.',
  dasarSelesai: 'Sudah sampai dasar. Di atas sana {nama} sudah selesai. Yang menunggu tinggal jejaknya.',

  kartuJudul: 'Seluruh hidupnya, dalam satu garis.',
  kartuDekat: '{nama} menghabiskan {lama} di dekat cahayaku. Buat dia, itu {setara}.',
  kartuJauh: '{nama} hidup lima menit, dan lebih suka jalan-jalan sendiri.',
};

/* ---------------------------------------------------------------------
   Hewan lain, urut dari yang umurnya paling pendek. Makin panjang
   umurnya, makin dalam tempatnya. "gelembung: true" untuk yang tidak
   bisa berenang. "id" sama dengan id <symbol> di index.html.
   --------------------------------------------------------------------- */
const HEWAN = [
  {
    id: 'lalat-rumah', nama: 'Lalat rumah', gelembung: true,
    umur: 20 * HARI, hidup: 'hidup 15 sampai 25 hari', kedalaman: '20 hari',
    celetuk: 'Dia sudah hafal jam makanmu.',
  },
  {
    id: 'lebah', nama: 'Lebah pekerja', gelembung: true,
    umur: 38.5 * HARI, hidup: 'hidup lima sampai enam minggu', kedalaman: '6 minggu',
    celetuk: 'Seumur hidupnya dia membuat seperdua belas sendok teh madu. Tolong sendoknya dijilat sampai bersih.',
  },
  {
    id: 'burung', nama: 'Burung gereja', gelembung: true,
    umur: 3 * TAHUN, hidup: 'hidup sekitar 3 tahun', kedalaman: '3 tahun',
    celetuk: 'Dia menunggu remah. Kamu belum kasih apa-apa.',
  },
  {
    id: 'kucing', nama: 'Kucing', gelembung: true,
    umur: 11.7 * TAHUN, hidup: 'hidup rata-rata 11,7 tahun', kedalaman: '12 tahun',
    celetuk: 'Dia tahu kamu di sini. Dia memilih diam.',
  },
  {
    id: 'penyu', nama: 'Penyu hijau',
    umur: 70 * TAHUN, hidup: 'hidup 70 tahun atau lebih', kedalaman: '70 tahun',
    celetuk: 'Kalau waktunya bertelur, dia pulang ke pantai tempat dia menetas. Tidak pakai peta.',
  },
  {
    id: 'manusia', nama: 'Manusia', gelembung: true,
    umur: UMUR_MANUSIA * TAHUN, hidup: 'hidup rata-rata 74,47 tahun di Indonesia', kedalaman: '74 tahun',
    pembuka: 'Ini kamu. Kamu sudah di sini',
    celetuk: 'Satu menit ya satu menit. Punggungnya tolong ditegakkan.',
  },
  {
    id: 'paus', nama: 'Paus kepala busur', ukuran: 'raksasa',
    umur: 200 * TAHUN, hidup: 'bisa hidup lebih dari 200 tahun', kedalaman: '200 tahun',
    celetuk: 'Yang tertua diperkirakan 211 tahun. Waktu dia lahir, belum ada yang namanya foto.',
  },
  {
    id: 'hiu', nama: 'Hiu Greenland', ukuran: 'besar',
    umur: 392 * TAHUN, hidup: 'yang tertua diperkirakan 392 tahun', kedalaman: '392 tahun',
    celetuk: 'Renangnya sekitar 1,2 km per jam, lebih pelan dari orang jalan kaki. Dia tidak pernah telat, karena tidak pernah janji.',
  },
  {
    id: 'kerang', nama: 'Kerang quahog', ukuran: 'tebing',
    umur: 507 * TAHUN, hidup: 'yang tertua sampai 507 tahun', kedalaman: '507 tahun',
    celetuk: 'Dijuluki Ming, lahir tahun 1499. Umurnya baru ketahuan setelah dia telanjur diangkat ke kapal.',
  },
  {
    id: 'spons', nama: 'Spons kaca', ukuran: 'tebing',
    umur: 11000 * TAHUN, hidup: 'yang tertua diperkirakan 11.000 tahun', kedalaman: '11.000 tahun',
    celetuk: 'Waktu dia mulai tumbuh, roda belum ditemukan.',
  },
  {
    id: 'ubur', nama: 'Ubur-ubur abadi', ukuran: 'terang',
    umur: Infinity, hidup: 'secara teori tidak harus mati', kedalaman: 'tanpa ujung',
    celetuk: 'Kalau terluka atau kelaparan, dia berubah jadi polip dan mulai lagi dari awal. Buat dia, kamu belum datang.',
  },
];

/* Dari mana angkanya. Muncul di bagian paling bawah. */
const SUMBER = [
  ['Lalat sehari', 'University of Florida, Book of Insect Records', 'https://entnemdept.ufl.edu/walker/ufbir/chapters/chapter_37.shtml'],
  ['Telur lalat sehari', 'South Carolina Department of Natural Resources', 'https://dc.statelibrary.sc.gov/server/api/core/bitstreams/9f7a775b-f599-48ec-b7a4-73ac496aa100/content'],
  ['Hidup di dasar sungai', 'Live Science', 'https://www.livescience.com/animals/which-animal-has-the-shortest-life-span'],
  ['Lalat rumah', 'BioKIDS, University of Michigan', 'https://www.biokids.umich.edu/critters/Musca_domestica'],
  ['Lebah pekerja', 'Bee Health, Extension', 'https://bee-health.extension.org/how-long-do-worker-honey-bees-live'],
  ['Madu seumur hidup lebah', 'American Bee Journal', 'https://americanbeejournal.com/tiposlinks/fun-facts/'],
  ['Burung gereja', 'Natural History Museum, London', 'https://nhm.ac.uk/discover/house-sparrow-passer-domesticus.html'],
  ['Kucing', 'Royal Veterinary College, Inggris', 'https://www.rvc.ac.uk/vetcompass/news/new-research-from-the-rvc-predicts-the-future-life-expectancy-for-companion-cats'],
  ['Penyu hijau', 'NOAA Fisheries', 'https://www.fisheries.noaa.gov/species/green-turtle'],
  ['Manusia', 'Badan Pusat Statistik, 2025', 'https://www.bps.go.id/assets/pressrelease/2025/11/05/2480/indeks-pembangunan-manusia--ipm--indonesia-tahun-2025-mencapai-75-90--meningkat-0-88-poin-dibandingkan-tahun-sebelumnya-yang-sebesar-75-02-.html'],
  ['Paus kepala busur', 'Guinness World Records', 'https://www.guinnessworldrecords.com/world-records/461724-longest-lived-whale'],
  ['Hiu Greenland', 'National Geographic', 'https://www.nationalgeographic.com/animals/fish/facts/greenland-shark'],
  ['Kecepatan hiu Greenland', 'WorldAtlas', 'https://worldatlas.com/animals/greenland-shark.html'],
  ['Kerang quahog dan spons kaca', 'National Geographic', 'https://www.nationalgeographic.com/animals/article/animals-oldest-sponges-whales-fish'],
  ['Ubur-ubur abadi', 'Smithsonian Magazine', 'https://www.smithsonianmag.com/science-nature/from-giant-tortoises-to-immortal-jellyfish-these-impressive-animals-are-eight-of-the-longest-living-species-on-earth-180985577/'],
];
