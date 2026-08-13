import type { ChallengeDefinition } from "./learning-engine";

export interface GameChallenge extends ChallengeDefinition {
  missionId: string;
  position: number;
  prompt: string;
  options?: Array<{ id: string; label: string }>;
  steps?: Array<{ id: string; label: string }>;
  offlineHints: [string, string, string];
}

export interface GameMission {
  id: string;
  worldId: "kota-aljabar";
  position: number;
  title: string;
  story: string;
  competency: string;
  status: "draft";
  challenges: GameChallenge[];
}

interface MissionSeed {
  slug: string;
  title: string;
  story: string;
  competency: string;
  difficulty: number;
  a: number;
  b: number;
  x: number;
}

const missionSeeds: MissionSeed[] = [
  { slug: "gerbang-persamaan", title: "Gerbang Persamaan", story: "Pulihkan gerbang timur dengan menyeimbangkan persamaan energi.", competency: "persamaan-linear", difficulty: 1, a: 2, b: 3, x: 4 },
  { slug: "lorong-pertidaksamaan", title: "Lorong Pertidaksamaan", story: "Tentukan batas aman arus di lorong bawah tanah.", competency: "pertidaksamaan-linear", difficulty: 1, a: 3, b: 2, x: 5 },
  { slug: "menara-fungsi", title: "Menara Fungsi", story: "Aktifkan relai menara dengan memetakan masukan dan keluaran.", competency: "konsep-fungsi", difficulty: 2, a: 4, b: 1, x: 3 },
  { slug: "jembatan-grafik", title: "Jembatan Grafik", story: "Temukan koordinat yang hilang untuk menyambungkan jembatan data.", competency: "grafik-fungsi", difficulty: 2, a: 2, b: -1, x: 6 },
  { slug: "dua-distrik", title: "Dua Distrik", story: "Seimbangkan pasokan dua distrik dengan model dua variabel.", competency: "spldv", difficulty: 3, a: 5, b: 2, x: 3 },
  { slug: "reaktor-eksponen", title: "Reaktor Eksponen", story: "Kendalikan pertumbuhan daya reaktor menggunakan aturan eksponen.", competency: "eksponen", difficulty: 3, a: 3, b: 4, x: 2 },
  { slug: "kubah-kuadrat", title: "Kubah Kuadrat", story: "Buka kubah pelindung dengan mengenali akar dan faktor.", competency: "persamaan-kuadrat", difficulty: 4, a: 2, b: 5, x: 4 },
  { slug: "taman-parabola", title: "Taman Parabola", story: "Atur lintasan drone melalui bentuk grafik kuadrat.", competency: "fungsi-kuadrat", difficulty: 4, a: 3, b: -2, x: 5 },
  { slug: "pabrik-ekspresi", title: "Pabrik Ekspresi", story: "Sederhanakan instruksi mesin agar pabrik kembali efisien.", competency: "operasi-aljabar", difficulty: 4, a: 4, b: 3, x: 5 },
  { slug: "inti-kota", title: "Inti Kota", story: "Gabungkan seluruh kemampuan untuk memulihkan inti Kota Aljabar.", competency: "pemodelan-aljabar", difficulty: 5, a: 6, b: 5, x: 4 },
];

function choiceOptions(correct: number): Array<{ id: string; label: string }> {
  return [correct - 2, correct, correct + 2, correct + 4].map((value, index) => ({
    id: `choice-${index + 1}`,
    label: String(value),
  }));
}

function buildChallenges(seed: MissionSeed, missionId: string): GameChallenge[] {
  const c = seed.a * seed.x + seed.b;
  const options = choiceOptions(seed.x);
  const secondA = seed.a + 1;
  const secondX = seed.x + 1;
  const secondC = secondA * secondX - seed.b;
  return [
    {
      id: `${missionId}-1`, missionId, position: 1, type: "multiple_choice", competency: seed.competency, difficulty: seed.difficulty,
      prompt: `Nilai x yang memenuhi ${seed.a}x + ${seed.b} = ${c} adalah ...`, options,
      answer: { kind: "choice", value: "choice-2" },
      offlineHints: ["Cari operasi yang membatalkan penjumlahan konstanta.", `Kurangi kedua ruas dengan ${seed.b}.`, `Setelah itu bagi kedua ruas dengan ${seed.a}.`],
    },
    {
      id: `${missionId}-2`, missionId, position: 2, type: "algebra_input", competency: seed.competency, difficulty: seed.difficulty,
      prompt: `Selesaikan ${secondA}x - ${seed.b} = ${secondC}. Masukkan nilai x.`,
      answer: { kind: "number", value: secondX, tolerance: 0.001 },
      offlineHints: ["Isolasi suku yang memuat x.", `Tambahkan ${seed.b} pada kedua ruas.`, `Bagi hasilnya dengan ${secondA}.`],
    },
    {
      id: `${missionId}-3`, missionId, position: 3, type: "step_order", competency: seed.competency, difficulty: seed.difficulty,
      prompt: `Susun langkah penyelesaian ${seed.a}x + ${seed.b} = ${c}.`,
      steps: [
        { id: "divide", label: `Bagi kedua ruas dengan ${seed.a}` },
        { id: "result", label: `Diperoleh x = ${seed.x}` },
        { id: "subtract", label: `Kurangi kedua ruas dengan ${seed.b}` },
      ],
      answer: { kind: "sequence", value: ["subtract", "divide", "result"] },
      offlineHints: ["Hilangkan konstanta terlebih dahulu.", "Koefisien x dihilangkan setelah konstanta.", "Pernyataan hasil selalu menjadi langkah terakhir."],
    },
    {
      id: `${missionId}-4`, missionId, position: 4, type: "multiple_choice", competency: seed.competency, difficulty: seed.difficulty,
      prompt: `Jika f(x) = ${seed.a}x + ${seed.b}, berapakah f(${seed.x})?`,
      options: choiceOptions(c), answer: { kind: "choice", value: "choice-2" },
      offlineHints: ["Ganti setiap x dengan nilai yang diberikan.", `Hitung ${seed.a} × ${seed.x} terlebih dahulu.`, `Tambahkan ${seed.b} pada hasil perkalian.`],
    },
    {
      id: `${missionId}-5`, missionId, position: 5, type: "algebra_input", competency: seed.competency, difficulty: seed.difficulty,
      prompt: `Mesin menerima x = ${seed.x}. Keluaran mengikuti y = ${seed.a}x + ${seed.b}. Berapa y?`,
      answer: { kind: "number", value: c, tolerance: 0.001 },
      offlineHints: ["Gunakan aturan keluaran mesin.", `Substitusikan x = ${seed.x}.`, `Hitung ${seed.a} × ${seed.x} + ${seed.b}.`],
    },
    {
      id: `${missionId}-6`, missionId, position: 6, type: "step_order", competency: seed.competency, difficulty: seed.difficulty,
      prompt: "Susun urutan pemodelan masalah aljabar yang masuk akal.",
      steps: [
        { id: "solve", label: "Selesaikan model" },
        { id: "define", label: "Tentukan arti variabel" },
        { id: "verify", label: "Periksa hasil terhadap konteks" },
        { id: "model", label: "Tuliskan hubungan dalam persamaan" },
      ],
      answer: { kind: "sequence", value: ["define", "model", "solve", "verify"] },
      offlineHints: ["Mulai dengan mengetahui apa yang belum diketahui.", "Buat model sebelum melakukan perhitungan.", "Pemeriksaan konteks dilakukan paling akhir."],
    },
    {
      id: `${missionId}-7`, missionId, position: 7, type: "multiple_choice", competency: seed.competency, difficulty: seed.difficulty,
      prompt: `Bentuk yang setara dengan ${seed.a}(x + ${seed.b}) adalah ...`,
      options: [
        { id: "choice-1", label: `${seed.a}x + ${seed.b}` },
        { id: "choice-2", label: `${seed.a}x + ${seed.a * seed.b}` },
        { id: "choice-3", label: `${seed.a + seed.b}x` },
        { id: "choice-4", label: `${seed.a}x × ${seed.b}` },
      ],
      answer: { kind: "choice", value: "choice-2" },
      offlineHints: ["Gunakan sifat distributif.", "Kalikan koefisien dengan setiap suku di dalam kurung.", `Konstanta barunya adalah ${seed.a} × ${seed.b}.`],
    },
    {
      id: `${missionId}-8`, missionId, position: 8, type: "algebra_input", competency: seed.competency, difficulty: Math.min(5, seed.difficulty + 1),
      prompt: `Sebuah node memproses ${seed.a} paket per detik dan sudah memiliki ${seed.b} paket. Berapa paket setelah ${seed.x} detik?`,
      answer: { kind: "number", value: c, tolerance: 0.001 },
      offlineHints: ["Pisahkan jumlah awal dan pertambahan.", `Pertambahan adalah laju × waktu = ${seed.a} × ${seed.x}.`, `Tambahkan jumlah awal ${seed.b}.`],
    },
  ];
}

function buildInequalityChallenges(seed: MissionSeed, missionId: string): GameChallenge[] {
  const boundary = seed.x;
  const limit = seed.a * boundary + seed.b;
  return [
    {
      id: `${missionId}-1`, missionId, position: 1, type: "multiple_choice", competency: seed.competency, difficulty: seed.difficulty,
      prompt: `Himpunan penyelesaian ${seed.a}x + ${seed.b} < ${limit} adalah ...`,
      options: [
        { id: "choice-1", label: `x > ${boundary}` },
        { id: "choice-2", label: `x < ${boundary}` },
        { id: "choice-3", label: `x ≥ ${boundary}` },
        { id: "choice-4", label: `x ≤ ${boundary}` },
      ],
      answer: { kind: "choice", value: "choice-2" },
      offlineHints: ["Pisahkan suku yang memuat x.", `Kurangi kedua ruas dengan ${seed.b}.`, `Bagi dengan ${seed.a}; karena positif, arah tanda tetap.`],
    },
    {
      id: `${missionId}-2`, missionId, position: 2, type: "algebra_input", competency: seed.competency, difficulty: seed.difficulty,
      prompt: `Masukkan bilangan bulat terbesar yang memenuhi ${seed.a + 1}x - ${seed.b} ≤ ${(seed.a + 1) * boundary - seed.b}.`,
      answer: { kind: "number", value: boundary, tolerance: 0.001 },
      offlineHints: ["Cari dahulu batas nilai x.", `Tambahkan ${seed.b} pada kedua ruas.`, `Bagi dengan ${seed.a + 1}, lalu pilih bilangan bulat terbesar yang diizinkan.`],
    },
    {
      id: `${missionId}-3`, missionId, position: 3, type: "step_order", competency: seed.competency, difficulty: seed.difficulty,
      prompt: `Susun langkah penyelesaian ${seed.a}x + ${seed.b} > ${limit}.`,
      steps: [
        { id: "divide", label: `Bagi kedua ruas dengan ${seed.a}` },
        { id: "result", label: `Diperoleh x > ${boundary}` },
        { id: "subtract", label: `Kurangi kedua ruas dengan ${seed.b}` },
      ],
      answer: { kind: "sequence", value: ["subtract", "divide", "result"] },
      offlineHints: ["Hilangkan konstanta terlebih dahulu.", "Koefisien positif tidak mengubah arah tanda.", "Tuliskan himpunan penyelesaian pada langkah terakhir."],
    },
    {
      id: `${missionId}-4`, missionId, position: 4, type: "multiple_choice", competency: seed.competency, difficulty: seed.difficulty + 1,
      prompt: "Himpunan penyelesaian -2x < 8 adalah ...",
      options: [
        { id: "choice-1", label: "x < -4" },
        { id: "choice-2", label: "x > -4" },
        { id: "choice-3", label: "x < 4" },
        { id: "choice-4", label: "x > 4" },
      ],
      answer: { kind: "choice", value: "choice-2" },
      offlineHints: ["Isolasi x dengan membagi kedua ruas.", "Pembaginya adalah bilangan negatif.", "Saat membagi dengan bilangan negatif, balik arah tanda pertidaksamaan."],
    },
    {
      id: `${missionId}-5`, missionId, position: 5, type: "algebra_input", competency: seed.competency, difficulty: seed.difficulty,
      prompt: `Sistem aman jika ${seed.a}x + ${seed.b} ≤ ${limit}. Berapa nilai maksimum x?`,
      answer: { kind: "number", value: boundary, tolerance: 0.001 },
      offlineHints: ["Kata maksimum menunjukkan batas atas.", `Kurangi batas dengan ${seed.b}.`, `Bagi hasilnya dengan ${seed.a}.`],
    },
    {
      id: `${missionId}-6`, missionId, position: 6, type: "step_order", competency: seed.competency, difficulty: seed.difficulty,
      prompt: "Susun urutan pemodelan batas kapasitas yang masuk akal.",
      steps: [
        { id: "solve", label: "Selesaikan pertidaksamaan" },
        { id: "define", label: "Tentukan arti variabel dan batas" },
        { id: "interpret", label: "Tafsirkan hasil sesuai konteks" },
        { id: "model", label: "Tuliskan model pertidaksamaan" },
      ],
      answer: { kind: "sequence", value: ["define", "model", "solve", "interpret"] },
      offlineHints: ["Tentukan besaran yang belum diketahui lebih dahulu.", "Model dibuat sebelum diselesaikan.", "Makna batas dijelaskan pada langkah terakhir."],
    },
    {
      id: `${missionId}-7`, missionId, position: 7, type: "multiple_choice", competency: seed.competency, difficulty: seed.difficulty,
      prompt: `Apakah x = ${boundary - 1} memenuhi ${seed.a}x + ${seed.b} < ${limit}?`,
      options: [
        { id: "choice-1", label: `Ya, karena ${seed.a * (boundary - 1) + seed.b} < ${limit}` },
        { id: "choice-2", label: `Tidak, karena ${seed.a * (boundary - 1) + seed.b} > ${limit}` },
        { id: "choice-3", label: "Tidak dapat ditentukan" },
        { id: "choice-4", label: `Ya, karena ${boundary - 1} > ${limit}` },
      ],
      answer: { kind: "choice", value: "choice-1" },
      offlineHints: ["Substitusikan nilai x ke ruas kiri.", `Hitung ${seed.a} × ${boundary - 1} + ${seed.b}.`, "Bandingkan hasilnya dengan batas pada ruas kanan."],
    },
    {
      id: `${missionId}-8`, missionId, position: 8, type: "algebra_input", competency: seed.competency, difficulty: seed.difficulty + 1,
      prompt: `Lorong menampung paling banyak ${limit} unit. Sudah terpakai ${seed.b} unit dan bertambah ${seed.a} unit per menit. Berapa menit maksimum lorong tetap aman?`,
      answer: { kind: "number", value: boundary, tolerance: 0.001 },
      offlineHints: ["Modelkan dengan kata 'paling banyak' menggunakan tanda ≤.", `Gunakan ${seed.a}x + ${seed.b} ≤ ${limit}.`, "Selesaikan untuk menemukan batas waktu maksimum."],
    },
  ];
}

export const starterMissions: GameMission[] = missionSeeds.map((seed, index) => {
  const id = `mission-${String(index + 1).padStart(2, "0")}-${seed.slug}`;
  return {
    id,
    worldId: "kota-aljabar",
    position: index + 1,
    title: seed.title,
    story: seed.story,
    competency: seed.competency,
    status: "draft",
    challenges: seed.competency === "pertidaksamaan-linear"
      ? buildInequalityChallenges(seed, id)
      : buildChallenges(seed, id),
  };
});

export const starterWorld = {
  id: "kota-aljabar" as const,
  title: "Kota Aljabar",
  description: "Pulihkan jaringan kota digital melalui tantangan Aljabar kelas X.",
  version: 1,
};
