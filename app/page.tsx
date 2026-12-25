import Link from "next/link";
import { SignInButton, SignUpButton, UserButton, Show } from "@clerk/nextjs";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-gradient-to-br from-sky-400 via-violet-400 to-pink-400 text-slate-900">
      <header className="relative mx-auto flex max-w-5xl items-center justify-end gap-3 px-6 pt-6">
        <Show when="signed-out">
          <SignInButton mode="modal">
            <button className="rounded-full bg-white px-5 py-2 font-bold text-violet-700 shadow-lg hover:scale-105">
              Sign In
            </button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button className="rounded-full bg-slate-900 px-5 py-2 font-bold text-white shadow-lg hover:scale-105">
              Parent / Teacher Sign Up
            </button>
          </SignUpButton>
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </header>
      <section className="relative mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-6 py-16 text-center">
        <div className="pointer-events-none absolute -left-10 top-10 h-40 w-40 rounded-full bg-yellow-300/70 blur-2xl" />
        <div className="pointer-events-none absolute -right-10 top-32 h-48 w-48 rounded-full bg-emerald-300/70 blur-2xl" />
        <div className="pointer-events-none absolute bottom-10 left-1/3 h-44 w-44 rounded-full bg-orange-300/70 blur-2xl" />
        <div className="relative text-7xl">🦉📚</div>
        <p className="relative mb-4 mt-4 rounded-full bg-white px-5 py-2 text-base font-bold text-violet-700 shadow-lg">
          ⭐ For K5 to 8th grade ⭐
        </p>
        <h1 className="relative bg-gradient-to-r from-yellow-200 via-white to-sky-100 bg-clip-text text-5xl font-black tracking-tight text-transparent drop-shadow sm:text-7xl">
          Homework Buddy
        </h1>
        <p className="relative mt-6 max-w-2xl rounded-3xl bg-white/85 px-6 py-4 text-xl font-semibold text-slate-800 shadow-lg">
          Turn your class notes into flashcards and practice quizzes. Learn it
          yourself — and feel proud when you get it right!
        </p>
        <div className="relative mt-10">
          <Link
            href="/dashboard"
            className="rounded-full bg-orange-500 px-10 py-4 text-xl font-black text-white shadow-xl ring-4 ring-white/60 transition hover:scale-105 hover:bg-orange-400"
          >
            🚀 Start Studying
          </Link>
        </div>
        <div className="relative mt-14 grid w-full gap-5 text-left sm:grid-cols-2 lg:grid-cols-4">
          {[
            [
              "📌 Key Points",
              "See the big ideas from your notes.",
              "bg-yellow-200",
            ],
            [
              "🃏 Flashcards",
              "Flip the cards and remember key words.",
              "bg-emerald-200",
            ],
            [
              "✏️ Practice Quiz",
              "Try questions before the real test.",
              "bg-sky-200",
            ],
            [
              "💬 Ask Your Notes",
              "Ask a question, find it in your notes.",
              "bg-pink-200",
            ],
          ].map(([title, text, color]) => (
            <div
              key={title}
              className={`rounded-3xl ${color} p-6 shadow-xl ring-2 ring-white/70 transition hover:-translate-y-1 hover:rotate-1`}
            >
              <h2 className="text-lg font-black text-slate-800">{title}</h2>
              <p className="mt-2 text-base font-medium text-slate-700">
                {text}
              </p>
            </div>
          ))}
        </div>
        <p className="relative mt-10 rounded-full bg-slate-900/80 px-5 py-2 text-sm font-semibold text-white">
          Homework Buddy helps you study — it does not do your homework for you.
        </p>
      </section>
    </main>
  );
}
