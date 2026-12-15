# BrewCore POS — Coffee Shop Cashier & Inventory System

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat&logo=nodedotjs&logoColor=white) ![Express](https://img.shields.io/badge/Express.js-4.x-000000?style=flat&logo=express&logoColor=white) ![Tests](https://img.shields.io/badge/Tests-4%20Passing-15803d?style=flat)

Sistem Point of Sale (POS) dan manajemen stok berbasis web yang dirancang dengan pendekatan **atomic transaction validation**, **factory pattern**, dan **automated integration testing**.

## Fitur Utama
- **Real-Time Cashier & Cart:** Kalkulasi otomatis subtotal, pajak 10%, metode pembayaran (QRIS / Cash), dan nominal kembalian.
- **Atomic Stock Validation:** Memvalidasi seluruh ketersediaan item sebelum melakukan pengurangan stok (*all-or-nothing*), mencegah kerusakan data jika salah satu item habis.
- **Low-Stock Alert & Quick Restock:** Peringatan visual otomatis ketika stok menipis (`<= 5`) beserta tombol restock cepat.
- **Category Filter & Search:** Penyaringan menu secara instan berdasarkan kategori (*All, Coffee, Signature, Non-Coffee, Pastry*) dan kata kunci.
- **Digital Receipt Modal:** Struk transaksi otomatis dengan nomor invoice unik (`INV-XXXXXX`) yang dapat dibuka kembali dari riwayat transaksi.

## Tech Stack
- **Backend:** Node.js, Express.js (REST API)
- **Frontend:** Vanilla JavaScript (State-Driven UI), HTML5, CSS3
- **Testing:** Node.js Native Test Runner (`node:test` & `node:assert`)

## API Endpoints
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/state` | Mengambil seluruh daftar menu, stok, dan riwayat transaksi |
| `POST` | `/api/orders` | Memproses checkout pesanan baru, validasi stok atomik, dan mencetak invoice |
| `POST` | `/api/menus/:id/restock` | Menambah stok item menu tertentu |

## Menjalankan Secara Lokal & Pengujian
```bash
npm install
npm test     # Menjalankan automated API integration test
npm start    # Menjalankan server di http://localhost:3000
```