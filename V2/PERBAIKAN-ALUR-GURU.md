# Perbaikan integrasi Guru — Tholabul Ilmi V2

## Perubahan pada paket
- Admin sekarang dapat menugaskan satu atau lebih Guru aktif pada setiap kelompok melalui bagian **Guru Penanggung Jawab** di halaman Kelola Kelompok.
- Penugasan disimpan ke tabel `teacher_group_assignments`; mengakhiri penugasan mengisi `ended_at` sehingga riwayat tidak dihapus.
- Guru yang ditugaskan dapat melihat kelompoknya melalui kebijakan RLS yang sudah ada, lalu mengelola jadwal kelompok tersebut dan mencatat absensi.
- Tombol tengah navigasi kini menampilkan label **Menu**, agar pintasan Jadwal lebih mudah ditemukan.
- Versi cache script dinaikkan agar GitHub Pages mengambil file terbaru.

## Cara menerapkan
1. Ekstrak ZIP.
2. Unggah isi folder `V2` ke folder `V2` pada repositori GitHub, timpa file dengan nama yang sama.
3. Tunggu GitHub Pages selesai memperbarui.
4. Login sebagai Admin, buka **Menu → Kelola Kelompok**.
5. Pilih kelompok, lalu pada bagian **Guru Penanggung Jawab** pilih Khuswatun Khasanah dan tekan **Tugaskan**. Ulangi untuk kelompok lain yang menjadi tugas beliau.
6. Logout, login sebagai Guru, tekan **Menu → Jadwal**. Kelompok yang ditugaskan seharusnya tampil. Guru dapat membuat jadwal untuk kelompok tersebut.
7. Buka **Absensi**; jadwal dan anggota kelompok yang ditugaskan akan tersedia sesuai tanggal.

## Catatan keamanan dan database
Audit database terakhir menunjukkan tabel `teacher_group_assignments` sudah memiliki kebijakan Admin mengelola penugasan dan Guru membaca penugasannya sendiri. Kebijakan `learning_groups`, `learning_schedules`, `student_group_history`, serta helper `can_manage_learning_group()` juga sudah mendukung akses Guru berdasarkan penugasan. Karena itu paket ini tidak menyertakan SQL baru dan tidak mengubah data yang sudah ada.

Jika tombol Tugaskan mengembalikan error RLS atau permission, hentikan dan kirim teks error tersebut; jangan mengubah kebijakan secara acak.

## Pemeriksaan lokal
File JavaScript yang diubah telah diperiksa dengan `node --check`. Akses runtime tetap perlu diuji di Supabase/GitHub Pages setelah paket diunggah.
