# Tholabul Ilmi V2 — paket perbaikan inti

Paket ini berisi perbaikan terarah untuk V2 yang sudah ada. Tidak ada tabel atau data yang dihapus.

## Yang diperbaiki pada kode

- Menyamakan role di modul absensi, jadwal, dan controller dengan nilai database: `admin`, `guru`, `wali`.
- Mengubah pencarian daftar Guru pada modul jadwal agar memakai `role = guru`.
- Menghapus pemanggilan ganda `kelola-akun.js`.
- Menyembunyikan pintasan menu yang tidak tersedia bagi role terkait dan menghilangkan pintasan Pembelajaran/Laporan yang masih berupa placeholder.
- Menyediakan beranda sederhana untuk Guru dan Wali; Admin tetap memakai dashboard yang sudah ada.
- Memperbaiki tampilan absensi manual agar pemilihan kelompok tetap terlihat setelah daftar santri dimuat, sehingga Guru/Admin dapat mengganti kelompok tanpa membuka ulang halaman Absensi.

## SQL

File `perbaikan-tholabul-ilmi-v2.sql` memperbaiki helper akses Wali/Guru, membuka baca data murid secara terbatas untuk Guru/Wali, dan memperbaiki kebijakan INSERT/UPDATE absensi.

SQL tersebut tidak dijalankan otomatis. Sebelum menjalankan:

1. Buat backup database Supabase.
2. Buka Supabase SQL Editor.
3. Jalankan seluruh isi file SQL dalam satu eksekusi.
4. Jika muncul error, hentikan dan simpan pesan error lengkap; jangan menjalankan ulang sebagian secara acak.

## Penerapan kode

Unggah isi folder `V2` ke folder `V2` pada repositori GitHub, dengan mempertahankan struktur folder. Jangan mengunggah folder proyek induk ke dalam folder `V2`.

## Batas verifikasi

Pemeriksaan sintaks JavaScript, konsistensi referensi file, dan uji regresi alur tampilan pemilihan kelompok absensi manual telah dilakukan secara lokal. Perubahan SQL harus dijalankan dan diuji pada proyek Supabase sebenarnya untuk memastikan kebijakan cocok dengan kondisi runtime. Karena itu paket ini belum boleh dianggap sudah teruji produksi sebelum pengujian login Admin/Guru/Wali, daftar murid, absensi terjadwal, absensi manual, dan riwayat Wali berhasil.
