import Link from "next/link";

export default function Sidebar() {
  return (
    <div className="rounded-3xl bg-yellow-200 p-5 shadow-xl ring-2 ring-white">
      <h2 className="mb-4 text-xl font-black text-slate-800">⭐ Menu</h2>
      <ul className="space-y-3 font-bold text-slate-800">
        <li>
          <Link href="/" className="hover:text-violet-700">
            🏠 Home
          </Link>
        </li>
        <li>
          <Link href="/dashboard" className="hover:text-violet-700">
            📄 My Notes
          </Link>
        </li>
      </ul>
    </div>
  );
}
