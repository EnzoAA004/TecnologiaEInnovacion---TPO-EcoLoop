import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/app/components/app-header";
import { getContainerHistory } from "@/lib/repositories/ecoloop";
import { statusLabels, movementLabels, formatDate } from "@/app/components/network-ui";

export default async function ContainerDetail({ params, searchParams }: {
  params: Promise<{ qrCode: string }>;
  searchParams: Promise<{ location?: string }>;
}) {
  const [{ qrCode }, { location }] = await Promise.all([params, searchParams]);
  const container = await getContainerHistory(qrCode);
  if (!container) notFound();
  const backUrl = location ? `/dashboard?location=${encodeURIComponent(location)}` : "/admin";

  return (
    <main className="min-h-screen">
      <AppHeader />
      <div className="mx-auto max-w-xl px-5 py-9 sm:px-8">
        <Link href={backUrl} className="text-sm font-medium text-moss">← Volver</Link>
        <h1 className="mt-7 text-3xl font-semibold">{container.qrCode}</h1>
        <p className="mt-3 text-ink/65">{statusLabels[container.status]}{container.currentLocation ? ` · ${container.currentLocation.name}` : ""}</p>
        <p className="mt-2 text-sm font-medium text-moss">{container.reuseCount} reutilizaciones</p>
        <Link href={`/dashboard/qr/${container.qrCode}${location ? `?location=${encodeURIComponent(location)}` : ""}`} className="mt-6 inline-block rounded-xl border border-ink/15 bg-white px-5 py-3 font-medium text-moss">Mostrar QR</Link>
        <h2 className="mt-9 text-lg font-semibold">Últimos movimientos</h2>
        <ol className="mt-4 grid gap-3">{container.movements.slice(0, 3).map((movement) => (
          <li key={movement.id} className="rounded-xl border border-ink/10 bg-white p-4">
            <p className="font-medium">{movementLabels[movement.type]}</p>
            <p className="mt-1 text-sm text-ink/65">{movement.fromLocation?.name ?? movement.toLocation?.name ?? "Red EcoLoop"}</p>
            <time dateTime={movement.createdAt.toISOString()} className="mt-2 block text-xs text-ink/50">{formatDate(movement.createdAt)}</time>
          </li>
        ))}</ol>
        {container.movements.length > 3 ? (
          <details className="mt-5">
            <summary className="cursor-pointer py-2 text-sm font-medium text-moss">Ver movimientos anteriores</summary>
            <ol className="mt-3 divide-y divide-ink/10">{container.movements.slice(3).map((movement) => (
              <li key={movement.id} className="py-4 text-sm"><p className="font-medium">{movementLabels[movement.type]}</p><p className="mt-1 text-ink/65">{movement.fromLocation?.name ?? movement.toLocation?.name ?? "Red EcoLoop"}</p><time dateTime={movement.createdAt.toISOString()} className="mt-1 block text-xs text-ink/50">{formatDate(movement.createdAt)}</time></li>
            ))}</ol>
          </details>
        ) : null}
      </div>
    </main>
  );
}
