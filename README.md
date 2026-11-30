# WebGIS Visualisasi Data Statistik Wilayah Kota Administrasi Jakarta Utara

Aplikasi Sistem Informasi Geografis berbasis web (**WebGIS**) interaktif untuk diseminasi data statistik sektoral tingkat kelurahan di Kota Administrasi Jakarta Utara (6 Kecamatan dan 31 Kelurahan), menggunakan visualisasi peta tematik (*Choropleth Map*).

Proyek ini dikembangkan dalam rangka Praktik Kerja Lapangan (PKL) di **Badan Pusat Statistik (BPS) Kota Administrasi Jakarta Utara**.

---

## 🚀 Fitur Utama

- **Peta Tematik (*Choropleth*):** Pewarnaan gradasi poligon kelurahan secara otomatis berdasarkan indikator statistik (Kepadatan Penduduk, Total Penduduk, Kemiskinan, dan IPM).
- **Multi-Basemap:** Pilihan 3 lapisan peta dasar (*Vector*, *Satelit*, dan *Mode Gelap*).
- **Interaktivitas Peta:** *Tooltip* ringkas saat kursor diarahkan (*hover*) dan kartu detail melayang (*overlay card*) saat wilayah diklik.
- **Filter Kecamatan Dinamis:** Penyaringan wilayah dengan pergerakan kamera otomatis (*flyToBounds*) ke batas kecamatan terpilih.
- **Pencarian Kelurahan Real-time:** Memudahkan navigasi langsung ke kelurahan yang dicari.
- **Sidebar Analitis & Grafik Top 10:** Menampilkan statistik agregat wilayah (Total, Rerata, Nilai Tertinggi/Terendah) serta grafik interaktif (*Bar Chart* & *Doughnut Chart*) menggunakan Chart.js.

---

## 🛠️ Tech Stack

- **Frontend Framework:** React.js (Vite)
- **Styling:** Tailwind CSS (Dark Mode Theme)
- **Map Engine:** Leaflet.js (`react-leaflet`)
- **Data Visualization:** Chart.js (`react-chartjs-2`)
- **Data Spasial:** Single-file GeoJSON (`jakut_kelurahan.json`)

---

## 💻 Cara Menjalankan Proyek Secara Lokal

1. **Clone repositori:**
   ```bash
   git clone https://github.com/211-Bimas/webgis-bps-jakut.git
   cd webgis-bps-jakut/frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Jalankan server pengembangan (development):**
   ```bash
   npm run dev
   ```

4. Buka tautan lokal di browser (biasanya `http://localhost:5173`).

---

## 👤 Pengembang
- **Nama:** Muhammad Bimastiar
- **NIM:** 123140211
- **Program Studi:** Teknik Informatika, Institut Teknologi Sumatera (ITERA)
- **Instansi PKL:** BPS Kota Administrasi Jakarta Utara
