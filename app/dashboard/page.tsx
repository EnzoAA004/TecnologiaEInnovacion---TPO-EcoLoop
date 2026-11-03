import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronDown, History, RotateCcw } from "lucide-react";
import type { MovementType } from "@prisma/client";
import { getDashboardData } from "@/lib/repositories/ecoloop";
import { AppHeader } from "@/app/components/app-header";
import { formatDate } from "@/app/components/network-ui";
import { InventoryPanel } from "@/app/dashboard/inventory-panel";
import { RefreshOnFocus } from "@/app/dashboard/refresh-on-focus";

const eventLabels: Record<MovementType, string> = {
  REGISTERED: "Registrado",
  HANDED_OUT: "Entregado",
  RETURNED: "Recibido",
  MARKED_UNAVAILABLE: "Fuera de uso",
};

export default async function Dashboard({ searchParams }: {
  searchParams: Promise<{ location?: string }>;
}) {
  const { location: slug = "palermo" } = await searchParams;
  const { location, locations, metrics, inventory, recentMovements } = await getDashboardData(slug);

  return (
    <main className="min-h-screen">
      <AppHeader wide />
      <RefreshOnFocus />
      <div className="mx-auto grid max-w-7xl items-start gap-6 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(320px,1fr)] lg:gap-8">
        <div className="min-w-0">
          <section aria-labelledby="commerce-title" className="rounded-3xl border border-ink/10 bg-white p-6 shadow-soft sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-moss">Tu comercio</p>
                <h1 id="commerce-title" className="mt-2 text-2xl font-semibold sm:text-3xl">{location.name}</h1>
              </div>
              <details className="relative text-sm">
                <summary className="cursor-pointer rounded-lg border border-ink/15 px-3 py-2 text-xs font-medium text-moss">Cambiar comercio</summary>
                <nav aria-label="Elegir comercio" className="absolute right-0 z-10 mt-2 grid min-w-56 gap-1 rounded-xl border border-ink/10 bg-white p-2 shadow-soft">
                  {locations.map((item) => (
                    <Link key={item.id} href={`/dashboard?location=${item.slug}`} aria-current={item.id === location.id ? "page" : undefined} className={`rounded-lg px-4 py-3 ${item.id === location.id ? "bg-mint font-semibold text-moss" : "hover:bg-mint/50"}`}>
                      {item.name}
                    </Link>
                  ))}
                </nav>
              </details>
            </div>

            <h2 className="mt-9 text-xl font-semibold sm:text-2xl">¿Qué necesitás hacer?</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Link href={`/dashboard/entregar?location=${location.slug}`} className="group rounded-2xl bg-leaf p-6 text-white transition hover:bg-moss">
                <ArrowUpRight aria-hidden="true" className="h-8 w-8" />
                <h3 className="mt-7 text-xl font-semibold sm:text-2xl">Entregar envase</h3>
                <p className="mt-2 text-sm leading-6 text-white/85">El cliente se lleva un envase.</p>
                <ArrowRight aria-hidden="true" className="mt-6 h-5 w-5 transition group-hover:translate-x-1" />
              </Link>
              <Link href={`/dashboard/recibir?location=${location.slug}`} className="group rounded-2xl border border-leaf/25 bg-mint/50 p-6 transition hover:bg-mint">
                <RotateCcw aria-hidden="true" className="h-8 w-8 text-leaf" />
                <h3 className="mt-7 text-xl font-semibold sm:text-2xl">Recibir devolución</h3>
                <p className="mt-2 text-sm leading-6 text-ink/65">El cliente devuelve un envase.</p>
                <ArrowRight aria-hidden="true" className="mt-6 h-5 w-5 text-moss transition group-hover:translate-x-1" />
              </Link>
            </div>
            <dl className="mt-7 flex flex-wrap gap-x-9 gap-y-4 border-t border-ink/10 pt-6">
              <div className="flex items-baseline gap-2"><dt className="order-2 text-sm text-ink/65">disponibles</dt><dd className="text-3xl font-semibold">{metrics.available}</dd></div>
              <div className="flex items-baseline gap-2"><dt className="order-2 text-sm text-ink/65">prestados</dt><dd className="text-3xl font-semibold">{metrics.inCirculation}</dd></div>
            </dl>
          </section>

          <details className="group mt-5 rounded-xl border border-ink/10 bg-white/40">
            <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4 text-ink/65 [&::-webkit-details-marker]:hidden">
              <History aria-hidden="true" className="h-4 w-4 shrink-0" />
              <h2 className="flex-1 text-sm font-medium">Últimos movimientos</h2>
              <span className="text-xs text-ink/45">{recentMovements.length} recientes</span>
              <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 transition group-open:rotate-180" />
            </summary>
            <div className="border-t border-ink/10 px-5">
              <ol className="divide-y divide-ink/10">
                {recentMovements.map((movement) => (
                  <li key={movement.id} className="flex items-start gap-3 py-4">
                    <span className="mt-0.5 text-ink/45">
                      {movement.type === "RETURNED" ? <RotateCcw aria-hidden="true" className="h-4 w-4" /> : <ArrowUpRight aria-hidden="true" className="h-4 w-4" />}
                    </span>
                    <div>
                      <p className="text-sm text-ink/75">{eventLabels[movement.type]} <Link href={`/dashboard/envases/${movement.containerQrCode}?location=${location.slug}`} className="font-medium text-moss underline decoration-moss/30 underline-offset-4">{movement.containerQrCode}</Link>{movement.type === "HANDED_OUT" ? " al cliente" : movement.type === "RETURNED" ? " en este local" : ""}</p>
                      <time dateTime={movement.createdAt.toISOString()} className="mt-1 block text-xs text-ink/50">{formatDate(movement.createdAt)}</time>
                    </div>
                  </li>
                ))}
              </ol>
              {recentMovements.length === 0 ? <p className="py-5 text-sm text-ink/60">Todavía no hay movimientos en este comercio.</p> : null}
            </div>
          </details>
        </div>

        <InventoryPanel location={location.slug} rows={inventory.map((container) => ({
          id: container.id,
          qrCode: container.qrCode,
          status: container.status,
          lastMovementAt: container.lastMovementAt.toISOString(),
          lastMovementDate: formatDate(container.lastMovementAt),
          lastMovementLabel: container.lastMovementType ? eventLabels[container.lastMovementType] : "Registrado",
        }))} />
      </div>
    </main>
  );
}
