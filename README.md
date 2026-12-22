# Ruang Sosiologi v2 — MAN 1 Yogyakarta

Bangun ulang dari nol (22 Desember 2026) atas kritik Pak Fendi atas versi sebelumnya:
tulisan ditulis ulang bahasa manusia (skill humanizer), diagram berpikir berbentuk
diagram pohon induk-cabang-anak cabang beranimasi, logo ALNESA asli di header,
foto tokoh/kasus per subbab dari Wikimedia Commons, hero sinematik dengan headline
berputar dan slideshow foto, animasi scroll, transisi, mode proyektor beranimasi.

## Menjalankan
Situs statis tanpa build step:
`python3 -m http.server 8000` lalu buka http://localhost:8000
Deploy: unggah folder ini apa adanya ke Vercel/Netlify/GitHub Pages.

## Struktur
- index.html — kerangka + header logo ALNESA
- css/style.css — desain (hero gelap sinematik + ruang baca editorial ivory)
- js/app.js — router, beranda, katalog, bacaan, diagram SVG, flashcard SRS, tantangan harian, kuis kilat, progres lokal, proyektor, pencarian
- content/content-x|xi|xii.json — 34 bacaan hasil tulis ulang
- content/foto.json — manifest foto + kredit
- assets/ — logo ALNESA + foto materi

Referensi desain: awesome-design-md Anthropic (editorial ivory) dikawinkan
Spotify/Netflix (hero gelap sinematik, konten sebagai warna), ui-ux-pro-max,
design-taste-frontend, audit impeccable.

## Revisi 22 Desember 2026 malam
- Embel-embel semester dan kisi-kisi dihapus total; web tidak perlu diubah tiap ganti semester.
- Mode proyektor: slide materi lengkap (bukan poin-poin), foto besar Ken Burns, teks naik bertahap,
  diagram beranimasi, segmen progres, klik zona kiri/kanan, keyboard panah/spasi/Home/End/Esc.
- Belajar adiktif tanpa login (localStorage): api/streak harian, XP, persen selesai, lencana,
  tantangan harian, kuis kilat retrieval practice di tiap bacaan, flashcard spaced repetition
  (kotak 0-5, jeda 0/1/3/7/14/30 hari), rekomendasi lanjutkan bacaan berikutnya.
