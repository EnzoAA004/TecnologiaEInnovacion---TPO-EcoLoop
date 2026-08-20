import Link from "next/link";
import { ArrowLeft, CheckCircle2, PackageCheck, QrCode, Search } from "lucide-react";
import type { ContainerStatus } from "@prisma/client";
import { handOutContainerAction } from "@/app/dashboard/actions";
import {
  getContainerOperationPreview,
  getLocationBySlug,
} from "@/lib/repositories/ecoloop";

type HandOutPageProps = {
  searchParams: Promise<{
    location?: string;
    code?: string;
    error?: string;
    success?: string;
  }>;
};

export default async function HandOutPage({ searchParams }: HandOutPageProps) {
  const params = await searchParams;
  const locationSlug = params.location ?? "palermo";
  const code = params.code?.trim() ?? "";
  const [location, container] = await Promise.all([
    getLocationBySlug(locationSlug),
    code ? getContainerOperationPreview(code) : Promise.resolve(null),
  ]);

  return (
    <main className="min-h-screen bg-[#f7faf6]">
      <section className="mx-auto max-w-3xl px-5 py-8 sm:px-8">
        <Link
          href={`/dashboard?location=${location.slug}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-moss hover:text-leaf"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al dashboard
        </Link>

        <div className="mt-6 rounded-xl border border-ink/10 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-leaf text-white">
              <QrCode className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-moss">
                {location.name}
              </p>
              <h1 className="mt-1 text-3xl font-semibold text-ink">Entregar envase</h1>
              <p className="mt-2 text-sm leading-6 text-ink/65">
                Escanea el QR del envase o ingresa su codigo.
              </p>
            </div>
          </div>

          <form className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]">
            <input type="hidden" name="location" value={location.slug} />
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-ink">Codigo del envase</span>
              <input
                name="code"
                defaultValue={code}
                placeholder="ECO-001"
                className="h-12 rounded-lg border border-ink/15 bg-white px-4 text-base font-semibold uppercase text-ink outline-none transition focus:border-leaf focus:ring-4 focus:ring-leaf/10"
              />
            </label>
            <button className="inline-flex h-12 items-center justify-center gap-2 self-end rounded-lg bg-ink px-5 font-semibold text-white transition hover:bg-moss">
              <Search className="h-4 w-4" />
              Buscar
            </button>
          </form>

          <Feedback error={params.error} success={params.success} />

          {code && !container ? (
            <div className="mt-5 rounded-lg border border-clay/25 bg-[#fff1eb] p-4 text-sm font-medium text-clay">
              No encontramos un envase con ese codigo.
            </div>
          ) : null}

          {container ? (
            <section className="mt-6 rounded-lg border border-ink/10 bg-[#f7faf6] p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-ink/60">Envase detectado</p>
                  <h2 className="mt-1 text-2xl font-semibold text-ink">{container.qrCode}</h2>
                </div>
                <StatusBadge status={container.status} />
              </div>
              <dl className="mt-5 grid gap-3 sm:grid-cols-3">
                <Info label="Tipo" value={container.type} />
                <Info label="Reusos" value={`${container.reuseCount} ciclos`} />
                <Info
                  label="Ubicacion actual"
                  value={container.currentLocationName ?? "En circulacion"}
                  detail={container.currentLocationNeighborhood ?? undefined}
                />
              </dl>
              <form action={handOutContainerAction} className="mt-5">
                <input type="hidden" name="location" value={location.slug} />
                <input type="hidden" name="code" value={container.qrCode} />
                <button className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-leaf px-5 py-3 font-semibold text-white shadow-soft transition hover:bg-moss sm:w-auto">
                  <PackageCheck className="h-5 w-5" />
                  Confirmar entrega
                </button>
              </form>
            </section>
          ) : null}
        </div>
      </section>
    </main>
  );
}

function Feedback({ error, success }: { error?: string; success?: string }) {
  if (success) {
    return (
      <div className="mt-5 flex items-start gap-3 rounded-lg border border-leaf/20 bg-mint p-4 text-sm font-semibold text-moss">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-leaf" />
        {success}
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-5 rounded-lg border border-clay/25 bg-[#fff1eb] p-4 text-sm font-semibold text-clay">
        {error}
      </div>
    );
  }

  return null;
}

function Info({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="rounded-lg bg-white p-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-ink/45">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-ink">{value}</dd>
      {detail ? <dd className="mt-1 text-xs text-ink/55">{detail}</dd> : null}
    </div>
  );
}

function StatusBadge({ status }: { status: ContainerStatus }) {
  const labels: Record<ContainerStatus, string> = {
    AVAILABLE: "DISPONIBLE",
    IN_CIRCULATION: "EN CIRCULACION",
    UNAVAILABLE: "NO DISPONIBLE",
  };

  return (
    <span className="inline-flex w-fit rounded-full bg-white px-3 py-1 text-sm font-semibold text-ink">
      {labels[status]}
    </span>
  );
}
