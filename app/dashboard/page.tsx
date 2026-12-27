import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import UploadButton from "@/components/UploadButton";
import DashboardHeader from "@/components/DashboardHeader";
import Sidebar from "@/components/Sidebar";
import MathHelp from "@/components/MathHelp";
import SpellingPractice from "@/components/SpellingPractice";
import ChildProfiles from "@/components/ChildProfiles";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/");

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-300 via-violet-300 to-pink-300">
      <DashboardHeader />
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 p-4 sm:p-6 md:grid-cols-[220px_1fr]">
        <Sidebar />
        <section className="rounded-3xl bg-white/90 p-6 shadow-xl ring-2 ring-white">
          <h2 className="text-2xl font-black text-violet-800">
            📄 My Study Notes
          </h2>
          <p className="mt-1 font-medium text-slate-700">
            Upload your notes, then pick Key Points, Flashcards, Practice Quiz,
            or Ask Your Notes.
          </p>
          <ChildProfiles />
          <UploadButton />
          <MathHelp />
          <SpellingPractice />
        </section>
      </div>
    </main>
  );
}
