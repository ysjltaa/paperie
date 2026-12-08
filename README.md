# PAPERIE — Stationery & Art Shop

Aplikasi web e-commerce modular untuk perlengkapan *stationery*, *journaling*, dan *art goods* yang dibangun menggunakan **React 19** dan **Vite 8**, dirancang sebagai prototipe e-commerce terstruktur untuk kebutuhan pengembangan dan evaluasi kualitas perangkat lunak (SQA).

## Fitur Utama

- **Katalog & Pencarian Produk:** Jelajahi produk berdasarkan kategori, tema (*Cute*, *Vintage*, *Minimal*, *Pastel*), kata kunci pencarian, serta pengurutan harga dan rating.
- **Halaman Khusus & Bundle:** Navigasi ke *Home*, *Shop*, *Bundles*, *Wishlist*, *Detail Produk*, *Keranjang*, *Checkout*, *Riwayat Pesanan*, *Akun/Profil*, dan *Panel Admin*.
- **Wishlist & Ulasan Pembeli:** Simpan produk favorit ke wishlist serta tambahkan ulasan dan rating yang memperbarui rata-rata rating produk secara dinamis.
- **Keranjang, Checkout & Aturan Bisnis:**
  - Atur jumlah item dengan validasi stok (pemberitahuan stok menipis `≤ 5` dan status `Habis` jika stok `0`).
  - Perhitungan ongkos kirim otomatis (ongkir standar `Rp15.000`, gratis ongkir mulai `Rp100.000`).
  - Validasi data penerima (nama wajib, alamat wajib, nomor telepon 9–14 digit angka) dan simulasi metode pembayaran (*Transfer Bank*, *E-Wallet*, *COD*).
  - Pengurangan stok otomatis dan pencatatan nomor pesanan beserta riwayat belanja (mendukung *Beli lagi* dan halaman detail pesanan).
- **Autentikasi & Panel Admin:** Registrasi dan masuk akun dengan hashing kata sandi SHA-256 di sisi klien, halaman profil pengguna, serta panel admin untuk menambah produk, mengubah stok, menghapus produk, dan memperbarui status pesanan.
- **Persistensi Lokal (`localStorage`):** Menyimpan data katalog, wishlist, keranjang, penjualan/stok, pesanan, ulasan, akun pengguna, dan sesi secara lokal di browser.

## Struktur Proyek

```text
├── public/
│   └── images/
├── src/
│   ├── components/
│   │   └── SharedUI.jsx
│   ├── data/
│   │   └── storeData.js
│   ├── pages/
│   │   ├── AccountPages.jsx
│   │   ├── DetailPage.jsx
│   │   ├── HomePage.jsx
│   │   └── ShopPage.jsx
│   ├── App.css
│   ├── App.jsx
│   └── main.jsx
└── package.json
