import { createAuthPlugin } from "@agent-native/core/server";

export default createAuthPlugin({
  publicPaths: [
    "/healthz",
    "/api/mobile/v1/join",
    "/api/mobile/v1/bootstrap",
    "/api/mobile/v1/sync",
    "/api/mobile/v1/hints",
  ],
  marketing: {
    appName: "Kota Aljabar",
    tagline: "Game petualangan Aljabar kelas X yang memberi guru bukti belajar nyata.",
    features: [
      "Sepuluh misi dan delapan puluh tantangan terkurasi",
      "Permainan offline dengan sinkronisasi aman",
      "Dashboard penguasaan kompetensi untuk guru",
    ],
  },
});
