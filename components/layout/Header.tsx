import Link from "next/link";

export default function Header() {
  return (
    <header className="flex items-center border-b border-zinc-200 bg-white px-6 py-3 shadow-sm text-zinc-900">
      <div className="flex-1 text-lg font-semibold">Directional</div>
      <nav className="flex flex-1 items-center justify-center gap-3">
        <Link
          href="/post"
          className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Post
        </Link>
        <Link
          href="/dashboard"
          className="rounded-md bg-blue-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Dashboard
        </Link>
      </nav>
      <div className="flex-1" />
    </header>
  );
}
