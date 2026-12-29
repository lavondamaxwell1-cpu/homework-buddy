"use client";

import { useEffect, useRef, useState } from "react";
import { readPdfText } from "@/lib/readPdf";

type Doc = { name: string; size: number; text: string };
type Child = { id: string; name: string; grade: string };

export default function UploadButton({ child }: { child: Child | null }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [summary, setSummary] = useState("");
  const [cards, setCards] = useState<{ front: string; back: string }[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [quiz, setQuiz] = useState<{ question: string; answer: string }[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [guess, setGuess] = useState("");
  const [result, setResult] = useState("");
  const [score, setScore] = useState(0);
  const [question, setQuestion] = useState("");
  const [chatLog, setChatLog] = useState<{ q: string; a: string }[]>([]);
  const [starClaimed, setStarClaimed] = useState(false);


  useEffect(() => {
    if (!child) { setDocs([]); return; }
    fetch(`/api/documents?childId=${child.id}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((saved) => {
        setDocs(Array.isArray(saved) ? saved.map((d: { title: string; content: string }) => ({
          name: d.title,
          size: d.content.length,
          text: d.content,
        })) : []);
      })
      .catch(() => setDocs([]));
  }, [child]);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const newDocs = await Promise.all(
      files.map(async (file) => ({
        name: file.name,
        size: file.size,
        text:
          file.type === "application/pdf" ||
          file.name.toLowerCase().endsWith(".pdf")
            ? await readPdfText(file)
            : file.type.startsWith("text") || file.name.endsWith(".md")
              ? await file.text()
              : "",
      })),
    );
    setDocs((prev) => [...newDocs.filter(d=>!prev.some(x=>x.name===d.name&&x.text===d.text)), ...prev]);
    for (const d of newDocs) {
      if (d.text) {
        await fetch("/api/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: d.name,
            content: d.text,
            childId: child?.id || null,
          }),
        });
      }
    }
    e.target.value = "";
  }

  async function deleteDoc(name: string) {
    await fetch(`/api/documents?title=${encodeURIComponent(name)}`, { method: "DELETE" });
    setDocs((prev) => prev.filter((d) => d.name !== name));
  }

  function summarize(text: string) {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
    setSummary(
      sentences.slice(0, 5).join(" ").trim() || "No text to summarize yet.",
    );
  }

  function makeFlashcards(text: string) {
    const sentences = (text.match(/[^.!?]+[.!?]+/g) || []).map((s) => s.trim());
    const vocabCards: { front: string; back: string }[] = [];
    for (const s of sentences) {
      const match = s.match(/^([A-Z][a-zA-Z ]{2,30}?)\s+(?:means|is|are)\s+(.+)$/);
      if (match) vocabCards.push({ front: match[1].trim(), back: s });
    }
    const sentenceCards = sentences
      .filter((s) => !vocabCards.some((c) => c.back === s))
      .map((s) => {
        const words = s.replace(/[.!?]/g, "").split(/\s+/).filter((w) => w.length > 5);
        if (!words.length) return null;
        const answer = words[Math.floor(words.length / 2)];
        return { front: s.replace(answer, "_____"), back: s };
      })
      .filter(Boolean) as { front: string; back: string }[];
    setCards([...vocabCards, ...sentenceCards]);
    setCardIndex(0);
    setFlipped(false);
  }

  function makeQuiz(text: string) {
    const sentences = (text.match(/[^.!?]+[.!?]+/g) || []).map((s) => s.trim());
    const questions = sentences
      .map((s) => {
        const words = s
          .replace(/[.!?]/g, "")
          .split(/\s+/)
          .filter((w) => w.length > 5);
        if (!words.length) return null;
        const answer = words[Math.floor(words.length / 2)];
        return { question: s.replace(answer, "_____"), answer };
      })
      .filter(Boolean) as { question: string; answer: string }[];
    setQuiz(questions);
    setQuizIndex(0);
    setGuess("");
    setResult("");
    setScore(0);
    setStarClaimed(false);
  }

  function checkGuess() {
    const correct =
      guess.trim().toLowerCase() === quiz[quizIndex].answer.toLowerCase();
    setResult(
      correct ? "Correct!" : `Not quite — answer: ${quiz[quizIndex].answer}`,
    );
    if (correct) setScore(score + 1);
  }
  function askQuestion(text: string) {
    const q = question.trim();
    if (!q) return;
    const keywords = q
      .toLowerCase()
      .replace(/[?.,!]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 3);
    const sentences = (text.match(/[^.!?]+[.!?]+/g) || []).map((s) => s.trim());
    const hits = sentences.filter((s) =>
      keywords.some((k) => s.toLowerCase().includes(k)),
    );
    const answer = hits.length
      ? hits.slice(0, 3).join(" ")
      : "I could not find that in your document. Try different words.";
    setChatLog((prev) => [...prev, { q, a: answer }]);
    setQuestion("");
  }
  return (
    <div className="p-4">
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.txt,.md"
        multiple
        className="hidden"
        onChange={onPick}
      />
      <button
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer rounded bg-blue-500 px-4 py-2 text-white shadow-md transition-colors duration-300 hover:bg-blue-700"
      >
        📄 Upload My Notes
      </button>
      {docs.length > 0 && (
        <ul className="mt-4 space-y-2">
          {docs.map((d, i) => (
            <li key={i} className="rounded bg-gray-700 p-3 text-white">
              {d.name} — {(d.size / 1024).toFixed(1)} KB
              {d.text && (
                <p className="mt-2 line-clamp-3 text-sm text-gray-300">
                  {d.text}
                </p>
              )}
              <button
                onClick={() => deleteDoc(d.name)}
                className="mt-2 ml-2 rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-500"
              >
                🗑️ Delete
              </button>
              {d.text && (
                <button
                  onClick={() => summarize(d.text)}
                  className="mt-2 rounded bg-violet-600 px-3 py-1 text-sm text-white hover:bg-violet-500"
                >
                  📌 Key Points
                </button>
              )}
              {d.text && (
                <button
                  onClick={() => makeFlashcards(d.text)}
                  className="mt-2 rounded bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-500"
                >
                  🃏 Flashcards
                </button>
              )}
              {d.text && (
                <button
                  onClick={() => makeQuiz(d.text)}
                  className="mt-2 rounded bg-yellow-600 px-3 py-1 text-sm text-white hover:bg-yellow-500"
                >
                  ✏️ Practice Quiz
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {summary && (
        <div className="mt-4 rounded bg-slate-800 p-4 text-white">
          <h3 className="font-semibold text-violet-200">Key Points</h3>
          <p className="mt-2 text-sm text-slate-200">{summary}</p>
        </div>
      )}
      {cards.length > 0 && (
        <div className="mt-4 rounded bg-slate-800 p-4 text-white">
          <h3 className="font-semibold text-green-200">Flashcards</h3>
          <div className="mt-2">
            <p className="text-lg font-bold">{cards[cardIndex].front}</p>
            {flipped && (
              <p className="mt-2 text-sm text-slate-200">
                {cards[cardIndex].back}
              </p>
            )}
          </div>
          <div className="mt-4 flex space-x-2">
            <button
              onClick={() => setFlipped(!flipped)}
              className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-500"
            >
              {flipped ? "Hide" : "Reveal"} Answer
            </button>
            <button
              onClick={() => setCardIndex((prev) => (prev + 1) % cards.length)}
              className="rounded bg-gray-600 px-3 py-1 text-sm text-white hover:bg-gray-500"
            >
              Next Card
            </button>
          </div>
        </div>
      )}
      {quiz.length > 0 && (
        <div className="mt-4 rounded bg-slate-800 p-4 text-white">
          <h3 className="font-semibold text-yellow-200">
            ✏️ Practice Quiz ({quizIndex + 1} of {quiz.length}) — Score: {score}
          </h3>
          <div className="mt-2">
            <p className="text-lg font-bold">{quiz[quizIndex].question}</p>
            <input
              type="text"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              className="mt-2 w-full rounded bg-slate-600 p-2 text-white placeholder:text-slate-400"
              placeholder="Enter your answer..."
            />
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                onClick={checkGuess}
                className="rounded bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-500"
              >
                Submit
              </button>
              <button
                onClick={() => {
                  setQuizIndex((prev) => Math.min(quiz.length - 1, prev + 1));
                  setGuess("");
                  setResult("");
                }}
                className="rounded bg-gray-600 px-3 py-1 text-sm text-white hover:bg-gray-500"
              >
                Next Question
              </button>
            </div>
            {result && <p className="mt-2 text-sm text-slate-200">{result}</p>}
            {quizIndex === quiz.length - 1 && result && (
              <div className="mt-2">
                <p className="font-bold text-yellow-200">
                  🎉 Quiz finished! Score: {score} of {quiz.length}
                </p>
                {child && !starClaimed && (
                  <button
                    onClick={async () => {
                      const r = await fetch(`/api/children?id=${child.id}`, { method: "PATCH" });
                      if (r.ok) setStarClaimed(true);
                    }}
                    className="mt-2 rounded bg-yellow-500 px-4 py-2 font-bold text-slate-900 hover:bg-yellow-400"
                  >
                    ⭐ Claim your star, {child.name}!
                  </button>
                )}
                {starClaimed && <p className="mt-2 font-bold text-yellow-200">⭐ Star saved! Refresh to see your stars.</p>}
              </div>
            )}
          </div>
        </div>
      )}

      {docs[0]?.text && (
        <div className="mt-4 rounded bg-slate-800 p-4 text-white">
          <h3 className="font-semibold text-sky-200">💬 Ask Your Notes</h3>
          <div className="mt-3 space-y-3">
            {chatLog.map((m, i) => (
              <div key={i}>
                <p className="text-sm font-semibold">You: {m.q}</p>
                <p className="text-sm text-slate-200">Buddy: {m.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && askQuestion(docs[0].text)}
              placeholder="Ask about your document"
              className="flex-1 rounded bg-gray-700 px-3 py-2 text-white"
            />
            <button
              onClick={() => askQuestion(docs[0].text)}
              className="rounded bg-sky-600 px-3 py-2 text-sm"
            >
              Ask
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
