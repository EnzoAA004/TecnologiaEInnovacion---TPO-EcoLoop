import Link from "next/link";
import { AppHeader } from "@/app/components/app-header";

export default function DemoPage() {
  return (
    <main className="min-h-screen">
      <AppHeader />
      <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
        <p className="text-sm text-moss">Para la presentación</p>
        <h1 className="mt-2 text-3xl font-semibold">EcoLoop se explica en tres pasos</h1>
        <ol className="mt-8 grid gap-4">
          <li className="rounded-xl border border-ink/10 bg-white p-5"><h2 className="text-lg font-semibold">1. Entregar</h2><p className="mt-2 leading-7 text-ink/65">En Palermo, elegí “Entregar envase”, ingresá ECO-001 y confirmá. El envase queda prestado.</p></li>
          <li className="rounded-xl border border-ink/10 bg-white p-5"><h2 className="text-lg font-semibold">2. Devolver en otro local</h2><p className="mt-2 leading-7 text-ink/65">Cambiá el comercio a Belgrano. Elegí “Recibir devolución”, ingresá el mismo código y confirmá.</p></li>
          <li className="rounded-xl border border-ink/10 bg-white p-5"><h2 className="text-lg font-semibold">3. Volver a usar</h2><p className="mt-2 leading-7 text-ink/65">El envase aparece disponible en Belgrano y suma una reutilización. Ya puede empezar otra vuelta.</p></li>
        </ol>
        <Link href="/dashboard?location=palermo" className="mt-7 inline-block rounded-xl bg-leaf px-6 py-4 font-semibold text-white hover:bg-moss">Empezar en Palermo →</Link>
        <p className="mt-4 text-sm"><Link href="/dashboard?location=belgrano" target="_blank" rel="noopener noreferrer" className="font-medium text-moss underline underline-offset-4">Abrir Belgrano en otra pestaña ↗</Link></p>
        <p className="mt-5 text-sm leading-6 text-ink/65">Toda la operación la hace el comercio. El cliente solo recibe o devuelve el vaso; no usa una pantalla ni escanea el QR.</p>
        <section className="mt-10 border-t border-ink/10 pt-6">
          <h2 className="font-semibold">Una frase para explicarlo</h2>
          <p className="mt-3 text-lg leading-8 text-ink/70">“EcoLoop permite entregar un envase en una cafetería y devolverlo en otra. Con un QR, cada comercio sabe qué envases tiene y cuáles están prestados.”</p>
        </section>
        <details className="mt-7 text-sm">
          <summary className="w-fit cursor-pointer py-2 font-medium text-moss">Material de apoyo</summary>
          <nav aria-label="Material de presentación" className="mt-3 flex flex-col items-start gap-4">
            <Link href="/dashboard/qr/ECO-001?location=palermo" className="underline underline-offset-4">Mostrar o imprimir el QR de ECO-001</Link>
            <Link href="/admin" className="underline underline-offset-4">Consultar el resumen de la red</Link>
          </nav>
          <p className="mt-5 leading-6 text-ink/60">Usamos 3 comercios ficticios y 10 envases. El prototipo registra el circuito; el comercio se ocupa de higienizar cada envase antes del siguiente uso. La adopción se evaluaría en un piloto real.</p>
        </details>
      </div>
    </main>
  );
}
