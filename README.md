# Web Catatan Tugas Sederhana (Node.js)

Proyek aplikasi **Web Catatan Tugas Sederhana** yang dibangun secara bertahap menggunakan **JavaScript (Node.js)**.

## Rencana Pengembangan Bertahap
1. Inisialisasi proyek Node.js (`package.json`, `.gitignore`, `README.md`)
2. Pembuatan model OOP (`Tugas`, `TugasHarian`, `TugasKuliah`) & error handling
3. Pembuatan service logika bisnis dengan `Map` & `Array`
4. Pembuatan RESTful JSON API & halaman Web UI sederhana
5. Penambahan automated test
6. Pembungkusan container dengan Docker

## Menjalankan Web dengan Docker

Aplikasi ini berjalan pada `0.0.0.0:3000` (dapat diubah lewat environment variable `PORT`), menggunakan JavaScript ES Modules (`npm start` / `node src/main.js`), dan tidak membutuhkan instalasi package npm pihak ketiga.

### Opsi 1: Menjalankan Langsung Tanpa `Dockerfile`
Jalankan perintah berikut dari direktori root proyek ini:

- **Mode background (daemon):**
  ```bash
  docker run -d --name catatan-tugas -p 3000:3000 -v "$(pwd)":/app -w /app node:22-alpine npm start
  ```
- **Mode interaktif (log tampil langsung di terminal):**
  ```bash
  docker run --rm -it --name catatan-tugas -p 3000:3000 -v "$(pwd)":/app -w /app node:22-alpine npm start
  ```

### Opsi 2: Build Image Sendiri Menggunakan `Dockerfile`
Jika ingin membungkus aplikasi menjadi image Docker sendiri, buat file `Dockerfile` di root proyek:

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY public ./public
EXPOSE 3000
CMD ["npm", "start"]
```

Lalu build dan jalankan container:

```bash
docker build -t catatan-tugas-web .
docker run -d --name catatan-tugas -p 3000:3000 catatan-tugas-web
```

> **Catatan Port:** Jika port `3000` di host sudah dipakai, ubah mapping menjadi `-p 8080:3000` dan akses di `http://localhost:8080` (atau ubah port internal dengan `-e PORT=4000 -p 4000:4000`).

### Verifikasi & Pengelolaan Container
- **Buka Web UI:** `http://localhost:3000`
- **Cek status API:** `http://localhost:3000/api/health`
- **Lihat log server:**
  ```bash
  docker logs -f catatan-tugas
  ```
- **Hentikan, jalankan kembali, atau hapus container:**
  ```bash
  docker stop catatan-tugas
  docker start catatan-tugas
  docker rm -f catatan-tugas
  ```
