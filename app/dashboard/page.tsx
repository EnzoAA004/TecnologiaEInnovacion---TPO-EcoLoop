import Link from "next/link";
import {
  ArrowLeftRight,
  BarChart3,
  CheckCircle2,
  Clock3,
  Coffee,
  CircleAlert,
  History,
  Home,
  PackageCheck,
  QrCode,
  RotateCcw,
  Store,
} from "lucide-react";
import type { ContainerStatus, MovementType } from "@prisma/client";
import { getDashboardData } from "@/lib/repositories/ecoloop";

type DashboardProps = {
  searchParams: Promise<{
    location?: string;
  }>;
};

export default async function Dashboard({ searchParams }: DashboardProps) {
  const params = await searchParams;
  const locationId = params.location ?? "palermo";
  const data = await getDashboardData(locationId);
  const { location, locations, global } = data;

  return (
    <main className="min-h-screen bg-[#f7faf6]">
      <header className="border-b border-ink/10 bg-white/88 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-4 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-mint text-leaf">
              <Coffee className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-moss">Dashboard comercio</p>
              <h1 className="text-2xl font-semibold text-ink">{location.name}</h1>
            </div>
          </div>
          <nav className="flex flex-wrap gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-ink/10 bg-white px-3 py-2 text-sm font-semibold text-ink hover:border-leaf/40"
            >
              <Home className="h-4 w-4" />
              Landing
            </Link>
            {locations.map((demoLocation) => (
              <Link
                key={demoLocation.id}
                href={`/dashboard?location=${demoLocation.slug}`}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  demoLocation.slug === location.slug
                    ? "bg-ink text-white"
                    : "border border-ink/10 bg-white text-ink hover:border-leaf/40"
                }`}
              >
                {demoLocation.neighborhood}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-6 sm:px-8 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-5">
          <section className="rounded-xl border border-leaf/20 bg-mint p-5 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-leaf text-white">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-moss">
                    Modo demo activo
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold text-ink">
                    Estas operando: {location.name}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-ink/65">
                    Cambia de comercio desde los botones superiores para simular Palermo,
                    Belgrano o Recoleta.
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Link
                  href={`/dashboard/entregar?location=${location.slug}`}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-leaf px-5 py-3 font-semibold text-white shadow-soft transition hover:bg-moss"
                >
                  <QrCode className="h-5 w-5" />
                  Entregar envase
                </Link>
                <Link
                  href={`/dashboard/recibir?location=${location.slug}`}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-ink/10 bg-white px-5 py-3 font-semibold text-ink transition hover:border-leaf/40"
                >
                  <RotateCcw className="h-5 w-5 text-leaf" />
                  Recibir devolucion
                </Link>
              </div>
            </div>
          </section>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={<PackageCheck className="h-5 w-5" />}
              label="Disponibles"
              value={data.metrics.available}
              tone="green"
            />
            <StatCard
              icon={<ArrowLeftRight className="h-5 w-5" />}
              label="En circulacion"
              value={data.metrics.inCirculation}
              tone="blue"
            />
            <StatCard
              icon={<CircleAlert className="h-5 w-5" />}
              label="No disponibles"
              value={data.metrics.unavailable}
              tone="clay"
            />
            <StatCard
              icon={<BarChart3 className="h-5 w-5" />}
              label="Reutilizaciones"
              value={data.metrics.totalReuse}
              tone="dark"
            />
          </div>

          <section className="rounded-xl border border-ink/10 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-moss">
                  Operacion diaria
                </p>
                <h2 className="mt-1 text-2xl font-semibold text-ink">Accesos rapidos</h2>
              </div>
              <p className="text-sm text-ink/60">
                Usa la camara o el ingreso manual como respaldo.
              </p>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Link
                href={`/dashboard/entregar?location=${location.slug}`}
                className="flex items-center justify-between rounded-lg bg-leaf px-5 py-4 text-left font-semibold text-white shadow-soft transition hover:bg-moss"
              >
                <span>
                  <span className="block">Entregar envase</span>
                  <span className="mt-1 block text-sm font-normal text-white/75">
                    Marca el envase como en circulacion.
                  </span>
                </span>
                <QrCode className="h-6 w-6" />
              </Link>
              <Link
                href={`/dashboard/recibir?location=${location.slug}`}
                className="flex items-center justify-between rounded-lg border border-ink/10 bg-mint px-5 py-4 text-left font-semibold text-ink transition hover:border-leaf/40"
              >
                <span>
                  <span className="block">Recibir devolucion</span>
                  <span className="mt-1 block text-sm font-normal text-ink/65">
                    Vuelve a dejar el envase disponible.
                  </span>
                </span>
                <RotateCcw className="h-6 w-6 text-leaf" />
              </Link>
            </div>
          </section>

          <section className="rounded-xl border border-ink/10 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-moss">Stock</p>
                <h2 className="mt-1 text-2xl font-semibold text-ink">Envases del local</h2>
              </div>
              <span className="rounded-full bg-mint px-3 py-1 text-sm font-semibold text-moss">
                {data.metrics.totalContainers} envases
              </span>
            </div>
            <div className="mt-5 overflow-hidden rounded-lg border border-ink/10">
              <div className="hidden grid-cols-[1fr_1fr_1fr_1fr_auto] bg-ink px-4 py-3 text-sm font-semibold text-white md:grid">
                <span>Codigo</span>
                <span>Estado</span>
                <span>Reusos</span>
                <span>Ubicacion actual</span>
                <span>QR</span>
              </div>
              <div className="divide-y divide-ink/10">
                {data.containers.map((container) => (
                  <div
                    key={container.id}
                    className="grid gap-3 px-4 py-4 md:grid-cols-[1fr_1fr_1fr_1fr_auto] md:items-center"
                  >
                    <div className="font-semibold text-ink">{container.qrCode}</div>
                    <StatusBadge status={container.status} />
                    <div className="text-sm text-ink/70">
                      {container.reuseCount} reutilizaciones
                    </div>
                    <div className="text-sm text-ink/60">
                      {container.currentLocationName}
                      <span className="block text-xs text-ink/45">
                        {container.currentLocationNeighborhood}
                      </span>
                    </div>
                    <Link
                      href={`/dashboard/qr/${container.qrCode}`}
                      className="inline-flex w-fit items-center gap-2 rounded-lg border border-ink/10 bg-white px-3 py-2 text-sm font-semibold text-moss transition hover:border-leaf/40 hover:bg-mint"
                    >
                      <QrCode className="h-4 w-4" />
                      Ver QR
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <aside className="grid gap-5 self-start">
          <section className="rounded-xl border border-ink/10 bg-ink p-5 text-white shadow-sm">
            <p className="text-sm text-white/60">Red EcoLoop</p>
            <h2 className="mt-1 text-2xl font-semibold">Metricas globales</h2>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <MiniMetric label="Envases" value={global.totalContainers} />
              <MiniMetric label="Locales" value={global.activeLocations} />
              <MiniMetric label="Reusos" value={global.totalReuse} />
              <MiniMetric label="Retorno" value={`${global.returnRate}%`} />
            </div>
            <div className="mt-3 rounded-lg bg-white/10 p-3">
              <p className="text-xl font-semibold">{data.metrics.returnRate}%</p>
              <p className="mt-1 text-xs text-white/60">Retorno local</p>
            </div>
          </section>

          <section className="rounded-xl border border-ink/10 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-leaf" />
              <h2 className="text-lg font-semibold text-ink">Actividad reciente</h2>
            </div>
            <div className="mt-4 grid gap-3">
              {data.recentMovements.map((movement) => (
                <div key={movement.id} className="rounded-lg bg-[#f7faf6] p-3">
                  <p className="font-semibold text-ink">{movement.containerQrCode}</p>
                  <p className="mt-1 text-sm font-medium text-ink/70">
                    {movementSentence(movement)}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-ink/60">
                    <Clock3 className="h-3.5 w-3.5" />
                    {formatRelativeTime(movement.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-leaf/20 bg-mint p-5">
            <CheckCircle2 className="h-6 w-6 text-leaf" />
            <h2 className="mt-3 font-semibold text-ink">Base persistida activa</h2>
            <p className="mt-2 text-sm leading-6 text-ink/70">
              Las entregas y devoluciones actualizan envases, movimientos y metricas en SQLite.
            </p>
          </section>
        </aside>
      </section>
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone: "green" | "blue" | "clay" | "dark";
}) {
  const tones = {
    green: "bg-mint text-leaf",
    blue: "bg-skysoft text-ink",
    clay: "bg-[#fff1eb] text-clay",
    dark: "bg-ink text-white",
  };

  return (
    <article className="rounded-xl border border-ink/10 bg-white p-5 shadow-sm">
      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${tones[tone]}`}>
        {icon}
      </div>
      <p className="mt-5 text-3xl font-semibold text-ink">{value}</p>
      <p className="mt-1 text-sm font-medium text-ink/60">{label}</p>
    </article>
  );
}

function StatusBadge({ status }: { status: ContainerStatus }) {
  const available = status === "AVAILABLE";
  const unavailable = status === "UNAVAILABLE";

  return (
    <span
      className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${
        available ? "bg-mint text-moss" : unavailable ? "bg-[#fff1eb] text-clay" : "bg-skysoft text-ink"
      }`}
    >
      {available ? (
        <PackageCheck className="h-4 w-4" />
      ) : unavailable ? (
        <CircleAlert className="h-4 w-4" />
      ) : (
        <ArrowLeftRight className="h-4 w-4" />
      )}
      {statusLabel(status)}
    </span>
  );
}

function MiniMetric({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg bg-white/10 p-3">
      <p className="text-xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-white/60">{label}</p>
    </div>
  );
}

function formatRelativeTime(value: string | Date) {
  const elapsedMs = Date.now() - new Date(value).getTime();
  const elapsedSeconds = Math.max(0, Math.floor(elapsedMs / 1000));

  if (elapsedSeconds < 60) {
    return "Hace unos segundos";
  }

  const elapsedMinutes = Math.floor(elapsedSeconds / 60);

  if (elapsedMinutes < 60) {
    return `Hace ${elapsedMinutes} min`;
  }

  const elapsedHours = Math.floor(elapsedMinutes / 60);

  if (elapsedHours < 24) {
    return `Hace ${elapsedHours} h`;
  }

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function statusLabel(status: ContainerStatus) {
  const labels: Record<ContainerStatus, string> = {
    AVAILABLE: "Disponible",
    IN_CIRCULATION: "En circulacion",
    UNAVAILABLE: "No disponible",
  };

  return labels[status];
}

function movementSentence(movement: {
  type: MovementType;
  fromLocationName: string | null;
  toLocationName: string | null;
}) {
  if (movement.type === "HANDED_OUT") {
    return `Entregado desde ${movement.fromLocationName ?? "un comercio EcoLoop"}`;
  }

  if (movement.type === "RETURNED") {
    return `Devuelto en ${movement.toLocationName ?? "un comercio EcoLoop"}`;
  }

  if (movement.type === "MARKED_UNAVAILABLE") {
    return `Marcado no disponible desde ${movement.fromLocationName ?? "un comercio EcoLoop"}`;
  }

  return `Registrado en ${movement.toLocationName ?? "EcoLoop"}`;
}
