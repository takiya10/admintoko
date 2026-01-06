# Admin Toko

Aplikasi manajemen pembelian dan stok dengan tampilan dashboard modern (sudah aktif secara default).

![Dashboard Modern](docs/screenshots/dashboard-modern.png)

## Fitur Utama
- Dashboard: ringkasan KPI, pembelian terbaru, stok rendah.
- Produk: CRUD lengkap, detail produk, kalkulasi margin.
- Stok: set/update/adjust stok, highlight stok rendah.
- Pembelian: input/complete/cancel dengan rollback stok otomatis.
- UI: sidebar, search bar, stat cards, layout responsif.

## Teknologi
- Node.js + Express.js
- MySQL
- EJS view engine
- Custom CSS (modern-style)

## Quick Start
1) Install dependencies:
```bash
npm install
```
2) Siapkan database (phpMyAdmin atau CLI):
```bash
mysql -u root -p < database/migrations/create_tables.sql
mysql -u root -p < database/seeds/seed_data.sql
```
3) Konfigurasi `.env`:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=admintoko
DB_PORT=3306
PORT=3000
```
4) Jalankan:
```bash
npm run dev   # development
npm start     # production
```
5) Akses: http://localhost:3000 (langsung tampil desain modern).


## Troubleshooting Singkat
- MySQL gagal konek: pastikan MySQL hidup, cek `.env`, ulang `npm run dev`.
- DB/table belum ada: jalankan create_tables.sql lalu seed_data.sql.
- Port 3000 dipakai: ubah PORT di `.env`.
- CSS tidak muncul: pastikan public/css/modern-style.css ada dan link di header.ejs benar.

## Scripts
```json
{
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

## Lisensi
MIT
