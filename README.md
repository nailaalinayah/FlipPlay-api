# FlipPlay

FlipPlay adalah aplikasi katalog media digital yang dikembangkan menggunakan Laravel sebagai backend REST API dan HTML, CSS, serta JavaScript sebagai frontend. Aplikasi ini memungkinkan pengguna untuk melihat berbagai konten media, menyimpan konten ke koleksi pribadi, serta memberikan akses kepada Creator untuk mengelola konten melalui fitur Creator Studio.

Project ini dikembangkan sebagai bagian dari Praktikum Pemrograman Web.

## Teknologi yang Digunakan

- **Backend:** Laravel, PHP
- **API:** REST API (JSON)
- **Frontend:** HTML, CSS, JavaScript
- **Database:** SQLite / MySQL
- **Authentication:** JWT (JSON Web Token)
- **API Testing:** Postman
- **Testing:** PHPUnit
- **Version Control:** Git dan GitHub

## Fitur Aplikasi

### 1. Halaman Utama (Home)
- Menampilkan katalog media yang tersedia.
- Pengunjung dapat melihat daftar konten tanpa harus login.
- Menampilkan informasi media seperti judul, jenis, genre, tahun, deskripsi, dan gambar.
- Mengambil data media melalui REST API.

**Cara penggunaan:**
1. Buka halaman utama FlipPlay.
2. Lihat daftar media yang tersedia.
3. Pilih media untuk melihat informasi kontennya.

### 2. Register dan Login
- Pengguna dapat membuat akun baru.
- Pengguna dapat login menggunakan email dan password.
- Sistem menggunakan JWT untuk autentikasi.
- Token digunakan untuk mengakses fitur yang memerlukan login.

**Cara penggunaan:**
1. Buka halaman Register.
2. Isi nama, email, dan password.
3. Kirim formulir pendaftaran.
4. Setelah berhasil, buka halaman Login.
5. Masukkan email dan password yang sudah didaftarkan.

### 3. User Collection
- Pengguna yang sudah login dapat menyimpan media ke koleksi pribadi.
- Pengguna dapat melihat daftar media yang tersimpan.
- Pengguna dapat menghapus media dari koleksi.
- Setiap koleksi hanya dapat diakses oleh pemilik akun.

**Cara penggunaan:**
1. Login menggunakan akun User.
2. Pilih media yang ingin disimpan.
3. Tambahkan media ke koleksi.
4. Buka halaman Collection untuk melihat media yang tersimpan.
5. Hapus media jika sudah tidak ingin menyimpannya.

### 4. Creator Studio
- Halaman khusus untuk pengguna dengan role Creator.
- Menambahkan media baru.
- Melihat daftar media yang dikelola.
- Mengedit informasi media.
- Menghapus media.
- Mengunggah gambar cover media.

**Cara penggunaan:**
1. Login menggunakan akun Creator.
2. Buka halaman Creator Studio.
3. Isi informasi media seperti judul, jenis, genre, tahun, dan deskripsi.
4. Tambahkan gambar cover jika diperlukan.
5. Simpan media untuk menambahkannya ke katalog.
6. Gunakan fitur Edit untuk memperbarui informasi.
7. Gunakan fitur Delete untuk menghapus media.

### 5. Autentikasi dan Hak Akses
- Menggunakan JWT untuk mengamankan akses API.
- Role User dan Creator memiliki hak akses berbeda.
- User hanya dapat menggunakan fitur yang membutuhkan autentikasi sebagai pengguna biasa.
- Creator memiliki akses tambahan untuk mengelola media.
- Middleware digunakan untuk membatasi akses berdasarkan role.

### 6. Upload Gambar
- Creator dapat mengunggah gambar cover media.
- Format gambar yang didukung: JPG, JPEG, PNG, dan WEBP.
- Ukuran maksimal gambar adalah 2 MB.
- File gambar disimpan menggunakan Laravel Storage.

## Persyaratan Instalasi

Sebelum menjalankan project, pastikan perangkat sudah memiliki:

- PHP 8.2 atau lebih baru.
- Composer.
- SQLite dengan ekstensi PDO SQLite, atau MySQL.
- Node.js (opsional, untuk pengembangan stylesheet).
- Visual Studio Code.
- Ekstensi Live Server pada VS Code.
- Postman (untuk pengujian API).
- Git.

## Instalasi dan Konfigurasi Backend

### 1. Clone Repository

```bash
git clone https://github.com/nailaalinayah/FlipPlay-api.git
```

Masuk ke folder project:

```bash
cd FlipPlay-api
```

### 2. Install Dependency

```bash
composer install
```

### 3. Konfigurasi Environment

Salin file `.env.example` menjadi `.env`.

Untuk PowerShell:

```powershell
Copy-Item .env.example .env
```

### 4. Generate Application Key dan JWT Secret

```bash
php artisan key:generate
```

```bash
php artisan jwt:secret
```

### 5. Konfigurasi Database

Secara default, project menggunakan SQLite.

Buat file database:

```powershell
New-Item -ItemType File -Path database/database.sqlite
```

Pastikan konfigurasi `.env` menggunakan:

```env
DB_CONNECTION=sqlite
```

Jika ingin menggunakan MySQL, buat database bernama `flipplay_db`, kemudian sesuaikan konfigurasi:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay_db
DB_USERNAME=root
DB_PASSWORD=
```

Sesuaikan username dan password dengan konfigurasi MySQL masing-masing.

### 6. Jalankan Migration dan Seeder

```bash
php artisan migrate --seed
```

Perintah ini digunakan untuk membuat tabel database dan memasukkan data awal, termasuk akun demo Creator.

### 7. Konfigurasi Storage

Jalankan perintah:

```bash
php artisan storage:link
```

Perintah ini digunakan agar gambar yang diunggah dapat diakses melalui URL publik.

### 8. Jalankan Backend

```bash
php artisan serve
```

Backend akan berjalan pada:

```text
http://127.0.0.1:8000
```

Base URL API:

```text
http://127.0.0.1:8000/api
```

## Menjalankan Frontend

### 1. Buka Folder Project

Buka folder FlipPlay menggunakan Visual Studio Code.

### 2. Jalankan Live Server

Klik kanan file `index.html`, kemudian pilih:

**Open with Live Server**

Frontend akan berjalan pada alamat default:

```text
http://127.0.0.1:5500
```

File frontend yang tersedia:

- `index.html` – Halaman utama.
- `the-vibe-grid.html` – Halaman The Vibe Grid.
- `creator-studio.html` – Halaman Creator Studio.

### 3. Konfigurasi API

Alamat backend diatur melalui file:

```text
api-config.js
```

Konfigurasi default:

```javascript
window.FLIPPLAY_API_URL = window.FLIPPLAY_API_URL || "http://127.0.0.1:8000/api";
```

Jika backend berjalan pada alamat berbeda, sesuaikan URL tersebut.

### 4. Konfigurasi CORS

Pastikan alamat frontend sudah terdaftar pada konfigurasi CORS melalui `.env`.

Contoh:

```env
CORS_ALLOWED_ORIGINS=http://127.0.0.1:5500,http://localhost:5500
```

Jika menggunakan port atau alamat lain, tambahkan origin frontend yang sesuai.

## Akun Demo

Akun Creator tersedia melalui database seeder.

| Role | Email | Password |
|---|---|---|
| Creator | creator@flipplay.test | creator123 |

Untuk membuat akun User, lakukan registrasi melalui halaman Register.

**Catatan:** Akun demo digunakan untuk pengujian lokal. Jangan menggunakan kredensial demo sebagai akun produksi.

## Dokumentasi API

Base URL:

```text
http://127.0.0.1:8000/api
```

### Authentication

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Registrasi pengguna |
| POST | `/auth/login` | Login pengguna |
| GET | `/auth/me` | Mendapatkan informasi pengguna yang sedang login |
| POST | `/auth/logout` | Logout dan invalidasi token |

### Media

| Method | Endpoint | Hak Akses | Keterangan |
|---|---|---|---|
| GET | `/media` | Public | Menampilkan semua media |
| GET | `/media/{id}` | Public | Menampilkan detail media |
| GET | `/creator/media` | Creator | Menampilkan media yang dikelola |
| POST | `/creator/media` | Creator | Menambahkan media |
| GET | `/creator/media/{id}` | Creator | Menampilkan detail media |
| PUT | `/creator/media/{id}` | Creator | Memperbarui media |
| DELETE | `/creator/media/{id}` | Creator | Menghapus media |

### Collection

| Method | Endpoint | Hak Akses | Keterangan |
|---|---|---|---|
| GET | `/collection` | Authenticated | Melihat koleksi pribadi |
| POST | `/collection` | Authenticated | Menambahkan media ke koleksi |
| DELETE | `/collection/{mediaId}` | Authenticated | Menghapus media dari koleksi |

### Format Request Media

Untuk menambahkan atau memperbarui media, gunakan data:

- `title`
- `jenis`
- `genre`
- `tahun`
- `description`
- `image` (opsional)

Upload gambar menggunakan `multipart/form-data`.

## Pengujian Aplikasi

### 1. Pengujian Otomatis

Project menyediakan pengujian menggunakan PHPUnit.

Jalankan:

```bash
php artisan test
```

Pengujian menggunakan database SQLite sementara sehingga tidak mengubah database aplikasi utama.

### 2. Pengujian Menggunakan Postman

Project menyediakan koleksi Postman pada:

```text
postman/FlipPlay.postman_collection.json
```

Langkah pengujian:

1. Buka aplikasi Postman.
2. Pilih Import.
3. Pilih file `FlipPlay.postman_collection.json`.
4. Pastikan backend sudah berjalan.
5. Sesuaikan variabel email dan password dengan akun pengujian.
6. Jalankan request Login terlebih dahulu.
7. Gunakan token JWT untuk menguji endpoint yang membutuhkan autentikasi.
8. Uji endpoint sesuai role User atau Creator.

### 3. Skenario Pengujian Fitur

| No. | Fitur | Hasil yang Diharapkan |
|---|---|---|
| 1 | Register | Akun pengguna berhasil dibuat |
| 2 | Login | Pengguna mendapatkan token JWT |
| 3 | Menampilkan media | Daftar media berhasil ditampilkan |
| 4 | Menyimpan Collection | Media masuk ke koleksi pengguna |
| 5 | Menghapus Collection | Media terhapus dari koleksi |
| 6 | Menambahkan media | Creator berhasil menambahkan media |
| 7 | Mengedit media | Informasi media berhasil diperbarui |
| 8 | Menghapus media | Media berhasil dihapus |
| 9 | Upload gambar | Gambar berhasil disimpan dan ditampilkan |
| 10 | Pembatasan role | User biasa tidak dapat mengakses fitur khusus Creator |

## Struktur Project

```text
FlipPlay-api/
│
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/
│   │   ├── Middleware/
│   │   ├── Requests/
│   │   └── Resources/
│   └── Models/
│
├── bootstrap/
├── config/
├── database/
│   ├── migrations/
│   └── seeders/
│
├── images/
├── postman/
├── public/
├── resources/
├── routes/
│
├── tests/
│   └── Feature/
│
├── api-config.js
├── creator-studio.html
├── creator.studio.js
├── creator-studio.css
├── home-feed.css
├── index.html
├── main.css
├── output.css
├── script.js
├── the-vibe-grid.html
├── the-vibe-grid.css
├── the-vibe-grid.js
├── composer.json
├── package.json
└── README.md
```

## Repository

GitHub: https://github.com/nailaalinayah/FlipPlay-api

---

**FlipPlay – Praktikum Pemrograman Web**  
Universitas Muhammadiyah Malang
