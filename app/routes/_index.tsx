import { useActionMutation, useActionQuery } from "@agent-native/core/client";
import { useState } from "react";

type Dashboard = {
  classes: Array<{ id: string; name: string; joinCode: string; studentCount: number }>;
  students: Array<{ id: string; classroomId: string; displayName: string; averageMastery: number; xp: number; completedMissions: number }>;
  missions: Array<{ id: string; position: number; title: string; competency: string; status: string; challenges: Array<{ id: string; position: number; type: string; prompt: string; difficulty: number }> }>;
};

export default function TeacherDashboard() {
  const dashboard = useActionQuery<Dashboard>("get-teacher-dashboard", {});
  const [className, setClassName] = useState("Matematika X-A");
  const createClass = useActionMutation<unknown, { name: string }>("create-class", {
    onSuccess: () => dashboard.refetch(),
  });
  const publishMission = useActionMutation<unknown, { missionId: string; published: boolean }>("publish-mission", {
    onSuccess: () => dashboard.refetch(),
  });
  const data = dashboard.data;
  const activeClass = data?.classes[0];
  const students = data?.students.filter((student) => !activeClass || student.classroomId === activeClass.id) ?? [];

  return <main className="dashboard-shell">
    <header className="topbar">
      <div><span className="eyebrow">PUSAT KENDALI GURU</span><h1>Kota Aljabar</h1></div>
      <div className="live-pill"><span /> Sinkronisasi aktif</div>
    </header>

    {!activeClass && <section className="hero-panel">
      <div><span className="eyebrow">MULAI PILOT SATU KELAS</span><h2>Bangun kota dari bukti belajar.</h2>
        <p>Buat kelas, tinjau 10 misi, lalu bagikan kode enam karakter kepada siswa.</p></div>
      <form onSubmit={(event) => { event.preventDefault(); createClass.mutate({ name: className }); }}>
        <input value={className} onChange={(event) => setClassName(event.target.value)} aria-label="Nama kelas" />
        <button disabled={createClass.isPending}>Buat kelas</button>
      </form>
    </section>}

    {activeClass && <>
      <section className="metric-grid">
        <article><span>KODE KELAS</span><strong className="join-code">{activeClass.joinCode}</strong><small>{activeClass.name}</small></article>
        <article><span>PENJELAJAH</span><strong>{activeClass.studentCount}</strong><small>siswa terhubung</small></article>
        <article><span>RATA-RATA PENGUASAAN</span><strong>{students.length ? Math.round(students.reduce((sum, item) => sum + item.averageMastery, 0) / students.length) : 0}%</strong><small>seluruh kompetensi</small></article>
        <article><span>MISI TERBIT</span><strong>{data?.missions.filter((mission) => mission.status === "published").length ?? 0}/10</strong><small>siap dimainkan offline</small></article>
      </section>

      <section className="two-column">
        <div className="panel">
          <div className="panel-heading"><div><span className="eyebrow">KURIKULUM</span><h2>Kontrol Misi</h2></div><span>80 tantangan</span></div>
          <div className="mission-list">{data?.missions.map((mission) => <details key={mission.id} className="mission-details">
            <summary className="mission-row">
              <span className="mission-number">{String(mission.position).padStart(2, "0")}</span>
              <div><strong>{mission.title}</strong><small>{mission.competency} · {mission.challenges.length} tantangan</small></div>
              <button className={mission.status === "published" ? "published" : ""}
                onClick={(event) => { event.preventDefault(); publishMission.mutate({ missionId: mission.id, published: mission.status !== "published" }); }}>
                {mission.status === "published" ? "Terbit" : "Terbitkan"}
              </button>
            </summary>
            <div className="challenge-review">{mission.challenges.map((challenge) => <div key={challenge.id}>
              <span>{challenge.position}. {challenge.type.replace(/_/g, " ")} · level {challenge.difficulty}</span><p>{challenge.prompt}</p>
            </div>)}</div>
          </details>)}</div>
        </div>
        <div className="panel">
          <div className="panel-heading"><div><span className="eyebrow">TELEMETRI</span><h2>Perkembangan Siswa</h2></div></div>
          {students.length === 0 ? <div className="empty-state">Belum ada siswa. Bagikan kode <strong>{activeClass.joinCode}</strong>.</div> :
            <div className="student-list">{students.map((student) => <article key={student.id}>
              <div className="avatar">{student.displayName.slice(0, 2).toUpperCase()}</div>
              <div><strong>{student.displayName}</strong><small>{student.xp} XP · {student.completedMissions} misi selesai</small></div>
              <div className="mastery"><strong>{student.averageMastery}%</strong><span><i style={{ width: `${student.averageMastery}%` }} /></span></div>
            </article>)}</div>}
        </div>
      </section>
    </>}
  </main>;
}
