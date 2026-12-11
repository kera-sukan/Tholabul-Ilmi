REDESAIN ANTARMUKA THOLABUL ILMI V2

Perubahan:
- Dashboard Admin, Guru, dan Wali memakai satu susunan dan bahasa desain.
- Header dashboard memiliki tombol notifikasi dan Pengaturan Profil (ikon roda gigi).
- Kartu ringkasan dan Aksi Cepat disusun konsisten.
- Navigasi bawah: Beranda, Absensi, tombol Menu berlogo empat kotak, Data, Pengaturan.
- Profil dipindahkan dari tab bawah/menu utama ke tombol Pengaturan Profil di bagian atas dashboard dan tautan Profil Saya pada Pengaturan.
- Tab Pengaturan aplikasi tersedia untuk semua peran. Admin tetap mendapat Kelola Akun; Guru/Wali mendapat Profil Saya dan Keluar.
- Menu utama menggunakan kartu dengan gaya visual seragam.
- Hak akses fitur tetap dibatasi berdasarkan peran; perubahan ini tidak mengubah database, RLS, atau data Supabase.

Penerapan:
1. Cadangkan folder V2 di GitHub.
2. Ekstrak ZIP ini.
3. Unggah isi folder V2 dan timpa file lama pada folder V2 di repositori.
4. Pastikan file css/tema-aplikasi.css ikut terunggah.
5. Buka aplikasi dan lakukan hard refresh / hapus cache situs bila tampilan lama masih tersimpan.

Pemeriksaan: semua berkas JavaScript lolos pemeriksaan sintaks Node.js. Pengujian visual dan alur langsung di Supabase tetap perlu dilakukan setelah deploy.
