import Link from "next/link";
import { assets } from "@/lib/assets";
import { marketPath } from "@/lib/site";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <h1 className="text-3xl font-bold">Markets</h1>
      <ul className="grid gap-4 sm:grid-cols-3">
        {assets.map(({ id, name }) => (
          <li key={id}>
            <Link
              href={marketPath(id)}
              className="block rounded-xl border border-slate-200 bg-white p-5 hover:border-indigo-700"
            >
              <span className="block text-lg font-semibold">{name}</span>
              <span className="text-slate-600">{id}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
