# Deployment production Numeria

Panduan ini menjalankan Numeria sebagai satu container Docker di VM yang sama
dengan Nginx Proxy Manager dan aplikasi lain. Numeria menggunakan SQLite, bind
mount `/srv/data/numeria/sqlite`, dan satu instance container.

## 1. Siapkan direktori di VM

Struktur direktori yang digunakan:

```text
/srv/apps/numeria/
├── docker-compose.prod.yml
└── .env.production

/srv/data/numeria/sqlite/
└── numeria.db

/srv/backups/numeria/sqlite/
└── *.tar.gz
```

Jalankan di VM:

```bash
sudo mkdir -p /srv/apps/numeria
sudo mkdir -p /srv/data/numeria/sqlite
sudo mkdir -p /srv/backups/numeria/sqlite
sudo chown -R 1000:1000 /srv/data/numeria
```

Container Numeria berjalan sebagai user `node` non-root. Karena itu direktori
database harus dapat ditulis oleh UID `1000`.

## 2. Siapkan Docker network

Buat network eksternal yang dipakai bersama Nginx Proxy Manager:

```bash
docker network create ferileenet 2>/dev/null || true
```

Pastikan container Nginx Proxy Manager juga terhubung ke network `ferileenet`.
Tanpa ini, Nginx Proxy Manager tidak dapat menemukan hostname `numeria`.

## 3. Publish image ke GHCR

Build dan publish image melalui workflow GitHub Actions **Publish Backend
Image**. Gunakan tag release tetap, misalnya:

```text
v0.1.0
```

Image yang harus tersedia:

```text
ghcr.io/ferilee/numeria:v0.1.0
```

Jangan gunakan `latest` untuk production. Jika package GHCR bersifat private,
pastikan VM/Arcane memiliki kredensial untuk melakukan `docker pull` dari GHCR.

## 4. Buat project di Arcane

Buat project baru bernama `numeria`, lalu masukkan isi
[`docker-compose.prod.yml`](../docker-compose.prod.yml).

Compose menggunakan:

- image bertag melalui `IMAGE_TAG`;
- environment file production;
- bind mount `/srv/data/numeria/sqlite:/app/data`;
- external network `ferileenet`;
- healthcheck yang sudah didefinisikan di image Docker.

Jika editor Arcane menyimpan environment sebagai `.env`, gunakan salah satu
pilihan berikut:

1. ubah `env_file` pada compose Arcane menjadi `- .env`; atau
2. set variable Compose `ENV_FILE=.env` di project Arcane.

`IMAGE_TAG` adalah variable interpolasi Compose, bukan variable yang dibaca
melalui `env_file`. Set nilainya di variable/project environment Arcane,
misalnya:

```env
IMAGE_TAG=v0.1.0
ENV_FILE=.env
```

Alternatifnya, gunakan image yang sudah ditulis langsung:

```yaml
image: ghcr.io/ferilee/numeria:v0.1.0
```

## 5. Isi environment production

Di panel Environment Arcane, isi secret dan konfigurasi berikut:

```env
APP_URL=https://game.ferilee.gurumuda.eu.org
BETTER_AUTH_URL=https://game.ferilee.gurumuda.eu.org
BETTER_AUTH_SECRET=<secret-acak>
DEVICE_TOKEN_PEPPER=<secret-acak-berbeda>
GOOGLE_GENERATIVE_AI_API_KEY=<gemini-api-key>
GEMINI_API_BASE_URL=https://generativelanguage.googleapis.com/v1beta
GEMINI_MODEL=gemini-3.5-flash
```

Buat dua secret aplikasi yang berbeda:

```bash
openssl rand -hex 32
openssl rand -hex 32
```

`GOOGLE_GENERATIVE_AI_API_KEY` dibuat melalui
[Google AI Studio API Keys](https://aistudio.google.com/apikey). Simpan key
hanya di Arcane atau secret manager; jangan commit ke Git.

API key Gemini boleh dikosongkan jika tutor online tidak digunakan. Numeria
juga menerima nama variable `GEMINI_API_KEY`, tetapi
`GOOGLE_GENERATIVE_AI_API_KEY` adalah nama yang direkomendasikan.

## 6. Deploy dari Arcane

Setelah image GHCR dan environment siap:

1. Simpan compose dan environment di project `numeria`.
2. Jalankan **Push and Redeploy**.
3. Pastikan image yang ditarik adalah `v0.1.0`.

Pada deployment pertama, migration database dan seed konten awal berjalan saat
container mulai. Jangan menjalankan dua container Numeria yang memakai SQLite
yang sama.

## 7. Konfigurasi Nginx Proxy Manager

Buat Proxy Host dengan nilai:

```text
Domain: game.ferilee.gurumuda.eu.org
Scheme: http
Forward Hostname/IP: numeria
Forward Port: 3000
```

Aktifkan WebSocket Support, pasang sertifikat Let's Encrypt, dan aktifkan
Force SSL. Pastikan Proxy Host dan Numeria sama-sama berada di network
`ferileenet`.

## 8. Verifikasi deployment

Di VM:

```bash
docker inspect numeria --format 'status={{.State.Status}} health={{.State.Health.Status}}'
docker logs numeria --since 5m
curl -fsS https://game.ferilee.gurumuda.eu.org/healthz
```

Endpoint health harus mengembalikan JSON dengan `"ok": true`. Setelah itu:

1. buka dashboard melalui domain production;
2. buat akun guru;
3. buat satu kelas;
4. terbitkan minimal satu misi;
5. uji join dan sinkronisasi dari APK.

Untuk pilot pertama, terbitkan misi 1–2 saja dan ikuti
[`pilot-runbook.md`](pilot-runbook.md).

## 9. Rilis versi baru

Untuk merilis versi baru, misalnya `v0.1.1`:

1. publish image `ghcr.io/ferilee/numeria:v0.1.1` ke GHCR;
2. ubah `IMAGE_TAG` menjadi `v0.1.1` di Arcane, atau ubah tag image langsung;
3. jalankan **Push and Redeploy**;
4. verifikasi healthcheck dan log.

Database di `/srv/data/numeria/sqlite` dipertahankan selama proses redeploy.

## 10. Backup SQLite

Hentikan container sebelum backup file SQLite agar file database, WAL, dan SHM
berada dalam keadaan konsisten:

```bash
cd /srv/apps/numeria
docker compose -f docker-compose.prod.yml stop numeria
sudo tar -czf \
  /srv/backups/numeria/sqlite/numeria-$(date +%Y%m%d-%H%M%S).tar.gz \
  -C /srv/data/numeria/sqlite .
docker compose -f docker-compose.prod.yml start numeria
```

Simpan backup di lokasi atau storage yang berbeda dari VM, dan lakukan uji
restore berkala. Simpan file environment production di password manager atau
secret manager, bukan di repository Git.
