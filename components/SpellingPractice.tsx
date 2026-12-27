"use client";
import { useState } from "react";

export default function SpellingPractice() {
  const [wordsText, setWordsText] = useState("apple, school, friend");
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState("");
  const [result, setResult] = useState("");
  const [score, setScore] = useState(0);

  const words = wordsText
    .split(/[,\n]/)
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean);
  const word = words[index % Math.max(words.length, 1)] || "";

  function speak() {
    if (!word) return;
    const u = new SpeechSynthesisUtterance(word);
    u.rate = 0.85;
    speechSynthesis.speak(u);
  }
  function check() {
    if (guess.trim().toLowerCase() === word) {
      setResult("✅ Correct! Great spelling!");
      setScore((s) => s + 1);
    } else {
      setResult(
        `Try again. Hint: starts with ${word[0]?.toUpperCase()}, ${word.length} letters.`,
      );
    }
  }
  function next() {
    setIndex((i) => i + 1);
    setGuess("");
    setResult("");
  }
  function clearAll() {
    setIndex(0);
    setGuess("");
    setResult("");
    setScore(0);
  }

  return (
    <section className="mt-6 rounded-3xl bg-yellow-50 p-5 shadow">
      <h3 className="text-xl font-black text-slate-900">
        ✏️ Spelling Practice
      </h3>
      <p className="text-slate-700">
        Type spelling words separated by commas, then practice.
      </p>
      <input
        value={wordsText}
        onChange={(e) => {
          setWordsText(e.target.value);
          setIndex(0);
        }}
        className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900"
      />
      <p className="mt-3 font-bold text-slate-900">
        Word {words.length ? (index % words.length) + 1 : 0} of {words.length} •
        Score: {score}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          onClick={speak}
          className="rounded-xl bg-blue-600 px-4 py-2 font-bold text-white"
        >
          🔊 Hear Word
        </button>
        <input
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          placeholder="Type spelling here"
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900"
        />
        <button
          onClick={check}
          className="rounded-xl bg-green-600 px-4 py-2 font-bold text-white"
        >
          Check
        </button>
        <button
          onClick={next}
          className="rounded-xl bg-purple-600 px-4 py-2 font-bold text-white"
        >
          Next
        </button>
        <button
          onClick={clearAll}
          className="rounded-xl bg-red-500 px-4 py-2 font-bold text-white"
        >
          🗑️ Clear
        </button>
      </div>
      {result && <p className="mt-3 font-bold text-slate-900">{result}</p>}
    </section>
  );
}
