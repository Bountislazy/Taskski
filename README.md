# Web Catatan Tugas Sederhana (Node.js)

Aplikasi web manajemen catatan tugas berbasis **JavaScript (Node.js ES Modules)** tanpa dependensi eksternal. Proyek ini menerapkan pemrograman modular, **Object-Oriented Programming (OOP)**, struktur data `Map` dan `Array`, **RESTful JSON API**, antarmuka Web UI sederhana, serta siap dijalankan di dalam container **Docker**.

---

Link Video : [[https://drive.google.com/drive/folders/1G66WQiW_8T1YmQWQ9InxyUnWheN_eQ_0?usp=sharing](https://drive.google.com/file/d/1WNX2MOeJfB4PtrwbPDIyFOf0GYKEkK0s/view?usp=sharing)](https://drive.google.com/drive/folders/1G66WQiW_8T1YmQWQ9InxyUnWheN_eQ_0?usp=sharing)

Link Github : https://github.com/Bountislazy/Taskski



## Fitur Utama

- **Kategori Tugas (OOP):** Mendukung `TugasKuliah` (atribut `matkul`) dan `TugasHarian` (atribut `menit`) yang mewarisi class `Tugas` dengan perhitungan skor prioritas otomatis.
- **Penyimpanan In-Memory:** Pengelolaan tugas berbasis `Map` (`#tugasMap`) untuk pencarian ID cepat dan `Array` (`#riwayat`) untuk mencatat riwayat aktivitas.
- **RESTful JSON API:** Dibangun dengan modul bawaan `node:http` lengkap dengan error handling terstruktur (`AppError`, `BadRequestError`, `NotFoundError`).
- **Web UI Sederhana:** Halaman HTML interaktif di `public/index.html` untuk menambah, melihat, menandai selesai, dan menghapus tugas.
- **Siap Container (Docker):** Dilengkapi `Dockerfile` (berbasis `node:22-alpine`, user non-root `node`, dan `HEALTHCHECK`), `.dockerignore`, serta `docker-compose.yml`.

---

## Struktur Repositori

```text
.
├── .dockerignore
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
├── README.md
├── public/
│   └── index.html              # Antarmuka Web UI sederhana
└── src/
    ├── main.js                 # Entry point aplikasi (menjalankan HTTP server)
    ├── errors.js               # Custom error class (AppError, BadRequestError, NotFoundError)
    ├── api/
    │   └── server.js           # Routing RESTful JSON API & penyajian halaman HTML
    ├── models/
    │   └── Tugas.js            # Model OOP: Tugas, TugasHarian, TugasKuliah
    └── services/
        └── CatatanService.js   # Logika bisnis dengan Map & Array
```

---

## Penerapan Konsep Pemrograman

1. **Variabel & Fungsi:** Menggunakan `const` dan `let` sesuai mutabilitasnya, fungsi helper sinkron (`kirimJson`), fungsi asinkron (`bacaJson` dengan `async/await`), serta fungsi factory dengan parameter default (`createServer`).
2. **Struktur Data:**
   - `Map` (`#tugasMap`) untuk menyimpan dan mengakses objek tugas berdasarkan ID (`TGS-1`, `TGS-2`, dst.).
   - `Array` (`#riwayat`, `hasil`) untuk mencatat riwayat aktivitas dan menampung daftar tugas hasil filter.
   - `Object` untuk representasi data JSON pada `toJSON()` dan `ringkasan()`.
3. **Konsep OOP:**
   - **Encapsulation:** Private fields (`#id`, `#judul`, `#selesai`, `#tugasMap`, `#riwayat`, `#urut`) beserta getter/setter (`set judul` dengan validasi) dan private method (`#buatId`).
   - **Inheritance:** `TugasHarian` dan `TugasKuliah` mewarisi `Tugas` (`extends`), serta `BadRequestError` dan `NotFoundError` mewarisi `AppError`.
   - **Polymorphism:** Method `hitungSkor()` dan `toJSON()` di-override oleh masing-masing subclass sesuai kategori tugas.

---

## Cara Menjalankan Aplikasi

Aplikasi berjalan pada `0.0.0.0:3000` (port dapat diubah melalui environment variable `PORT`).

### 1. Menjalankan Secara Lokal (Node.js)

Pastikan Node.js (disarankan v22+) sudah terpasang, lalu jalankan dari root proyek:

```bash
npm start
# atau:
node src/main.js
```

Buka browser dan akses `http://localhost:3000`.

### 2. Menjalankan dengan Docker (`Dockerfile`)

`Dockerfile` di root proyek menggunakan image ringan `node:22-alpine`, menjalankan aplikasi sebagai user non-root `node`, dan menyertakan `HEALTHCHECK` ke endpoint `/api/health`.

Build image dan jalankan container:

```bash
docker build -t catatan-tugas-web .
docker run -d --name catatan-tugas -p 3000:3000 catatan-tugas-web
```

> **Catatan Port:** Jika port `3000` di host sudah terpakai, ubah port mapping host menjadi `-p 8080:3000` lalu akses `http://localhost:8080` (atau ubah port internal dengan `-e PORT=4000 -p 4000:4000`).

### 3. Menjalankan dengan Docker Compose

Untuk build dan menjalankan layanan secara praktis menggunakan `docker-compose.yml`:

```bash
docker compose up -d --build
```

Untuk menghentikan dan menghapus container:

```bash
docker compose down
```

### Verifikasi & Pengelolaan Container

- **Buka Web UI:** `http://localhost:3000`
- **Cek status API:** `http://localhost:3000/api/health`
- **Lihat status container (termasuk status healthcheck):**
  ```bash
  docker ps
  ```
- **Lihat log server:**
  ```bash
  docker logs -f catatan-tugas
  ```
- **Hentikan, jalankan ulang, atau hapus container:**
  ```bash
  docker stop catatan-tugas
  docker start catatan-tugas
  docker rm -f catatan-tugas
  ```

---

## Daftar Endpoint REST API

| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/` | Menampilkan halaman Web UI (`public/index.html`) |
| `GET` | `/api/health` | Mengecek status kesehatan server (`{ success: true, status: "ok" }`) |
| `GET` | `/api/ringkasan` | Menampilkan total tugas, selesai, belum selesai, dan 5 riwayat terakhir |
| `GET` | `/api/tugas` | Mengambil semua tugas (opsional filter: `?kategori=kuliah` atau `?kategori=harian`) |
| `GET` | `/api/tugas/:id` | Mengambil detail satu tugas berdasarkan ID |
| `POST` | `/api/tugas` | Menambah tugas baru (JSON body: `judul`, `kategori`, `prioritas`, `matkul`/`menit`) |
| `PATCH` | `/api/tugas/:id/selesai` | Menandai tugas sebagai selesai |
| `DELETE` | `/api/tugas/:id` | Menghapus tugas berdasarkan ID |

Contoh menambah tugas melalui `curl`:

```bash
curl -X POST http://localhost:3000/api/tugas \
  -H "Content-Type: application/json" \
  -d '{"kategori":"kuliah","judul":"Presentasi Docker","prioritas":"tinggi","matkul":"PBO"}'
```
