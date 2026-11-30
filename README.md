# Senja Suara Festival

Senja Suara Festival adalah website pendaftaran tiket konser yang dibuat menggunakan Laravel. Website ini menyediakan halaman pendaftaran dengan tampilan sederhana dan responsif sehingga pengunjung dapat mendaftarkan diri dengan mudah.

Fitur utama website ini adalah form pendaftaran tiket yang meminta nama lengkap, alamat email, nomor WhatsApp, jenis tiket, dan jumlah tiket. Pengunjung dapat memilih jenis tiket Early Bird, Presale 2, atau VIP Experience. Sistem akan menghitung total pembayaran secara otomatis berdasarkan jenis dan jumlah tiket yang dipilih.

Data pendaftaran yang dikirim oleh pengunjung akan divalidasi dan disimpan ke dalam database. Setelah pendaftaran berhasil, sistem akan mengirimkan email konfirmasi kepada alamat email pendaftar. Email tersebut berisi data pendaftar dan detail tiket yang dipilih.

Project ini menggunakan Laravel, PHP, Blade, Tailwind CSS, Vite, dan database yang didukung oleh Laravel. Aplikasi dapat dijalankan secara lokal menggunakan `php artisan serve` dan dapat dikonfigurasi untuk mengirim email melalui layanan SMTP.

## Perbaikan terbaru

- Form menyediakan opsi untuk mengingat nama, email, dan nomor WhatsApp di `localStorage` perangkat. Data tidak disimpan ke server, dapat digunakan kembali melalui tombol autofill, dan dapat dihapus kapan saja.
- Email konfirmasi sekarang memiliki versi HTML dan teks biasa serta alamat `Reply-To` yang dapat dikonfigurasi.
- Untuk mengurangi kemungkinan email masuk spam, gunakan SMTP dari domain pengirim yang sudah diverifikasi. Atur `MAIL_FROM_ADDRESS`, `MAIL_REPLY_TO_ADDRESS`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, dan `MAIL_PASSWORD` di `.env`, lalu tambahkan record SPF dan DKIM dari penyedia email pada DNS domain. Tambahkan DMARC secara bertahap setelah SPF dan DKIM lolos.

Perbaikan kode tidak dapat menggantikan reputasi pengirim atau autentikasi DNS. Jangan gunakan alamat `From` penerima; gunakan alamat domain milik aplikasi dan pastikan SPF, DKIM, DMARC, serta reverse DNS sesuai panduan penyedia SMTP.

## Setup Supabase

1. Buat project di [Supabase](https://supabase.com/) dan salin **Project URL** serta **anon/publishable key** dari pengaturan API project. Jangan pernah memakai atau membagikan `service_role` key di frontend.
2. Jalankan isi [`supabase/schema.sql`](supabase/schema.sql) di SQL Editor Supabase. Tabel `messages` memiliki Row Level Security: semua pengunjung dapat membaca, sedangkan user yang login hanya dapat menambah, mengubah, dan menghapus pesannya sendiri. Schema juga menyiapkan counter page view agregat tanpa menyimpan nama, email, atau IP di tabel aplikasi.
3. Isi URL dan anon key di `.env` lokal:

   ```dotenv
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
   ```

   `.env` tidak boleh di-commit. Jalankan ulang `npm run dev` setelah mengubah nilai environment. Tambahkan nilai yang sama ke `.env` server produksi sebagai fallback konfigurasi halaman sebelum menjalankan `php artisan config:cache`.
4. Di Supabase, buka **Authentication → URL Configuration**. Atur **Site URL** ke alamat utama aplikasi, lalu tambahkan alamat lokal yang digunakan (misalnya `http://senjasuara.test/**` atau `http://localhost:8000/**`) dan alamat produksi `https://senjasuara.ourprojects.my.id/**` ke **Redirect URLs**. Pastikan alamat yang dipakai untuk membuka web sama dengan yang didaftarkan.
5. Untuk build/deploy GitHub Actions, tambahkan repository/environment secrets `SUPABASE_URL` dan `SUPABASE_ANON_KEY` dengan nilai yang sama. Workflow meneruskannya sebagai `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` ke build Vite. Tidak ada `service_role` key yang diperlukan.

Pengunjung dapat membaca buku pesan tanpa akun. Register dan login menggunakan email/password Supabase; bila konfirmasi email aktif, buka tautan yang dikirim sebelum login. Pesan baru dan perubahan pesan muncul otomatis di tab lain melalui Realtime.

### Login dengan Google (opsional)

1. Di Supabase, buka **Authentication → Sign In / Providers → Google**, aktifkan Google, lalu salin callback URL yang ditampilkan.
2. Di Google Cloud Console, buat OAuth Client ID bertipe **Web application**. Masukkan alamat aplikasi lokal dan produksi pada **Authorized JavaScript origins**; masukkan callback URL Supabase pada **Authorized redirect URIs**.
3. Salin Google Client ID dan Client Secret ke pengaturan provider Google di Supabase, lalu simpan.
4. Di pengaturan OAuth consent screen Google, lengkapi aplikasi dan tambahkan akun penguji bila aplikasi masih berstatus Testing. Pastikan URL lokal dan produksi sudah ada di **Authentication → URL Configuration → Redirect URLs** Supabase.

Client ID dan Client Secret Google disimpan hanya di dashboard Supabase, bukan di `.env`, GitHub Secrets, atau frontend. Tombol Google menggunakan redirect kembali ke halaman yang sedang dibuka; login email/password tetap tersedia.

Setiap pemuatan halaman mencatat satu page view. Untuk membaca totalnya, jalankan di SQL Editor Supabase:

```sql
select page_views
from public.site_stats
where id = 1;
```

Angka ini menghitung pemuatan halaman, termasuk reload dan kunjungan berulang dari orang yang sama; ini bukan jumlah pengunjung unik dan dapat dipengaruhi bot.
