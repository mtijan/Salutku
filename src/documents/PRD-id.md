# SALUTKU | Dokumen Kebutuhan Produk (PRD)

Edisi portofolio · 18 Desember 2026 · Berdasarkan dokumentasi SALUTKU (Schema v11)

SALUTKU memudahkan mahasiswa UT SALUT Awwabin mengecek status tagihan secara mandiri serta membantu admin mengelola data mahasiswa, tagihan, impor spreadsheet, kasir cicilan, dan laporan keuangan. Dokumen ini merinci perilaku produk dan kriteria penerimaan untuk setiap kebutuhan bisnis utama.

## Pengguna dan alur kerja

Mahasiswa mengakses portal publik di root (/) cukup dengan memasukkan 9 digit NIM. Di sisi internal, admin masuk melalui /admin menggunakan email dan kata sandi untuk menjalankan wizard impor, mengelola profil mahasiswa, mencatat pembayaran bertahap, mengatur aktivasi tagihan, dan mengekspor laporan.

### Contoh penggunaan

- Seorang mahasiswa fiktif (NIM 044000202) memiliki dua tagihan aktif: UKT BRIVA dan Matakuliah Tambahan dengan nomor VA serta tanggal jatuh tempo berbeda. Portal menampilkan total agregat, rincian kedua tagihan, dan dua kartu BRIVA terpisah beserta tenggat masing-masing.
- Admin keuangan mengunggah file Excel master data 14 kolom untuk periode 2026.2 dengan deadline 30 Desember 2026. Sistem mengunci periode tersebut sejak preview, memproses baris baru yang aman, dan mengarantina baris yang sudah ada agar tidak menimpa data lama.

## PR-01 Portal cek tagihan publik & kartu BRIVA

Mahasiswa memasukkan 9 digit NIM untuk melihat identitas terbatas, 3 kartu ringkasan saldo (Total, Sudah Dibayar, Sisa Tagihan), panel rincian tagihan dengan badge jenis tagihan kanonik, kartu BRIVA dengan isolasi batas aktif per VA, dan panduan pembayaran 5 kanal.

### Kriteria penerimaan

- AC-01A. Halaman publik dapat diakses tanpa login dan memvalidasi format NIM di sisi klien maupun server.
- AC-01B. Tagihan dengan nomor VA sama digabung menjadi satu kartu, sedangkan nomor VA berbeda ditampilkan terpisah lengkap dengan badge jenis tagihan dan batas aktifnya sendiri tanpa meminjam tenggat dari tagihan lain.
- AC-01C. Jika NIM tidak ditemukan, sistem menampilkan pesan generik yang aman tanpa membocorkan rincian basis data.

Rujukan BR-01 · FR-001, FR-004, FR-006, FR-007 · TC-LOOKUP-01

## PR-02 Wizard impor Excel/CSV & imunitas periode

Admin mengunggah berkas .xlsx atau .csv dengan memilih tahun, semester (Ganjil/Genap), dan tanggal deadline wajib. Tahap preview menampilkan klasifikasi baris sebelum commit atomik dijalankan.

### Kriteria penerimaan

- AC-02A. Periode kanonik (misal 2026.2) dan deadline dikunci pada token preview beserta hash berkas; commit menolak berkas apabila hash berubah.
- AC-02B. Baris dengan kombinasi (NIM, periode, jenis_tagihan) yang sudah terdaftar diklasifikasikan imun (EXISTING_BILL_IN_PERIOD) dan diverifikasi ulang di dalam transaksi BEGIN IMMEDIATE saat commit.
- AC-02C. Baris baru yang aman tetap disimpan (partial commit), sedangkan baris imun dan baris bermasalah masuk ke tabel Daftar Baris yang Ditolak dengan keterangan rinci.

Rujukan BR-02 · FR-009, FR-010, FR-046, FR-053 · TC-IMP-01

## PR-03 Kasir pembayaran bertahap & ledger append-only

Halaman kasir terpadu memungkinkan admin mencatat pelunasan penuh maupun cicilan bertahap dengan kalkulasi sisa real-time, validasi rupiah bulat ketat, dan perlindungan retry jaringan.

### Kriteria penerimaan

- AC-03A. Setiap pencatatan pembayaran wajib menyertakan nominal lebih dari nol, tidak melebihi sisa tagihan, dan menghasilkan entri baru pada payment_transactions dengan running_paid_total.
- AC-03B. Trigger SQLite memblokir operasi UPDATE dan DELETE langsung terhadap baris payment_transactions.
- AC-03C. Permintaan ulang dengan Idempotency-Key yang sama tidak menciptakan transaksi ganda, dan admin dapat memeriksa status pembayaran bila terjadi timeout jaringan.

Rujukan BR-03 · FR-018, FR-035, FR-038 · TC-PAY-02

## PR-04 Autentikasi internal & RBAC 5 peran

Panel admin dilindungi autentikasi internal dengan cookie sesi HttpOnly, hashing kata sandi PBKDF2-SHA256, rate limit dua lapis, dan pemeriksaan capability server-side untuk 5 peran.

### Kriteria penerimaan

- AC-04A. Login admin dibatasi per IP (20 percobaan/15 menit) dan per kombinasi IP+email (5 percobaan/15 menit).
- AC-04B. Hanya super_admin yang dapat mengelola akun admin dan membuka audit log read-only; penghapusan akun yang memiliki histori ledger ditolak dengan 409 ADMIN_HAS_PAYMENT_HISTORY.
- AC-04C. Peran viewer dan admin_akademik ditolak (403 Forbidden) saat memanggil endpoint impor atau mutasi pembayaran.

Rujukan BR-04 · FR-008, FR-012, FR-028, FR-049 · TC-RBAC-01

## PR-05 Minimisasi data & keamanan lookup publik

Portal publik dirancang agar aman diakses secara terbuka tanpa mengorbankan privasi mahasiswa maupun keamanan parser server.

### Kriteria penerimaan

- AC-05A. Payload lookup publik tidak pernah menyertakan alamat, email, nomor KTP, atau nomor telepon mahasiswa.
- AC-05B. Riwayat transaksi pembayaran rinci tidak ditampilkan pada portal publik.
- AC-05C. Log lookup hanya menyimpan hash NIM dan status hasil umum (found, not_found, invalid, rate_limited).

Rujukan BR-05 · FR-005, FR-011, FR-013 · NFR-004

## PR-06 Rekapitulasi keuangan & ekspor laporan

Admin dapat menyaring rekapitulasi penerimaan dan piutang berdasarkan program studi, periode tagihan, periode masuk, jenis tagihan kanonik, dan status, lalu mengekspornya ke CSV, Excel (.xlsx), atau PDF.

### Kriteria penerimaan

- AC-06A. Jenis tagihan diklasifikasikan deterministik ke UKT BRIVA, WISUDA, MATAKULIAH TAMBAHAN, atau CUSTOM di seluruh layer aplikasi.
- AC-06B. Ekspor CSV menetralkan potensi formula spreadsheet; tombol ekspor terlindungi apabila pemuatan filter gagal agar data basi tidak terekspor.

Rujukan BR-06 · FR-027, FR-054 · E2E-REPORTS-01

## PR-07 Siklus aktivasi tagihan & master data terproteksi

Admin dapat menonaktifkan tagihan secara individual maupun massal per periode/prodi tanpa menghapus histori, serta mengelola master 54 program studi kanonik dan periode akademik.

### Kriteria penerimaan

- AC-07A. Tagihan nonaktif tidak muncul di lookup publik dan tidak dapat menerima pembayaran baru, tetapi tetap tersimpan untuk audit historis.
- AC-07B. Penghapusan atau perubahan kode periode akademik yang masih direferensikan tagihan ditolak dengan 409 PERIOD_IN_USE.

Rujukan BR-07 · FR-022, FR-023, FR-042, FR-044
