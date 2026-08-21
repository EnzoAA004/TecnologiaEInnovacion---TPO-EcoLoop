import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  Building2,
  Coffee,
  MapPin,
  QrCode,
  Recycle,
  ShieldCheck,
} from "lucide-react";
import { getLandingData } from "@/lib/repositories/ecoloop";

const steps = [
  {
    title: "Entrega",
    text: "La cafeteria escanea el QR y entrega un envase reutilizable.",
  },
  {
    title: "QR",
    text: "El consumidor escanea con su celular y ve el estado sin instalar una app.",
  },
  {
    title: "Devolucion",
    text: "Otro comercio registra la devolucion y el envase suma una reutilizacion.",
  },
];

export default async function Home() {
  const { locations, global } = await getLandingData();

  return (
    <main className="min-h-screen">
      <section className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:py-14">
        <div className="flex flex-col justify-center">
          <div className="mb-7 inline-flex w-fit items-center gap-2 rounded-full border border-leaf/20 bg-white/80 px-3 py-2 text-sm font-medium text-moss shadow-sm">
            <Recycle className="h-4 w-4" />
            Demo academica para cafeterias de CABA
          </div>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-ink sm:text-5xl lg:text-6xl">
            EcoLoop es una red tecnologica de envases reutilizables.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/70">
            Para cafeterias y consumidores: entrega, QR, devolucion y reutilizacion en una
            experiencia web simple preparada para una demo academica real.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/dashboard?location=palermo"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-leaf px-5 py-3 font-semibold text-white shadow-soft transition hover:bg-moss"
            >
              Ver demo para comercios
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/envase/ECO-001"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-ink/15 bg-white px-5 py-3 font-semibold text-ink transition hover:border-leaf/40 hover:text-moss"
            >
              Consultar mi envase
              <QrCode className="h-4 w-4" />
            </Link>
            <Link
              href="#devolucion"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-ink/15 bg-white px-5 py-3 font-semibold text-ink transition hover:border-leaf/40 hover:text-moss"
            >
              Ver puntos de devolucion
              <MapPin className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-white bg-white/86 p-5 shadow-soft backdrop-blur">
          <div className="rounded-xl bg-ink p-5 text-white">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-white/60">Estado red EcoLoop</p>
                <h2 className="mt-1 text-2xl font-semibold">Demo operativa</h2>
              </div>
              <QrCode className="h-10 w-10 text-mint" />
            </div>
            <div className="mt-6 grid gap-3">
              <FlowLine icon={<Coffee className="h-4 w-4" />} text="Cafeteria entrega" />
              <FlowLine icon={<QrCode className="h-4 w-4" />} text="Consumidor consulta QR" />
              <FlowLine icon={<ArrowLeftRight className="h-4 w-4" />} text="Otro punto recibe" />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Metric label="Envases" value={global.totalContainers} />
              <Metric label="Locales" value={global.activeLocations} />
              <Metric label="Disponibles" value={global.available} />
              <Metric label="En circulacion" value={global.inCirculation} />
            </div>
          </div>
          <div className="mt-5 grid gap-3">
            {locations.map((location) => (
              <Link
                key={location.id}
                href={`/dashboard?location=${location.slug}`}
                className="flex items-center justify-between rounded-lg border border-ink/10 bg-white px-4 py-3 transition hover:border-leaf/40 hover:bg-mint/60"
              >
                <span>
                  <span className="block font-semibold text-ink">{location.name}</span>
                  <span className="text-sm text-ink/60">{location.neighborhood}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-moss" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-white/70">
        <div className="mx-auto grid max-w-6xl gap-4 px-5 py-8 sm:px-8 md:grid-cols-3">
          {steps.map((step) => (
            <article key={step.title} className="rounded-lg border border-ink/10 bg-white p-5">
              <h2 className="text-lg font-semibold text-ink">{step.title}</h2>
              <p className="mt-2 leading-7 text-ink/70">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="devolucion" className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-semibold uppercase tracking-wide text-moss">Puntos de devolucion</p>
            <h2 className="mt-2 text-3xl font-semibold text-ink">Locales adheridos demo</h2>
          </div>
          <Link
            href="/dashboard?location=palermo"
            className="inline-flex items-center gap-2 font-semibold text-moss hover:text-leaf"
          >
            Ir al dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {locations.map((location) => (
            <article key={location.id} className="rounded-lg border border-ink/10 bg-white p-5">
              <Building2 className="h-6 w-6 text-leaf" />
              <h3 className="mt-4 font-semibold text-ink">{location.name}</h3>
              <p className="mt-1 text-sm text-ink/60">{location.address}</p>
              <p className="mt-3 inline-flex rounded-full bg-skysoft px-3 py-1 text-sm font-medium text-ink">
                {location.neighborhood}
              </p>
            </article>
          ))}
        </div>
        <div className="mt-8 flex items-start gap-3 rounded-lg border border-leaf/20 bg-mint p-4 text-sm text-ink/70">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-leaf" />
          <p>
            Los comercios y direcciones son datos de demostracion para el MVP academico.
          </p>
        </div>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-white/10 p-4">
      <p className="text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-sm text-white/60">{label}</p>
    </div>
  );
}

function FlowLine({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-white/80">
      <span className="text-mint">{icon}</span>
      {text}
    </div>
  );
}
