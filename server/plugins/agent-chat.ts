import {
  createAgentChatPlugin,
  loadActionsFromStaticRegistry,
} from "@agent-native/core/server";

import actionsRegistry from "../../.generated/actions-registry.js";

export default createAgentChatPlugin({
  appId: "numeria",
  actions: loadActionsFromStaticRegistry(actionsRegistry),
  initialToolNames: [
    "get-teacher-dashboard",
    "create-class",
    "publish-mission",
  ],
  leanPrompt: true,
  databaseTools: false,
  skipFilesContext: true,
  systemPrompt: `Anda adalah asisten guru untuk Numeria.

Gunakan action aplikasi sebagai sumber kebenaran untuk kelas, misi, dan progres siswa. Jangan mengubah data dengan SQL mentah. Konten pembelajaran tetap berstatus draft sampai guru meninjau dan menerbitkannya. Jangan mengklaim misi telah terbit atau kelas telah dibuat sebelum action terkait berhasil.`,
});
