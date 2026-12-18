# SALUTKU | Dokumen Kebutuhan Bisnis (BRD)

Edisi portofolio · 18 Desember 2026 · Berdasarkan dokumentasi SALUTKU (Schema v11)

SALUTKU adalah sistem administrasi dan keuangan berbasis web untuk UT SALUT Awwabin Tangerang. Sistem ini mengurangi ketergantungan pada pengecekan tagihan manual melalui chat sekaligus memberi tim admin kendali penuh atas data mahasiswa, tagihan, impor spreadsheet, dan rekapitulasi keuangan dengan jejak audit yang utuh.

## Latar belakang dan tujuan

Sebelum SALUTKU dibangun, pengecekan status pembayaran mahasiswa dilakukan secara manual oleh admin dengan membuka berkas spreadsheet setiap kali ada pesan masuk. Saat masa registrasi semester tiba, pola ini menimbulkan antrean pertanyaan berulang, risiko salah salin nomor BRIVA, dan kesulitan menyusun laporan penerimaan per program studi.

SALUTKU dirumuskan untuk mencapai empat sasaran utama: menurunkan beban pertanyaan manual terkait tagihan, mempercepat akses informasi pembayaran mahasiswa di bawah 3 detik, membatasi eksposur data pribadi di halaman publik, dan memungkinkan admin memperbarui data tagihan secara mandiri tanpa bantuan developer.

### Peran dan tanggung jawab

- Mahasiswa mengakses portal publik menggunakan NIM untuk melihat status tagihan aktif, nomor BRIVA, batas aktif, dan panduan pembayaran.
- Admin operasional (admin, admin akademik, admin keuangan) mengelola data mahasiswa, tagihan, pembayaran bertahap, impor spreadsheet, serta rekapitulasi keuangan sesuai kewenangan perannya.
- Super admin mengelola akun pengguna internal, menetapkan peran akses, dan meninjau audit log read-only.
- Viewer meninjau ringkasan dan laporan secara baca-saja tanpa hak mengubah data.

## BR-01 Mempercepat akses informasi tagihan mahasiswa

Mahasiswa perlu mengetahui status pembayaran dan nomor Virtual Account BRIVA kapan saja tanpa menunggu balasan chat admin di jam kerja. Informasi harus disajikan ringkas, jelas, dan mudah dibaca di layar ponsel maupun komputer.

### Cara menilai

- Mahasiswa dapat membuka portal publik tanpa akun dan memperoleh hasil lookup NIM valid dalam waktu kurang dari 3 detik pada kondisi normal.
- Ringkasan membedakan status Belum Lunas, Lunas Sebagian, dan Lunas secara akurat berdasarkan total nominal terbayar terhadap total tagihan aktif.

Rujukan PR-01 · FR-001, FR-004 · NFR-001, NFR-006

## BR-02 Mencegah penimpaan data saat impor ulang spreadsheet

Tim admin rutin menerima dan mengunggah berkas Excel atau CSV tagihan setiap semester. Tanpa perlindungan, unggahan ulang dapat menimpa nominal atau nomor BRIVA yang sebelumnya telah dikoreksi secara manual atau sudah dibayar sebagian.

### Cara menilai

- Kombinasi (NIM, periode, jenis_tagihan) yang sudah terdaftar di sistem tidak pernah berubah saat file yang sama atau versi revisinya diunggah ulang.
- Baris baru yang valid tetap tersimpan, sementara baris yang sudah ada atau bermasalah dicatat rinci dalam daftar karantina untuk ditinjau admin.

Rujukan PR-02 · FR-009, FR-010, FR-053 · NFR-005

## BR-03 Menjaga jejak audit akuntansi yang tidak dapat dimanipulasi

Setiap perubahan pembayaran—baik pelunasan penuh maupun cicilan bertahap—harus dapat ditelusuri secara kronologis. Risiko klik ganda atau gangguan jaringan saat admin mencatat pembayaran tidak boleh menghasilkan pencatatan transaksi ganda.

### Cara menilai

- Setiap pembayaran tercatat sebagai entri baru pada riwayat transaksi yang tidak dapat diubah maupun dihapus secara langsung.
- Pengiriman ulang permintaan pembayaran dengan kunci idempotensi yang sama hanya mengurangi saldo tagihan satu kali.

Rujukan PR-03 · FR-035, FR-038, FR-040 · NFR-005

## BR-04 Memisahkan kewenangan akses internal secara tegas

Karena sistem menangani data biodata mahasiswa dan catatan keuangan sekaligus, tidak semua staf boleh mengubah nominal tagihan, mengimpor file massal, atau mengelola akun admin lain.

### Cara menilai

- Lima peran (super_admin, admin, admin_akademik, admin_keuangan, viewer) diverifikasi di sisi server pada setiap endpoint API.
- Upaya akses di luar kewenangan ditolak dengan status 403 Forbidden tanpa mengubah data basis data.

Rujukan PR-04 · FR-012, FR-028 · NFR-003

## BR-05 Melindungi privasi data pribadi pada portal publik

Pencarian tagihan memakai NIM demi kemudahan mahasiswa, tetapi halaman publik tidak boleh membocorkan biodata sensitif seperti nomor KTP, alamat rumah, email, atau nomor telepon, serta tidak boleh membuka peluang enumerasi NIM massal.

### Cara menilai

- Respons lookup publik hanya memuat NIM, nama lengkap, program studi, periode pembayaran, dan rincian tagihan aktif.
- Endpoint lookup dilindungi rate limit per IP dan hanya menyimpan hash NIM pada log pencarian.

Rujukan PR-05 · FR-005, FR-007, FR-011, FR-013 · NFR-004

## BR-06 Menyediakan rekapitulasi keuangan lintas dimensi yang akurat

Pengelola SALUT memerlukan gambaran cepat mengenai total tagihan, penerimaan, dan sisa tunggakan berdasarkan program studi, periode tagihan, periode masuk, jenis tagihan, dan status pembayaran dalam format siap bagikan.

### Cara menilai

- Filter multi-dimensi pada rekapitulasi keuangan menghasilkan angka yang konsisten antara tampilan layar dan berkas ekspor CSV, Excel (.xlsx), maupun PDF.
- Tagihan nonaktif dikecualikan secara default dari ringkasan umum tanpa menghapus histori auditnya.

Rujukan PR-06 · FR-026, FR-027, FR-044, FR-054

## BR-07 Menjaga biaya operasional tetap efisien dan mandiri

Sebagai layanan tingkat sentra layanan, SALUTKU harus dapat dijalankan pada satu VPS standar tanpa ketergantungan pada layanan basis data atau autentikasi berbayar yang kompleks.

### Cara menilai

- Backend, basis data SQLite, portal publik, dan dasbor admin berjalan dalam satu unit layanan terkelola dengan skrip backup dan verifikasi restore otomatis.

Rujukan PR-07 · NFR-008 · ADR-001

## Ruang lingkup dan evaluasi

Dokumen ini mencakup portal lookup mahasiswa publik, dasbor admin SPA, impor workbook XLSX/CSV, kasir pembayaran bertahap, master data prodi dan periode, RBAC 5 peran, rekapitulasi keuangan, serta audit log. Integrasi payment gateway otomatis, sinkronisasi API langsung ke sistem UT pusat, dan notifikasi WhatsApp otomatis berada di luar ruang lingkup rilis ini.
