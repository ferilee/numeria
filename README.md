# Numeria

Game petualangan matematika SMA bertema dunia digital. Siswa memainkan misi Aljabar kelas X sebagai materi awal melalui APK Android; guru mengelola kelas, konten, dan progres melalui dashboard Agent Native. Numeria dirancang untuk berkembang ke Geometri, Statistika, Kalkulus, dan topik lainnya.

## Struktur

- `mobile/` — aplikasi Expo/React Native landscape dengan penyimpanan offline.
- `app/` dan `actions/` — dashboard guru berbasis Agent Native.
- `server/` — database, autentikasi perangkat, sinkronisasi, dan tutor Gemini.
- `shared/` — aturan belajar dan konten yang dipakai lintas adapter.

## Menjalankan lokal

```bash
cp .env.example .env
openssl rand -hex 32
pnpm install
pnpm dev
```

Isi `BETTER_AUTH_SECRET` dan `DEVICE_TOKEN_PEPPER` dengan nilai acak yang berbeda. Untuk tutor online, isi `GOOGLE_GENERATIVE_AI_API_KEY`. Dashboard berjalan di `http://localhost:3000`.

Untuk aplikasi Android:

```bash
pnpm mobile
```

Set `EXPO_PUBLIC_API_URL` ke alamat backend yang dapat dijangkau perangkat atau emulator.

Contoh emulator Android:

```bash
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000 pnpm mobile:android
```

APK pilot dibuat melalui EAS Cloud dengan profil `preview`. Inisialisasi proyek Expo sekali, lalu jalankan build:

```bash
pnpm mobile:eas:init
pnpm mobile:build:preview
```

Profil tersebut menghasilkan APK internal yang terhubung ke `https://game.ferilee.gurumuda.eu.org`. Jangan menjalankan workflow APK sebelum `expo.extra.eas.projectId` hasil inisialisasi EAS tersimpan di `mobile/app.json`.

## Alur pilot

1. Guru membuat akun dashboard dan sebuah kelas.
2. Guru meninjau lalu menerbitkan misi awal.
3. Siswa memasukkan kode kelas dan nama tampilan di APK.
4. Siswa dapat bermain offline; event dikirim ketika jaringan tersedia.
5. Dashboard menampilkan progres dan penguasaan per kompetensi.

Konten awal adalah draft terstruktur untuk ditinjau guru matematika sebelum pilot, bukan pengganti validasi pedagogis manusia.

## Prinsip penilaian dan privasi

- Gemini hanya memberi petunjuk bertingkat dan tidak menentukan benar/salah.
- Aplikasi memberi umpan balik lokal agar permainan tetap berfungsi offline; server menilai ulang setiap event sebelum menetapkan XP, bintang, dan penguasaan.
- ID event bersifat unik sehingga pengiriman ulang tidak menggandakan hadiah.
- Siswa hanya memberikan nama tampilan. Token autentikasi melekat pada instalasi perangkat dan disimpan di SecureStore.

Panduan Arcane tersedia di [`docs/production-deployment.md`](docs/production-deployment.md). Langkah uji kelas lengkap tersedia di [`docs/pilot-runbook.md`](docs/pilot-runbook.md).
