# Deployment production di Arcane

Kota Aljabar adalah proyek terpisah dari Dianyssa. Gunakan image, volume SQLite, domain, dan proyek Arcane sendiri agar kegagalan satu aplikasi tidak memengaruhi yang lain.

## Persiapan

1. Buat DNS `game.ferilee.gurumuda.eu.org` menuju IP VM.
2. Pastikan external Docker network tersedia: `docker network create ferileenet` bila belum ada.
3. Salin `docker-compose.prod.yml` dan `.env.production.example` ke proyek Arcane baru.
4. Buat dua rahasia yang berbeda dengan `openssl rand -hex 32` untuk `BETTER_AUTH_SECRET` dan `DEVICE_TOKEN_PEPPER`.
5. Isi API key Gemini jika tutor online akan diaktifkan.
6. Pull dan deploy image bertag tetap, misalnya `v0.1.0`; jangan gunakan `latest`.

Image dibuat melalui workflow GitHub Actions **Publish Backend Image**. Input workflow harus berupa versi semantik seperti `v0.1.0`.

Arcane menggunakan `.env.production` secara default. Bila nama file environment di Arcane berbeda, set variabel Compose `ENV_FILE` ke nama file tersebut.

Di Nginx Proxy Manager, arahkan domain ke `http://kota-aljabar:3000`, aktifkan WebSocket, lalu pasang sertifikat Let's Encrypt dan Force SSL.

## Verifikasi

```bash
docker inspect kota-aljabar --format 'status={{.State.Status}} health={{.State.Health.Status}}'
curl -fsS https://game.ferilee.gurumuda.eu.org/healthz
docker logs kota-aljabar --since 5m
```

Setelah dashboard dapat dibuka, buat akun guru, buat satu kelas, lalu terbitkan minimal misi pertama sebelum menguji APK.

Untuk pilot pertama, terbitkan misi 1–2 saja dan ikuti [`pilot-runbook.md`](pilot-runbook.md).

## Backup

Volume `kota_aljabar_data` memuat database kelas dan progres. Backup volume ini secara konsisten saat container dihentikan, atau gunakan mekanisme snapshot SQLite yang tervalidasi. Simpan `.env.production` di password manager, bukan Git.
