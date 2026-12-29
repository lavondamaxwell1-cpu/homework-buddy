"use client";
import { useEffect, useState } from "react";

type Child = { id: string; name: string; grade: string; stars?: number; _count?: { documents: number } };

export default function ChildProfiles({
  onSelect,
}: {
  onSelect?: (c: Child | null) => void;
}) {
  const [children, setChildren] = useState<Child[]>([]);
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("K5");
  const [selected, setSelected] = useState<string>("");

  async function load() {
    const r = await fetch("/api/children");
    if (r.ok) setChildren(await r.json());
  }
  useEffect(() => {
    load();
  }, []);

  

  async function remove(id: string) {
    await fetch(`/api/children?id=${id}`, { method: "DELETE" });
    if (selected === id) {
      setSelected("");
      onSelect?.(null);
    }
    load();
  }

  async function edit(c: Child) {
    const name = prompt("Child name", c.name);
    if (!name) return;
    const grade = prompt("Grade: K5, 1st, 2nd, 3rd, 4th, 5th, 6th, 7th, 8th", c.grade);
    if (!grade) return;
    const r = await fetch(`/api/children?id=${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, grade }),
    });
    if (r.ok) load();
    else alert("Could not edit child. Status " + r.status);
  }

  function pick(id: string) {
    setSelected(id);
    onSelect?.(children.find((c) => c.id === id) || null);
  }
async function add() {
  if (!name.trim()) {
    alert("Type child name first");
    return;
  }
  const r = await fetch("/api/children", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, grade }),
  });
  if (r.ok) {
    setName("");
    load();
  } else
    alert("Could not add child. Status " + r.status + " " + (await r.text()));
}
  const grades = ["K5", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

  return (
    <section className="rounded-3xl bg-white p-5 shadow">
      <h2 className="text-xl font-bold text-slate-900">Child Profiles</h2>
      <p className="text-slate-700">Add a child, then pick who is studying.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Child name"
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900"
        />
        <select
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900"
        >
          {grades.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <button
          onClick={add}
          className="rounded-xl bg-purple-600 px-4 py-2 font-bold text-white"
        >
          Add Child
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {children.map((c) => (
          <span
            key={c.id}
            className={`flex items-center gap-2 rounded-full px-3 py-2 ${selected === c.id ? "bg-purple-600 text-white" : "bg-purple-100 text-slate-900"}`}
          >
            <button onClick={() => pick(c.id)} className="font-bold">
              {c.name} • {c.grade} • ⭐ {c.stars ?? 0}
            </button>
            <button onClick={() => edit(c)} aria-label={`Edit ${c.name}`}>
              ✏️
            </button>
            <button
              onClick={() => remove(c.id)}
              aria-label={`Delete ${c.name}`}
            >
              🗑️
            </button>
          </span>
        ))}
        {children.length === 0 && (
          <p className="text-slate-600">No children yet.</p>
        )}
      </div>
      {children.length > 0 && (
        <div className="mt-5 rounded-2xl bg-purple-50 p-4">
          <h3 className="font-bold text-purple-900">👨‍👩‍👧 Parent View</h3>
          <ul className="mt-2 space-y-1 text-slate-800">
            {children.map((c) => (
              <li key={c.id}>
                <strong>{c.name}</strong> ({c.grade}) — ⭐ {c.stars ?? 0} stars • {c._count?.documents ?? 0} saved notes
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
