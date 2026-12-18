<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="src/assets/logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="src/assets/logo-light.svg" />
    <img alt="SALUTKU" src="src/assets/logo-light.svg" width="240" />
  </picture>
</p>

# SALUTKU

**SALUTKU** (Sistem Administrasi & Keuangan SALUT AWWABIN) adalah aplikasi web full-stack untuk membantu mahasiswa Universitas Terbuka mengecek tagihan biaya pendidikan secara mandiri melalui NIM dan membantu admin mengelola data mahasiswa, pembayaran bertahap, impor spreadsheet Excel/CSV, serta rekapitulasi keuangan dalam satu layanan terpadu.

Repositori ini memuat situs portofolio sekaligus dokumentasi publik SALUTKU yang tersedia dalam bahasa Indonesia dan bahasa Inggris dengan pilihan tema terang, gelap, serta mengikuti sistem.

## Latar Belakang Proyek

Sebelumnya, pengecekan status pembayaran mahasiswa dilakukan secara manual oleh admin dengan membuka file spreadsheet setiap kali ada pesan masuk. Saat masa registrasi semester tiba, proses tersebut memakan waktu, rawan salah salin nomor Virtual Account BRIVA, dan menyulitkan pelacakan cicilan maupun rekapitulasi penerimaan per program studi.

SALUTKU menyatukan portal publik yang ringan dengan dasbor admin React 19 di atas satu layanan FastAPI + SQLite (schema v11) sehingga tetap hemat biaya dijalankan di satu VPS namun memiliki kontrol integritas data dan audit yang ketat.

## Fitur Utama

### Portal Mahasiswa Publik
- Pencarian tagihan menggunakan 9 digit NIM tanpa perlu login.
- Ringkasan status agregat berbasis total nominal (`BELUM LUNAS`, `LUNAS SEBAGIAN`, `LUNAS`).
- Rincian tagihan dengan badge jenis tagihan kanonik (`UKT`, `WISUDA`, `MATAKULIAH TAMBAHAN`, `CUSTOM`).
- Kartu Virtual Account BRIVA yang menggabungkan nomor VA sama dan mengisolasi batas aktif per VA.
- Panduan pembayaran 5 kanal: Kantor SALUT, BRImo (sesama BRI), ATM BRI, transfer antar-bank, dan E-Wallet.

### Panel Admin & Keuangan
- Dasbor ringkasan mahasiswa, tagihan, penerimaan, dan piutang (11 halaman React 19 + Vite).
- Kasir pembayaran bertahap yang idempoten (`Idempotency-Key` + tabel `payment_requests` schema v11).
- Ledger transaksi pembayaran `append-only` dengan trigger SQLite pencegah `UPDATE`/`DELETE`.
- Impor workbook Excel (`.xlsx`) dan CSV (`.csv`) dengan preview, penguncian periode/deadline, imunitas `(NIM, periode, jenis_tagihan)`, *partial commit*, dan karantina baris bermasalah.
- Rekapitulasi keuangan multi-dimensi dengan ekspor CSV, Excel (`.xlsx`), dan PDF.
- Kontrol akses berbasis 5 peran (`super_admin`, `admin`, `admin_akademik`, `admin_keuangan`, `viewer`) serta audit log atomik.

## Diagram Sistem

### 1. Diagram Konteks (DFD Level 0)
![Diagram konteks SALUTKU](src/assets/diagrams/id-1.svg)

### 2. Diagram Komponen UML
![Diagram komponen UML SALUTKU](src/assets/diagrams/id-2.svg)

### 3. Urutan Impor Parsial & Imunitas Periode
![Diagram urutan impor SALUTKU](src/assets/diagrams/id-3.svg)

### 4. Alur Aktivitas Cek Tagihan Publik
![Diagram aktivitas lookup SALUTKU](src/assets/diagrams/id-4.svg)

## Menjalankan Portofolio di Lokal

```powershell
npm install
npm run dev
```

Build produksi dan verifikasi:

```powershell
npm run lint
npm run build
npm test
```

## Identitas Visual & Arsip

- Logo aktif portofolio: **Varian B2 — Hexagonal Folio Crest** (`src/assets/mark.svg`, `logo-light.svg`, `logo-dark.svg`, serta salinan paket di `docs/branding/salutku-hex/`).
- Arsip konsep formal: **Royal Academic Crest** (`docs/branding/archive-royal-crest/`).
