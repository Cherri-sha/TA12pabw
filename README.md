# Frontend ReactJS Tugas Akhir (Modul 12)

Template proyek ReactJS + Vite + Tailwind CSS v4 + React Router yang terintegrasi dengan REST API Laravel Sanctum.

## Cara Menjalankan
1. Jalankan backend Laravel Modul 11 (`php artisan serve`) dan pastikan `FRONTEND_URL=http://localhost:5173` ada di `.env` Laravel.
2. Buka terminal di folder proyek ReactJS ini, lalu jalankan:
   ```bash
   npm install
   npm run dev
   ```
3. Sesuaikan endpoint `/items` dan `/relasi` beserta nama field JSON pada folder `src/pages/` sesuai dengan `routes/api.php` proyek Tugas Akhir Anda.
