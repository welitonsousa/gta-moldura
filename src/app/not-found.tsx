import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="font-display text-7xl uppercase">Wasted</p>
      <h1 className="mt-4 text-xl font-bold">Página não encontrada</h1>
      <Link href="/" className="text-accent mt-6 font-semibold hover:underline">
        Voltar para as molduras
      </Link>
    </main>
  );
}
