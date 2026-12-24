# Seumur Lalat

Seekor lalat jadi dewasa waktu halaman ini dibuka, lalu hidup lima menit sungguhan. Warna langit, tebal hurufnya, dan judul tab-nya ikut menua. Di bawahnya ada laut: makin dalam, makin panjang umur hewannya, dan makin sebentar rasanya kunjunganmu buat mereka.

![Pratinjau Seumur Lalat](aset/pratinjau.png)

**Coba langsung:** https://gekyutaa.github.io/seumur-lalat/

## Yang bisa dilakukan

- **Menemani dia.** Kursor atau sentuhanmu jadi cahaya yang dia ikuti. Di akhir ketahuan berapa lama kalian berdekatan.
- **Memberi nama.** Namanya dipakai sampai akhir.
- **Pergi dan kembali.** Waktunya tetap jalan walau halaman ditutup. Kembali sebelum lima menit, dia masih yang tadi.
- **Menyelam.** Sebelas hewan, dari lalat rumah sampai ubur-ubur yang tidak harus mati, masing-masing dengan hitungan "kamu sudah di sini berapa lama" menurut umurnya.
- **Menyimpan jejaknya.** Seluruh penerbangannya jadi satu garis yang bisa diunduh atau dibagikan sebagai gambar.
- **Mempercepat**, kalau memang tidak punya lima menit.

## Catatan teknis

- HTML, CSS, dan JavaScript biasa. Tanpa library, tanpa proses build.
- Seluruh warna halaman dihitung dari satu angka, yaitu umur lalatnya. Warnanya dicampur di ruang OKLab lalu dikirim ke CSS lewat custom property.
- Ketebalan angka umurnya memakai variable font: 860 waktu baru lahir, 140 waktu tua.
- Lalatnya digambar dengan Canvas dan digerakkan simulasi kecil: tarikan ke tujuan, hambatan udara, dan sedikit gangguan. Bagian yang terlewat waktu halaman ditinggal dihitung sekaligus waktu kembali, jadi garisnya tetap utuh.
- Kedalaman laut memakai skala logaritma, dari lima menit sampai 11.000 tahun.
- Suara jangkrik, air, dan burungnya dibuat langsung dengan Web Audio, tanpa file suara. Bawaannya mati.
- Hidupnya disimpan di `localStorage`, tidak ada data yang dikirim ke server.
- Bisa dipakai dengan keyboard dan menghormati pengaturan "kurangi gerakan".

## Menjalankan

Buka `index.html` di browser. Tidak perlu server.

## Isi folder

| File | Isinya |
| --- | --- |
| `index.html` | Struktur halaman, pemandangan, dan gambar hewan (SVG) |
| `style.css` | Tampilan |
| `isi.js` | Semua angka dan kalimat. Ubah di sini untuk mengganti lelucon atau menambah hewan |
| `script.js` | Cara kerjanya |
| `aset/` | Font, ikon, dan gambar pratinjau |

Lima menit adalah umur dewasa betina *Dolania americana*, sejenis lalat sehari. Sumber semua angka tercantum di bagian bawah halaman. Kalimat kejadian hidupnya karangan.

Font: Imbue dan Commissioner, lisensi SIL Open Font License (lihat `aset/LISENSI-FONT.txt`).
