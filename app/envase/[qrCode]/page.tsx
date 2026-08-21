import Link from "next/link";
import {
  ArrowDown,
  ArrowLeftRight,
  Building2,
  CircleAlert,
  Coffee,
  MapPin,
  PackageCheck,
  Recycle,
} from "lucide-react";
import type { ContainerStatus } from "@prisma/client";
import { getPublicContainerData } from "@/lib/repositories/ecoloop";

type PublicContainerPageProps = {
  params: Promise<{
    qrCode: string;
  }>;
};

export default async function PublicContainerPage({ params }: PublicContainerPageProps) {
  const { qrCode } = await params;
  const { container, returnLocations } = await getPublicContainerData(qrCode);

  if (!container) {
    return <MissingContainer qrCode={qrCode} />;
  }

  const state = getPublicState(container.status);

  return (
    <main className="min-h-screen bg-[#f7faf6]">
      <section className="mx-auto flex min-h-screen max-w-3xl flex-col px-5 py-6 sm:px-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-semibold text-moss">
            <Recycle className="h-5 w-5 text-leaf" />
            EcoLoop
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-ink shadow-sm">
            {container.qrCode}
          </span>
        </header>

        <section className="mt-7 rounded-xl border border-ink/10 bg-white p-5 shadow-sm">
          <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${state.iconTone}`}>
            {state.icon}
          </div>
          <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-moss">
            {state.badge}
          </p>
          <h1 className="mt-2 text-3xl font-semibold leading-tight text-ink">
            {state.title}
          </h1>
          <p className="mt-3 text-base leading-7 text-ink/70">
            {getStateMessage(container.status, container.currentLocation?.name)}
          </p>

          {container.status === "IN_CIRCULATION" ? (
            <a
              href="#puntos-devolucion"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-leaf px-5 py-3 font-semibold text-white shadow-soft transition hover:bg-moss sm:w-auto"
            >
              Ver donde devolverlo
              <ArrowDown className="h-4 w-4" />
            </a>
          ) : null}
        </section>

        <section className="mt-4 grid gap-3 sm:grid-cols-3">
          <Info label="Codigo" value={container.qrCode} />
          <Info label="Reutilizaciones" value={`${container.reuseCount} registradas`} />
          <Info label="Tipo" value={container.type} />
        </section>

        {container.status === "AVAILABLE" && container.currentLocation ? (
          <section className="mt-4 rounded-xl border border-leaf/20 bg-mint p-5">
            <div className="flex items-start gap-3">
              <Coffee className="mt-1 h-5 w-5 shrink-0 text-leaf" />
              <div>
                <h2 className="font-semibold text-ink">Disponible para una nueva entrega</h2>
                <p className="mt-1 leading-7 text-ink/70">
                  Actualmente se encuentra en {container.currentLocation.name}.
                </p>
                <p className="mt-2 text-sm text-ink/60">
                  {container.currentLocation.neighborhood} · {container.currentLocation.address}
                </p>
              </div>
            </div>
          </section>
        ) : null}

        {container.status === "IN_CIRCULATION" ? (
          <section className="mt-4 rounded-xl border border-ink/10 bg-white p-5">
            <h2 className="font-semibold text-ink">Como devolverlo</h2>
            <ol className="mt-3 grid gap-3 text-sm leading-6 text-ink/70">
              <li>1. Acercate a cualquiera de los puntos EcoLoop adheridos.</li>
              <li>2. Devolvelo en el mostrador.</li>
              <li>3. El comercio lo escanea y lo deja listo para volver a circular.</li>
            </ol>
          </section>
        ) : null}

        {container.status !== "UNAVAILABLE" ? (
          <section id="puntos-devolucion" className="mt-6 pb-8">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-leaf" />
              <h2 className="text-xl font-semibold text-ink">Puntos de devolucion</h2>
            </div>
            <div className="mt-4 grid gap-3">
              {returnLocations.map((location) => (
                <article key={location.id} className="rounded-lg border border-ink/10 bg-white p-4">
                  <div className="flex items-start gap-3">
                    <Building2 className="mt-1 h-5 w-5 shrink-0 text-leaf" />
                    <div>
                      <h3 className="font-semibold text-ink">{location.name}</h3>
                      <p className="mt-1 text-sm font-medium text-moss">{location.neighborhood}</p>
                      <p className="mt-1 text-sm leading-6 text-ink/60">{location.address}</p>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          location.address,
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex text-sm font-semibold text-moss hover:text-leaf"
                      >
                        Abrir direccion en mapas
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mb-8 rounded-xl border border-ink/10 bg-white p-5">
          <h2 className="font-semibold text-ink">Que es EcoLoop</h2>
          <p className="mt-2 text-sm leading-6 text-ink/70">
            EcoLoop ayuda a extender la vida util de envases reutilizables y a reducir la
            dependencia de descartables, sin pedirte instalar una app ni crear una cuenta.
          </p>
        </section>
      </section>
    </main>
  );
}

function MissingContainer({ qrCode }: { qrCode: string }) {
  return (
    <main className="min-h-screen bg-[#f7faf6]">
      <section className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-8 text-center sm:px-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-[#fff1eb] text-clay">
          <CircleAlert className="h-7 w-7" />
        </div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-wide text-moss">EcoLoop</p>
        <h1 className="mt-2 text-3xl font-semibold text-ink">
          No encontramos este envase EcoLoop.
        </h1>
        <p className="mt-3 leading-7 text-ink/70">
          Revisá el codigo {qrCode.toUpperCase()} o pedile ayuda al comercio adherido.
        </p>
        <Link
          href="/"
          className="mx-auto mt-6 inline-flex items-center justify-center rounded-lg bg-leaf px-5 py-3 font-semibold text-white shadow-soft transition hover:bg-moss"
        >
          Volver a EcoLoop
        </Link>
      </section>
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ink/10 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/45">{label}</p>
      <p className="mt-1 font-semibold text-ink">{value}</p>
    </div>
  );
}

function getPublicState(status: ContainerStatus) {
  if (status === "AVAILABLE") {
    return {
      badge: "Disponible",
      title: "Envase disponible",
      iconTone: "bg-mint text-leaf",
      icon: <PackageCheck className="h-6 w-6" />,
    };
  }

  if (status === "IN_CIRCULATION") {
    return {
      badge: "En circulacion",
      title: "Este envase esta en circulacion",
      iconTone: "bg-skysoft text-ink",
      icon: <ArrowLeftRight className="h-6 w-6" />,
    };
  }

  return {
    badge: "No disponible",
    title: "Este envase no esta disponible actualmente.",
    iconTone: "bg-[#fff1eb] text-clay",
    icon: <CircleAlert className="h-6 w-6" />,
  };
}

function getStateMessage(status: ContainerStatus, locationName?: string) {
  if (status === "AVAILABLE") {
    return locationName
      ? `Este envase se encuentra disponible en ${locationName}.`
      : "Este envase esta disponible para volver a circular.";
  }

  if (status === "IN_CIRCULATION") {
    return "Cuando termines de usarlo, devolvelo en cualquiera de los puntos EcoLoop.";
  }

  return "Si tenes este envase, acercate a un comercio EcoLoop para recibir orientacion.";
}
