"use client";
import { useEffect, useState } from "react";

type Child = { id: string; name: string; grade: string };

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

  async function add() {
    if (!name.trim()) return;
    const r = await fetch("/api/children", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, grade }),
    });
    if (r.ok) {
      setName("");
      load();
    }
  }

  async function remove(id: string) {
    await fetch(`/api/children?id=${id}`, { method: "DELETE" });
    if (selected === id) {
      setSelected("");
      onSelect?.(null);
    }
    load();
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
              {c.name} • {c.grade}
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
    </section>
  );
}
