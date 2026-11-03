import Link from "next/link";
import { connection } from "next/server";
import { AppHeader } from "@/app/components/app-header";
import { getNetworkData } from "@/lib/repositories/ecoloop";
import { statusLabels } from "@/app/components/network-ui";

export default async function AdminPage() {
  await connection();
  const { locations, containers, global } = await getNetworkData();
  return (
    <main className="min-h-screen">
      <AppHeader />
      <div className="mx-auto max-w-3xl px-5 py-9 sm:px-8">
        <Link href="/demo" className="text-sm font-medium text-moss">← Volver a la presentación</Link>
        <h1 className="mt-6 text-3xl font-semibold">La red EcoLoop</h1>
        <p className="mt-3 leading-7 text-ink/65">{global.activeLocations} cafeterías comparten {global.totalContainers} envases en esta demo.</p>
        <dl className="mt-7 grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-ink/10 bg-white p-5"><dt className="text-sm text-ink/60">Disponibles</dt><dd className="mt-2 text-3xl font-semibold">{global.available}</dd></div>
          <div className="rounded-xl border border-ink/10 bg-white p-5"><dt className="text-sm text-ink/60">Prestados</dt><dd className="mt-2 text-3xl font-semibold">{global.inCirculation}</dd></div>
        </dl>
        {global.unavailable > 0 ? <p className="mt-3 text-sm text-ink/60">{global.unavailable} envase(s) fuera de uso.</p> : null}
        <h2 className="mt-9 text-lg font-semibold">Comercios de la demo</h2>
        <ul className="mt-3 divide-y divide-ink/10">
          {locations.map((location) => (
            <li key={location.id}><Link href={`/dashboard?location=${location.slug}`} className="flex items-center justify-between gap-3 py-5 font-medium text-moss">{location.name}<span aria-hidden="true">→</span></Link></li>
          ))}
        </ul>
        <details className="mt-7 border-t border-ink/10 pt-5">
          <summary className="w-fit cursor-pointer py-2 text-sm font-medium text-moss">Consultar un envase</summary>
          <ul className="mt-3 divide-y divide-ink/10">{containers.map((container) => (
            <li key={container.id}><Link href={`/dashboard/envases/${container.qrCode}`} className="flex flex-wrap items-center justify-between gap-2 py-4 text-sm"><span className="font-semibold text-moss">{container.qrCode}</span><span className="text-ink/60">{statusLabels[container.status]}</span></Link></li>
          ))}</ul>
        </details>
      </div>
    </main>
  );
}
