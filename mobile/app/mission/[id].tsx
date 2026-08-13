import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { requestHint, syncPending } from "../../lib/api";
import { enqueueAttempt, readBootstrap } from "../../lib/storage";
import type { Challenge, Mission } from "../../lib/types";

function isCorrect(challenge: Challenge, submitted: string | string[]): boolean {
  const answer = challenge.evaluation;
  if (answer.kind === "sequence") return Array.isArray(submitted) && submitted.join("|") === answer.value.join("|");
  if (Array.isArray(submitted)) return false;
  if (answer.kind === "choice") return submitted === answer.value;
  const number = Number(submitted.replace(",", "."));
  return Number.isFinite(number) && Math.abs(number - answer.value) <= (answer.tolerance ?? .001);
}

export default function MissionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [mission, setMission] = useState<Mission | null>(null);
  const [index, setIndex] = useState(0);
  const [submitted, setSubmitted] = useState<string | string[]>("");
  const [attemptNumber, setAttemptNumber] = useState(1);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hint, setHint] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  useEffect(() => { void readBootstrap().then((data) => setMission(data?.missions.find((item) => item.id === id) ?? null)); }, [id]);
  const challenge = mission?.challenges[index];

  async function submit() {
    if (!challenge || (Array.isArray(submitted) ? submitted.length === 0 : !submitted.trim())) return;
    const correct = isCorrect(challenge, submitted);
    setFeedback(correct ? "correct" : "wrong");
    await Haptics.notificationAsync(correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
    await enqueueAttempt({
      type: "attempt_submitted", occurredAt: Date.now(),
      payload: { missionId: mission!.id, challengeId: challenge.id, submittedAnswer: submitted, attemptNumber, hintsUsed },
    });
    try { await syncPending(); } catch { /* durable queue remains for next connection */ }
    if (!correct) setAttemptNumber((value) => value + 1);
  }

  function next() {
    if (!mission) return;
    if (index >= mission.challenges.length - 1) { router.replace("/"); return; }
    setIndex((value) => value + 1); setSubmitted(""); setAttemptNumber(1); setHintsUsed(0); setHint(""); setFeedback(null);
  }

  async function askHint() {
    if (!challenge || hintsUsed >= 3) return;
    const level = hintsUsed + 1;
    setHintsUsed(level);
    setHint(challenge.offlineHints[level - 1] ?? "Coba uraikan informasi yang diketahui terlebih dahulu.");
    try { const result = await requestHint({ challengeId: challenge.id, level, submittedAnswer: submitted || undefined }); setHint(result.hint); } catch { /* curated offline hint already shown */ }
  }

  if (!mission || !challenge) return <View style={styles.center}><ActivityIndicator color="#45e6ff" /></View>;
  return <SafeAreaView style={styles.page}>
    <View style={styles.header}><Pressable onPress={() => router.back()} style={styles.iconButton}><Ionicons name="arrow-back" color="white" size={20} /></Pressable>
      <View style={styles.headerCopy}><Text style={styles.kicker}>DISTRIK {String(mission.position).padStart(2, "0")}</Text><Text style={styles.title}>{mission.title}</Text></View>
      <View style={styles.progress}><Text style={styles.progressText}>{index + 1} / {mission.challenges.length}</Text><View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${((index + 1) / mission.challenges.length) * 100}%` }]} /></View></View>
    </View>
    <View style={styles.content}>
      <View style={styles.storyPanel}><Text style={styles.badge}>TINGKAT {challenge.difficulty}</Text><Text style={styles.prompt}>{challenge.prompt}</Text><Text style={styles.competency}>{challenge.competency.replaceAll("-", " ").toUpperCase()}</Text>
        {hint ? <View style={styles.hintBox}><Ionicons name="bulb" color="#fcd34d" size={18} /><Text style={styles.hintBoxText}>{hint}</Text></View> : null}
        <Pressable onPress={askHint} disabled={hintsUsed >= 3} style={styles.hintButton}><Ionicons name="sparkles-outline" color="#fcd34d" size={16} /><Text style={styles.hintButtonText}>PETUNJUK TUTOR {hintsUsed}/3</Text></Pressable>
      </View>
      <View style={styles.answerPanel}>
        <Text style={styles.answerLabel}>{challenge.type === "step_order" ? "SUSUN URUTAN" : challenge.type === "multiple_choice" ? "PILIH JAWABAN" : "MASUKKAN NILAI"}</Text>
        <AnswerControl challenge={challenge} value={submitted} onChange={(value) => { setSubmitted(value); setFeedback(null); }} />
        {feedback === "wrong" && <View style={styles.wrong}><Ionicons name="close-circle" color="#fb7185" size={18} /><Text style={styles.wrongText}>Belum tepat. Periksa langkahmu dan coba lagi.</Text></View>}
        {feedback === "correct" && <View style={styles.correct}><Ionicons name="checkmark-circle" color="#34d399" size={18} /><Text style={styles.correctText}>Sistem pulih! Progres tersimpan.</Text></View>}
        <Pressable onPress={feedback === "correct" ? next : submit} style={[styles.submit, feedback === "correct" && styles.next]}><Text style={styles.submitText}>{feedback === "correct" ? (index === mission.challenges.length - 1 ? "SELESAIKAN MISI" : "TANTANGAN BERIKUTNYA") : "KIRIM JAWABAN"}</Text><Ionicons name="arrow-forward" color="#06111f" size={18} /></Pressable>
      </View>
    </View>
  </SafeAreaView>;
}

function AnswerControl({ challenge, value, onChange }: { challenge: Challenge; value: string | string[]; onChange: (value: string | string[]) => void }) {
  if (challenge.type === "multiple_choice") return <View style={styles.options}>{challenge.options?.map((option) => <Pressable key={option.id} onPress={() => onChange(option.id)} style={[styles.option, value === option.id && styles.selected]}><Text style={styles.optionText}>{option.label}</Text></Pressable>)}</View>;
  if (challenge.type === "algebra_input") return <TextInput value={typeof value === "string" ? value : ""} onChangeText={onChange} keyboardType="decimal-pad" placeholder="x = ?" placeholderTextColor="#516579" style={styles.algebraInput} />;
  const selected = Array.isArray(value) ? value : [];
  const remaining = challenge.steps?.filter((step) => !selected.includes(step.id)) ?? [];
  return <ScrollView style={styles.sequence}><Text style={styles.sequenceHelp}>Ketuk langkah sesuai urutan. Ketuk urutan terpilih untuk mengulang.</Text>
    {selected.length > 0 && <Pressable style={styles.selectedSequence} onPress={() => onChange([])}><Text style={styles.sequenceText}>{selected.map((id, i) => `${i + 1}. ${challenge.steps?.find((step) => step.id === id)?.label}`).join("\n")}</Text></Pressable>}
    {remaining.map((step) => <Pressable key={step.id} style={styles.step} onPress={() => onChange([...selected, step.id])}><Ionicons name="reorder-three" color="#45e6ff" size={20} /><Text style={styles.sequenceText}>{step.label}</Text></Pressable>)}
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#050b16" }, center: { flex: 1, backgroundColor: "#050b16", alignItems: "center", justifyContent: "center" }, header: { height: 82, paddingHorizontal: 24, flexDirection: "row", alignItems: "center", gap: 14, borderBottomWidth: 1, borderBottomColor: "#20354b" }, iconButton: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "#102238" }, headerCopy: { flex: 1 }, kicker: { color: "#45e6ff", fontSize: 9, letterSpacing: 1.6, fontWeight: "800" }, title: { color: "white", fontWeight: "900", fontSize: 20 }, progress: { width: 180, alignItems: "flex-end" }, progressText: { color: "#8da4bb", fontSize: 10 }, progressTrack: { width: 180, height: 5, marginTop: 7, backgroundColor: "#263a4e", borderRadius: 9, overflow: "hidden" }, progressFill: { height: "100%", backgroundColor: "#45e6ff" },
  content: { flex: 1, flexDirection: "row", padding: 22, gap: 20 }, storyPanel: { flex: .9, padding: 24, borderRadius: 18, backgroundColor: "#0a1929", borderWidth: 1, borderColor: "#213b55" }, badge: { color: "#45e6ff", fontWeight: "900", fontSize: 10, letterSpacing: 1.5 }, prompt: { color: "white", fontWeight: "800", fontSize: 24, lineHeight: 32, marginVertical: 14 }, competency: { color: "#71869e", fontSize: 10, letterSpacing: 1 }, hintBox: { flexDirection: "row", gap: 10, backgroundColor: "#30280c", borderColor: "#fcd34d55", borderWidth: 1, borderRadius: 12, padding: 14, marginTop: "auto" }, hintBoxText: { flex: 1, color: "#fff4bd" }, hintButton: { marginTop: 10, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", padding: 11, borderRadius: 10, borderColor: "#fcd34d44", borderWidth: 1 }, hintButtonText: { color: "#fcd34d", fontWeight: "800" },
  answerPanel: { flex: 1.1, padding: 24, borderRadius: 18, backgroundColor: "#0d1e31", borderWidth: 1, borderColor: "#2d4d68" }, answerLabel: { color: "#7e94ab", fontSize: 10, letterSpacing: 1.7, fontWeight: "900", marginBottom: 14 }, options: { flexDirection: "row", flexWrap: "wrap", gap: 12 }, option: { width: "47%", minHeight: 68, borderRadius: 12, borderWidth: 1, borderColor: "#2b4861", backgroundColor: "#071424", alignItems: "center", justifyContent: "center" }, selected: { borderColor: "#45e6ff", backgroundColor: "#123b4b" }, optionText: { color: "white", fontSize: 20, fontWeight: "800" }, algebraInput: { height: 110, borderWidth: 1, borderColor: "#2d526d", borderRadius: 14, color: "white", fontSize: 34, fontWeight: "900", textAlign: "center", backgroundColor: "#061321" }, sequence: { maxHeight: 220 }, sequenceHelp: { color: "#70859b", fontSize: 11, marginBottom: 8 }, step: { flexDirection: "row", gap: 10, padding: 11, marginBottom: 7, borderWidth: 1, borderColor: "#2b4861", borderRadius: 9, backgroundColor: "#071424" }, selectedSequence: { padding: 12, borderColor: "#45e6ff", borderWidth: 1, borderRadius: 10, marginBottom: 9, backgroundColor: "#113342" }, sequenceText: { color: "white", lineHeight: 19 },
  wrong: { flexDirection: "row", gap: 8, marginTop: "auto", alignItems: "center" }, wrongText: { color: "#fb7185" }, correct: { flexDirection: "row", gap: 8, marginTop: "auto", alignItems: "center" }, correctText: { color: "#34d399" }, submit: { minHeight: 48, backgroundColor: "#45e6ff", borderRadius: 11, marginTop: 12, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center" }, next: { backgroundColor: "#34d399" }, submitText: { color: "#06111f", fontWeight: "900", letterSpacing: 1 },
});
