# Runbook pilot Kota Aljabar

Pilot pertama memakai dua misi, satu kelas guru, dan minimal dua perangkat Android. Jangan menerbitkan misi 3–10 sebelum hasil pilot ditinjau.

## 1. Siapkan GitHub dan EAS

Folder ini menjadi repositori privat `ferilee/kota-aljabar`. Setelah repository tersedia, autentikasi Expo lalu hubungkan aplikasi dari folder `mobile`:

```bash
pnpm mobile:eas:init
pnpm mobile:build:preview
```

Inisialisasi membuat `expo.extra.eas.projectId`; build preview pertama membuat atau memilih kredensial penandatanganan Android. Commit perubahan `mobile/app.json` setelah inisialisasi berhasil.

Buat Expo personal access token dan simpan sebagai repository secret GitHub bernama `EXPO_TOKEN`. Workflow **Build Pilot APK** selanjutnya dapat memicu build tanpa interaksi dan menampilkan tautan build EAS.

## 2. Publish backend

Jalankan workflow **Publish Backend Image** dengan tag `v0.1.0`. Workflow menolak tag bebas dan menerbitkan:

- `ghcr.io/ferilee/kota-aljabar:v0.1.0`
- tag `sha-*` untuk pelacakan commit

Di Arcane, buat proyek terpisah memakai `docker-compose.prod.yml` dan `.env.production`. Gunakan dua nilai rahasia berbeda:

```bash
openssl rand -hex 32 # BETTER_AUTH_SECRET
openssl rand -hex 32 # DEVICE_TOKEN_PEPPER
```

Jangan menyalin nilai rahasia dari Dianyssa. Arahkan Nginx Proxy Manager `game.ferilee.gurumuda.eu.org` ke `http://kota-aljabar:3000`, lalu aktifkan Let's Encrypt dan Force SSL.

## 3. Siapkan kelas dan konten

1. Buka dashboard production dan buat akun guru.
2. Buat satu kelas pilot dan catat kode kelas enam karakter.
3. Tinjau prompt, jawaban, urutan langkah, dan petunjuk pada misi 1–2.
4. Terbitkan hanya misi 1–2.
5. Pastikan dashboard menampilkan `2/10` misi terbit.

## 4. Pasang dan uji APK

Unduh APK dari halaman build EAS, izinkan pemasangan dari sumber tersebut, lalu pasang pada minimal dua perangkat. Pada masing-masing perangkat:

1. Masukkan kode kelas dan nama panggilan yang berbeda.
2. Selesaikan beberapa tantangan ketika online.
3. Matikan jaringan, lanjutkan tantangan, lalu tutup dan buka kembali aplikasi.
4. Aktifkan jaringan dan buka peta agar antrean tersinkron.
5. Periksa dashboard guru: XP, bintang, progres, dan penguasaan harus sesuai.

## 5. Kriteria lulus pilot teknis

- `https://game.ferilee.gurumuda.eu.org/healthz` merespons sukses.
- APK hanya menampilkan dua misi terbit dan selalu landscape.
- Misi kedua terkunci sampai misi pertama selesai.
- Progres offline bertahan setelah aplikasi dimulai ulang.
- Sinkronisasi ulang event yang sama tidak menggandakan hadiah.
- Petunjuk Gemini tersedia ketika online; penilaian benar/salah tetap dilakukan oleh aturan aplikasi.
- Kedua siswa terlihat di dashboard guru.

Sesudah pengujian, hentikan container sesaat dan backup volume `kota_aljabar_data` sebelum melakukan perubahan konten besar.
