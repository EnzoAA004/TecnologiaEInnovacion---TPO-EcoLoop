import Link from "next/link";
import { ArrowRight, Recycle } from "lucide-react";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col px-6 py-8 sm:px-10">
      <header className="flex items-center gap-2 text-xl font-semibold text-moss">
        <Recycle aria-hidden="true" className="h-6 w-6" /> EcoLoop
      </header>
      <section className="flex flex-1 flex-col justify-center py-16">
        <p className="text-sm font-medium text-moss">Envases reutilizables para cafeterías</p>
        <h1 className="mt-4 max-w-xl text-4xl font-semibold leading-tight sm:text-6xl">
          Entregá. Recibí. Volvé a usar.
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-8 text-ink/65">
          El comercio registra cada envase con su QR. El cliente solo lo recibe y lo devuelve en cualquier cafetería de la red.
        </p>
        <Link href="/dashboard?location=palermo" className="mt-9 inline-flex w-fit items-center gap-3 rounded-xl bg-leaf px-6 py-4 text-lg font-semibold text-white transition hover:bg-moss">
          Abrir mi comercio <ArrowRight aria-hidden="true" className="h-5 w-5" />
        </Link>
        <ol className="mt-14 grid gap-5 border-t border-ink/10 pt-7 text-sm text-ink/65 sm:grid-cols-3">
          <li><span className="mb-2 block font-semibold text-ink">1. Entregás</span>Escaneás el QR del envase.</li>
          <li><span className="mb-2 block font-semibold text-ink">2. Lo usan</span>El cliente se lleva su pedido.</li>
          <li><span className="mb-2 block font-semibold text-ink">3. Lo devuelven</span>En tu local o en otro de la red.</li>
        </ol>
      </section>
      <footer className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink/50">
        <span>Prototipo académico · Comercios ficticios</span>
        <Link href="/demo" className="py-2 underline underline-offset-4">Cómo presentar la demo</Link>
      </footer>
    </main>
  );
}
