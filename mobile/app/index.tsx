import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { joinClass, refreshBootstrap, syncPending } from "../lib/api";
import { getInstallationId, getToken, readBootstrap, setToken } from "../lib/storage";
import type { Bootstrap } from "../lib/types";

export default function HomeScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [token, setKnownToken] = useState<string | null>(null);
  const [data, setData] = useState<Bootstrap | null>(null);
  const [joinCode, setJoinCode] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const currentToken = await getToken();
    setKnownToken(currentToken);
    if (currentToken) {
      const cached = await readBootstrap();
      if (cached) setData(cached);
      try { await syncPending(); setData(await refreshBootstrap()); } catch { /* cached offline mode */ }
    }
    setLoading(false);
  }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  async function join() {
    setError(""); setLoading(true);
    try {
      const result = await joinClass({ joinCode, displayName, installationId: await getInstallationId() });
      await setToken(result.token); setKnownToken(result.token); setData(await refreshBootstrap());
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Gagal bergabung"); }
    setLoading(false);
  }

  if (loading && !data) return <View style={styles.center}><ActivityIndicator color="#45e6ff" size="large" /><Text style={styles.muted}>Memuat jaringan kota…</Text></View>;
  if (!token) return <SafeAreaView style={styles.page}><View style={styles.joinLayout}>
    <View style={styles.brand}><Text style={styles.kicker}>PETUALANGAN MATEMATIKA · KELAS X</Text><Text style={styles.logo}>KOTA{`\n`}ALJABAR</Text><Text style={styles.subtitle}>Pulihkan kota digital. Kuasai pola. Pecahkan setiap sistem.</Text></View>
    <View style={styles.joinCard}><Ionicons name="scan-circle-outline" size={42} color="#45e6ff" /><Text style={styles.cardTitle}>Masuk ke distrik kelas</Text>
      <TextInput style={styles.input} value={joinCode} onChangeText={(value) => setJoinCode(value.toUpperCase())} maxLength={6} placeholder="KODE KELAS" placeholderTextColor="#61748b" autoCapitalize="characters" />
      <TextInput style={styles.input} value={displayName} onChangeText={setDisplayName} maxLength={40} placeholder="NAMA PANGGILAN" placeholderTextColor="#61748b" />
      {error ? <Text style={styles.error}>{error}</Text> : null}<Pressable style={styles.primaryButton} onPress={join}><Text style={styles.primaryButtonText}>MASUK KOTA</Text><Ionicons name="arrow-forward" size={18} /></Pressable>
      <Text style={styles.privacy}>Hanya nama panggilan dan progres belajar yang disimpan.</Text>
    </View>
  </View></SafeAreaView>;

  const progressByMission = new Map(data?.progress.map((item) => [item.missionId, item]) ?? []);
  const totalXp = data?.progress.reduce((sum, item) => sum + item.xp, 0) ?? 0;
  const playerLevel = Math.floor(totalXp / 200) + 1;
  return <SafeAreaView style={styles.page}><View style={styles.mapHeader}><View><Text style={styles.kicker}>PETA OPERASI</Text><Text style={styles.headerTitle}>Kota Aljabar</Text></View><View style={styles.playerBadge}><Ionicons name="person" color="#45e6ff" size={17} /><Text style={styles.playerName}>{data?.student.displayName}</Text></View></View>
    <View style={styles.rewardStrip}><Text style={styles.rewardText}>LEVEL {playerLevel}</Text><Text style={styles.rewardText}>{totalXp} XP</Text><Text style={styles.rewardText}>KOSMETIK: {totalXp >= 1200 ? "Aura Parabola" : totalXp >= 600 ? "Drone Sumbu" : totalXp >= 250 ? "Jaket Vektor" : "Visor Sian"}</Text></View>
    <ScrollView horizontal contentContainerStyle={styles.missionTrack} showsHorizontalScrollIndicator={false}>
      {data?.missions.map((mission, index) => {
        const progress = progressByMission.get(mission.id); const locked = index > 0 && !progressByMission.get(data.missions[index - 1].id)?.completedAt;
        return <Pressable key={mission.id} disabled={locked} onPress={() => router.push({ pathname: "/mission/[id]", params: { id: mission.id } })} style={[styles.missionCard, locked && styles.lockedCard]}>
          <View style={styles.missionIcon}><Ionicons name={locked ? "lock-closed" : progress?.completedAt ? "checkmark" : "flash"} size={24} color={locked ? "#607086" : "#07111f"} /></View>
          <Text style={styles.missionIndex}>DISTRIK {String(mission.position).padStart(2, "0")}</Text><Text style={styles.missionTitle}>{mission.title}</Text><Text numberOfLines={2} style={styles.missionStory}>{mission.story}</Text>
          <View style={styles.progressLine}><View style={[styles.progressFill, { width: `${Math.min(100, ((progress?.completedChallenges ?? 0) / 8) * 100)}%` }]} /></View><Text style={styles.progressText}>{progress?.completedChallenges ?? 0}/8 · {progress?.stars ?? 0} ★</Text>
        </Pressable>;
      })}
    </ScrollView>
    {!data?.missions.length && <View style={styles.center}><Ionicons name="construct-outline" size={48} color="#45e6ff" /><Text style={styles.cardTitle}>Misi sedang ditinjau guru</Text><Text style={styles.muted}>Coba sinkronkan kembali setelah guru menerbitkan misi.</Text></View>}
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#050b16" }, center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, backgroundColor: "#050b16" }, muted: { color: "#8195ad" },
  joinLayout: { flex: 1, flexDirection: "row", padding: 42, alignItems: "center", gap: 60 }, brand: { flex: 1 }, kicker: { color: "#45e6ff", fontSize: 11, letterSpacing: 2, fontWeight: "800" }, logo: { color: "white", fontWeight: "900", fontSize: 55, letterSpacing: -3, lineHeight: 50, marginVertical: 14 }, subtitle: { color: "#8fa6bf", maxWidth: 420, lineHeight: 22 },
  joinCard: { width: 360, padding: 28, borderRadius: 20, borderWidth: 1, borderColor: "#39c9ed55", backgroundColor: "#0c1b2c" }, cardTitle: { color: "white", fontSize: 20, fontWeight: "800", marginVertical: 10 }, input: { backgroundColor: "#06111f", borderWidth: 1, borderColor: "#28445e", color: "white", padding: 13, borderRadius: 10, marginTop: 10, letterSpacing: 1 }, error: { color: "#fb7185", marginTop: 10 }, primaryButton: { backgroundColor: "#45e6ff", borderRadius: 10, padding: 14, marginTop: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }, primaryButtonText: { color: "#06111f", fontWeight: "900", letterSpacing: 1 }, privacy: { color: "#64788e", fontSize: 10, marginTop: 12, textAlign: "center" },
  mapHeader: { paddingHorizontal: 30, paddingTop: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, headerTitle: { color: "white", fontSize: 28, fontWeight: "900" }, playerBadge: { flexDirection: "row", borderWidth: 1, borderColor: "#45e6ff44", borderRadius: 99, paddingVertical: 9, paddingHorizontal: 14, gap: 8 }, playerName: { color: "white", fontWeight: "700" }, rewardStrip: { marginHorizontal: 30, marginTop: 12, flexDirection: "row", gap: 18 }, rewardText: { color: "#8fa6bf", fontSize: 10, fontWeight: "800", letterSpacing: 1 }, missionTrack: { paddingHorizontal: 30, paddingVertical: 14, gap: 18, alignItems: "center" },
  missionCard: { width: 250, height: 270, padding: 20, borderRadius: 18, borderWidth: 1, borderColor: "#45e6ff44", backgroundColor: "#0c1b2c" }, lockedCard: { opacity: .45, borderColor: "#37495b" }, missionIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: "#45e6ff", alignItems: "center", justifyContent: "center", marginBottom: 18 }, missionIndex: { color: "#45e6ff", fontSize: 10, fontWeight: "900", letterSpacing: 1.6 }, missionTitle: { color: "white", fontWeight: "900", fontSize: 19, marginVertical: 7 }, missionStory: { color: "#8298af", fontSize: 12, lineHeight: 17, height: 40 }, progressLine: { height: 5, borderRadius: 4, overflow: "hidden", backgroundColor: "#24374a", marginTop: 20 }, progressFill: { height: "100%", backgroundColor: "#45e6ff" }, progressText: { color: "#8ca2b8", fontSize: 10, marginTop: 7 },
});
