# BrewCore POS — Coffee Shop Cashier & Inventory System

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat&logo=nodedotjs&logoColor=white) ![Express](https://img.shields.io/badge/Express.js-4.x-000000?style=flat&logo=express&logoColor=white) ![Tests](https://img.shields.io/badge/Tests-5%20Passing-15803d?style=flat)

Sistem Point of Sale (POS) dan manajemen inventori kedai kopi berbasis web dengan arsitektur **3-panel operasional** (*Kasir*, *Daftar Menu*, dan *Riwayat Transaksi*), **atomic stock validation**, serta **automated integration testing**.

## Fitur Utama
- **Terminal Kasir & Barista Notes:** Kalkulasi otomatis subtotal, diskon voucher (`BREW10`), PPN 10%, opsi pembayaran (QRIS / Tunai dengan tombol cepat nominal), serta catatan pesanan per item (*less ice*, *less sugar*, dll.).
- **Atomic Stock Validation:** Validasi ketersediaan stok seluruh item secara atomik (*all-or-nothing*) sebelum pemotongan stok, mencegah inkonsistensi data saat terjadi *partial out-of-stock*.
- **Manajemen Katalog & Inventori (CRUD):** Menambah item menu baru, memperbarui harga jual, menghapus item, serta *quick restock* (`+10`) dengan indikator peringatan stok rendah (`<= 5`).
- **Riwayat Shift & Ekspor CSV:** Rekapitulasi otomatis pendapatan shift, pemisahan total **Tunai vs QRIS**, filter metode pembayaran, cetak ulang struk digital (`INV-XXXXXX`), dan unduh laporan penjualan dalam format `.CSV`.

## Tech Stack
- **Backend:** Node.js, Express.js (REST API)
- **Frontend:** Vanilla JavaScript (SPA Tab Navigation & State-Driven UI), HTML5, CSS3
- **Testing:** Node.js Native Test Runner (`node:test` & `node:assert`)

## API Endpoints
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/state` | Mengambil seluruh katalog menu, stok, dan log transaksi |
| `POST` | `/api/orders` | Memproses checkout pesanan, diskon promo, PPN 10%, dan cetak invoice |
| `POST` | `/api/menus` | Menambahkan item menu baru ke katalog |
| `PATCH` | `/api/menus/:id` | Memperbarui harga atau nama item menu |
| `POST` | `/api/menus/:id/restock` | Menambah stok item menu tertentu |
| `DELETE` | `/api/menus/:id` | Menghapus item menu dari katalog |

## Menjalankan Secara Lokal & Pengujian
```bash
npm install
npm test     # Menjalankan automated API integration test (5 skenario)
npm start    # Menjalankan server lokal di http://localhost:3000
```
