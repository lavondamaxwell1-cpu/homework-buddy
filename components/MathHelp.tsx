"use client";
import { useState } from "react";

type Op = "+" | "-" | "×" | "÷";

export default function MathHelp() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [op, setOp] = useState<Op>("+");
  const [guess, setGuess] = useState("");
  const [hint, setHint] = useState("");
  const [result, setResult] = useState("");
  const [tried, setTried] = useState(false);

  function answer() {
    const x = Number(a),
      y = Number(b);
    if (op === "+") return x + y;
    if (op === "-") return x - y;
    if (op === "×") return x * y;
    return y === 0 ? NaN : x / y;
  }

  function showHint() {
    const x = Number(a),
      y = Number(b);
    if (op === "+")
      setHint(
        `Start at ${x}, count up ${y} more. Try ${x} + ${Math.floor(y / 2)} first, then add the rest.`,
      );
    else if (op === "-")
      setHint(
        `Start at ${x}, count back ${y}. What number plus ${y} makes ${x}?`,
      );
    else if (op === "×")
      setHint(
        `Think ${x} groups of ${y}. Add ${y} to itself ${x} times, or break it: ${x} × ${Math.floor(y / 2)} then double-ish.`,
      );
    else
      setHint(`How many groups of ${y} fit into ${x}? Try counting by ${y}s.`);
  }

  function check() {
    const ans = answer();
    setTried(true);
    if (Number(guess) === ans)
      setResult(`🎉 Correct! ${a} ${op} ${b} = ${ans}. Great work!`);
    else
      setResult(
        `Not quite. Hint: ${hint || "try the hint button"} — try again before I show it.`,
      );
  }

  function reveal() {
    if (!tried) {
      setResult("Try your answer first, then I will show you.");
      return;
    }
    setResult(`${a} ${op} ${b} = ${answer()}. Now try a new one yourself!`);
  }


  function clearAll() {
    setA(""); setB(""); setGuess(""); setHint(""); setResult(""); setTried(false);
  }

  return (
    <section className="mt-6 rounded-3xl bg-yellow-100 p-6 shadow-xl ring-2 ring-white">
      <h2 className="text-2xl font-black text-slate-800">➕ Math Help</h2>
      <p className="mt-1 font-medium text-slate-700">
        Type your problem. Buddy gives hints — you do the thinking!
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <input
          value={a}
          onChange={(e) => setA(e.target.value)}
          type="text"
          placeholder="12"
          className="w-20 rounded-xl bg-white p-3 text-center text-2xl font-black text-slate-900 ring-2 ring-slate-300"
        />
        <select
          value={op}
          onChange={(e) => setOp(e.target.value as Op)}
          className="rounded-xl bg-white p-3 text-2xl font-black text-slate-900 ring-2 ring-slate-300"
        >
          <option>+</option>
          <option>-</option>
          <option>×</option>
          <option>÷</option>
        </select>
        <input
          value={b}
          onChange={(e) => setB(e.target.value)}
          type="text"
          placeholder="7"
          className="w-20 rounded-xl bg-white p-3 text-center text-2xl font-black text-slate-900 ring-2 ring-slate-300"
        />
        <span className="text-xl font-black">=</span>
        <input
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          type="text"
          placeholder="?"
          className="w-24 rounded-xl bg-white p-3 text-center text-2xl font-black text-slate-900 ring-2 ring-slate-300"
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={showHint}
          className="rounded-full bg-sky-500 px-5 py-2 font-bold text-white"
        >
          💡 Hint
        </button>
        <button
          onClick={check}
          className="rounded-full bg-green-600 px-5 py-2 font-bold text-white"
        >
          Check My Answer
        </button>
        <button
          onClick={reveal}
          className="rounded-full bg-slate-700 px-5 py-2 font-bold text-white"
        >
          Show Answer
        </button>
        <button onClick={clearAll} className="rounded-full bg-red-600 px-5 py-2 font-bold text-white">
          🗑️ Clear
        </button>
      </div>
      {hint && (
        <p className="mt-3 rounded-xl bg-white p-4 text-lg font-bold text-slate-900">{hint}</p>
      )}
      {result && (
        <p className="mt-3 rounded-xl bg-white p-4 text-lg font-black text-slate-900">{result}</p>
      )}
    </section>
  );
}
