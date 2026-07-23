"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { CatalogSubject } from "@/lib/queries";
import { teacherSlug } from "@/lib/teachers";

function pct(done: number, total: number) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

type Status = "todas" | "nao-iniciadas" | "em-andamento" | "concluidas";

export default function Catalog({
  subjects,
  loggedIn,
}: {
  subjects: CatalogSubject[];
  loggedIn: boolean;
}) {
  const [q, setQ] = useState("");
  const [semester, setSemester] = useState<string>("");
  const [area, setArea] = useState<string>("");
  const [teacher, setTeacher] = useState<string>("");
  const [status, setStatus] = useState<Status>("todas");

  const semesters = useMemo(
    () => [...new Set(subjects.map((s) => s.semester))].sort((a, b) => a - b),
    [subjects],
  );
  const areas = useMemo(
    () => [...new Set(subjects.map((s) => s.area).filter(Boolean))].sort() as string[],
    [subjects],
  );
  const teachers = useMemo(
    () => [...new Set(subjects.flatMap((s) => s.teachers))].sort(),
    [subjects],
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return subjects.filter((s) => {
      if (needle && !`${s.title} ${s.description ?? ""}`.toLowerCase().includes(needle))
        return false;
      if (semester && s.semester !== Number(semester)) return false;
      if (area && s.area !== area) return false;
      if (teacher && !s.teachers.includes(teacher)) return false;
      if (loggedIn && status !== "todas") {
        const done = s.completed;
        const complete = s.total > 0 && done === s.total;
        if (status === "concluidas" && !complete) return false;
        if (status === "nao-iniciadas" && done !== 0) return false;
        if (status === "em-andamento" && !(done > 0 && !complete)) return false;
      }
      return true;
    });
  }, [subjects, q, semester, area, teacher, status, loggedIn]);

  const selectStyle = {
    width: "auto",
    flex: "0 0 auto",
    minWidth: 150,
    cursor: "pointer",
  } as const;

  return (
    <div>
      {/* Barra de filtros */}
      <div
        className="card"
        style={{
          padding: 14,
          marginBottom: 20,
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <input
          className="input"
          placeholder="🔎 Buscar matéria…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ flex: 1, minWidth: 180 }}
        />
        <select className="input" value={semester} onChange={(e) => setSemester(e.target.value)} style={selectStyle}>
          <option value="">Todos os semestres</option>
          {semesters.map((n) => (
            <option key={n} value={n}>{n}º semestre</option>
          ))}
        </select>
        <select className="input" value={area} onChange={(e) => setArea(e.target.value)} style={selectStyle}>
          <option value="">Todas as áreas</option>
          {areas.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
        <select className="input" value={teacher} onChange={(e) => setTeacher(e.target.value)} style={selectStyle}>
          <option value="">Todos os professores</option>
          {teachers.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        {loggedIn && (
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as Status)} style={selectStyle}>
            <option value="todas">Qualquer status</option>
            <option value="nao-iniciadas">Não iniciadas</option>
            <option value="em-andamento">Em andamento</option>
            <option value="concluidas">Concluídas</option>
          </select>
        )}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 14,
          flexWrap: "wrap",
        }}
      >
        <span className="muted" style={{ fontSize: "0.85rem" }}>
          {filtered.length} de {subjects.length}{" "}
          {subjects.length === 1 ? "matéria" : "matérias"}
        </span>
        {teacher && (
          <Link
            href={`/professor/${teacherSlug(teacher)}`}
            className="chip"
            style={{ fontSize: "0.78rem" }}
          >
            🎓 ver todas as aulas de {teacher} →
          </Link>
        )}
        {(q || semester || area || teacher || status !== "todas") && (
          <button
            onClick={() => {
              setQ("");
              setSemester("");
              setArea("");
              setTeacher("");
              setStatus("todas");
            }}
            className="btn btn-ghost btn-sm"
            style={{ marginLeft: "auto" }}
          >
            ✕ Limpar filtros
          </button>
        )}
      </div>

      {/* Grade */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: 16,
        }}
      >
        {filtered.map((sub) => {
          const p = pct(sub.completed, sub.total);
          const complete = sub.total > 0 && sub.completed === sub.total;
          return (
            <Link key={sub.id} href={`/materia/${sub.slug}`} className="card" style={{ padding: 18, display: "block" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 8 }}>
                <span className="chip">{sub.semester}º sem · {sub.area}</span>
                {complete && loggedIn && <span className="badge">✓</span>}
              </div>
              <h3 style={{ fontSize: "1.05rem", marginBottom: 10 }}>{sub.title}</h3>
              {loggedIn ? (
                <>
                  <div className="progress"><span style={{ width: `${p}%` }} /></div>
                  <div className="muted" style={{ marginTop: 8, fontSize: "0.82rem", display: "flex", justifyContent: "space-between" }}>
                    <span>{sub.completed}/{sub.total} aulas</span>
                    <span>{sub.hours}</span>
                  </div>
                </>
              ) : (
                <div className="muted" style={{ fontSize: "0.82rem" }}>
                  {sub.total} aulas · {sub.hours}
                </div>
              )}
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="muted" style={{ textAlign: "center", padding: 40 }}>
          Nenhuma matéria encontrada com esses filtros.
        </p>
      )}
    </div>
  );
}
