# Bridge Media Data — Kritik & Saran Pelanggan




Aplikasi web sederhana untuk mengumpulkan **kritik & saran** pelanggan terhadap layanan internet **Bridge Media Data**. Dibangun dengan HTML, CSS, JavaScript (jQuery), dan memanfaatkan `localStorage` sebagai penyimpanan data.

---

## 📋 Daftar Isi

- [Bridge Media Data — Kritik \& Saran Pelanggan](#bridge-media-data--kritik--saran-pelanggan)
  - [📋 Daftar Isi](#-daftar-isi)
  - [✨ Fitur Utama](#-fitur-utama)
  - [🛠 Teknologi yang Digunakan](#-teknologi-yang-digunakan)
  - [📁 Struktur Proyek](#-struktur-proyek)

---

## ✨ Fitur Utama

- 🏠 **Hero Section** — Sambutan dan deskripsi singkat layanan.
- 📦 **Daftar Paket Internet** — Dimuat secara dinamis via AJAX dari `paket.json` dengan data cadangan (fallback).
- 📝 **Formulir Kritik & Saran** — Dengan validasi real-time dan pesan error yang jelas.
- 📊 **Tabel Data** — Menampilkan semua data yang tersimpan, dilengkapi fitur pencarian, hapus, dan refresh.
- 🔍 **Pencarian** — Filter data berdasarkan nama, email, pesan, kategori, atau paket.
- ⬇️ **Ekspor CSV** — Unduh data dalam format CSV (kompatibel Excel).
- 💾 **Penyimpanan Lokal** — Data disimpan di `localStorage` browser.
- 📱 **Responsif** — Tampilan menyesuaikan ukuran layar (mobile-friendly).

---

## 🛠 Teknologi yang Digunakan

| Teknologi | Keterangan |
|-----------|------------|
| **HTML5** | Struktur semantik (`header`, `nav`, `main`, `section`, `article`, `footer`) |
| **CSS3** | Styling dengan gradient, grid, flexbox, dan animasi transisi |
| **JavaScript (ES6+)** | Logika aplikasi, validasi, DOM manipulation |
| **jQuery 3.7.1** | Event handling, AJAX, efek animasi, manipulasi DOM |
| **localStorage** | Penyimpanan data sisi klien |

---

## 📁 Struktur Proyek
