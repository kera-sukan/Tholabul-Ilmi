# Catatan Penyelarasan Desain Tholabul Ilmi V2

## Tujuan
Menyelaraskan sisa komponen visual lama dengan sistem desain terpusat V2 tanpa mengubah fungsi aplikasi.

## File yang diubah
1. `css/dashboard.css`
   - Menghapus aturan dashboard lama yang tidak lagi dipakai oleh markup dashboard V2.
   - Mempertahankan file sebagai entry-point stylesheet agar struktur pemanggilan CSS tidak berubah.
   - Dashboard V2 menggunakan kelas `ti-*` yang definisi visualnya berada di `css/tema-aplikasi.css`.
2. `css/tema-aplikasi.css`
   - Menambahkan penyelarasan visual untuk halaman Data Santri, Kelola Kelompok, dan dialog/notifikasi.
   - Menyamakan warna utama, border, radius, dan bayangan dengan token desain V2.
3. `index.html`
   - Menaikkan query version CSS dashboard dan tema agar browser mengambil stylesheet terbaru.

## File yang tidak diubah
- Seluruh file JavaScript (`*.js`).
- Seluruh file SQL (`*.sql`).
- Struktur elemen HTML dan atribut interaksi selain URL versi stylesheet pada `index.html`.

## Batasan
Perubahan ini merupakan penyelarasan dasar, bukan redesign ulang seluruh halaman. Class, ID, atribut `data-*`, event handler, alur Supabase, dan struktur DOM dipertahankan.
