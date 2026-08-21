import Link from "next/link";
import QRCode from "qrcode";
import { ArrowLeft, ExternalLink, QrCode, Recycle } from "lucide-react";
import type { ContainerStatus } from "@prisma/client";
import { getContainerQrData } from "@/lib/repositories/ecoloop";
import { getContainerPublicUrl } from "@/lib/public-url";
import { PrintButton } from "@/app/dashboard/qr/print-button";

type ContainerQrPageProps = {
  params: Promise<{
    qrCode: string;
  }>;
};

export default async function ContainerQrPage({ params }: ContainerQrPageProps) {
  const { qrCode } = await params;
  const container = await getContainerQrData(qrCode);

  if (!container) {
    return <MissingQr qrCode={qrCode} />;
  }

  const publicUrl = getContainerPublicUrl(container.qrCode);
  const qrSvg = await QRCode.toString(publicUrl, {
    type: "svg",
    margin: 2,
    width: 360,
    errorCorrectionLevel: "M",
  });

  return (
    <main className="min-h-screen bg-[#f7faf6] print:bg-white">
      <section className="mx-auto max-w-4xl px-5 py-8 sm:px-8">
        <div className="screen-only flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard?location=palermo"
            className="inline-flex items-center gap-2 text-sm font-semibold text-moss hover:text-leaf"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al dashboard
          </Link>
          <PrintButton />
        </div>

        <div className="print-label mt-6 grid gap-6 rounded-xl border border-ink/10 bg-white p-5 shadow-sm print:mt-0 print:border-0 print:p-0 print:shadow-none lg:grid-cols-[1fr_1.05fr]">
          <section className="flex flex-col justify-between rounded-lg bg-ink p-5 text-white print:bg-white print:p-0 print:text-ink">
            <div>
              <div className="flex items-center gap-2 font-semibold">
                <Recycle className="h-5 w-5 text-mint print:text-ink" />
                EcoLoop
              </div>
              <p className="mt-8 text-sm text-white/60 print:hidden">Etiqueta QR del envase</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-normal print:text-center print:text-5xl">
                {container.qrCode}
              </h1>
              <p className="mt-4 text-base leading-7 text-white/70 print:hidden">
                Este QR acompaña al envase durante toda su vida util y abre su pagina publica.
              </p>
              <p className="hidden text-center text-base font-semibold leading-7 print:mt-4 print:block">
                Escaneame para conocer el estado y donde devolverme.
              </p>
            </div>
            <dl className="mt-8 grid gap-3 print:hidden">
              <Info label="Tipo" value={container.type} />
              <Info label="Estado" value={statusLabel(container.status)} />
              <Info label="Reutilizaciones" value={`${container.reuseCount} registradas`} />
              <Info
                label="Ubicacion"
                value={container.currentLocationName ?? "En circulacion"}
                detail={container.currentLocationNeighborhood ?? undefined}
              />
            </dl>
          </section>

          <section className="flex flex-col items-center justify-center text-center">
            <div
              className="qr-art rounded-lg border border-ink/10 bg-white p-4 print:border-0 print:p-0"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
            <p className="mt-5 text-sm font-semibold text-ink print:text-lg">{container.qrCode}</p>
            <p className="hidden text-sm text-ink/70 print:mt-2 print:block">
              Envase reutilizable
            </p>
            <p className="mt-2 max-w-md break-all text-sm leading-6 text-ink/60 print:hidden">
              {publicUrl}
            </p>
            <a
              href={publicUrl}
              className="screen-only mt-5 inline-flex items-center gap-2 rounded-lg border border-ink/10 bg-white px-4 py-2 text-sm font-semibold text-moss transition hover:border-leaf/40 hover:bg-mint"
            >
              Abrir pagina publica
              <ExternalLink className="h-4 w-4" />
            </a>
          </section>
        </div>
      </section>
    </main>
  );
}

function MissingQr({ qrCode }: { qrCode: string }) {
  return (
    <main className="min-h-screen bg-[#f7faf6]">
      <section className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-8 text-center sm:px-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-[#fff1eb] text-clay">
          <QrCode className="h-7 w-7" />
        </div>
        <h1 className="mt-6 text-3xl font-semibold text-ink">No encontramos ese envase.</h1>
        <p className="mt-3 leading-7 text-ink/70">
          El codigo {qrCode.toUpperCase()} no existe en la demo actual.
        </p>
        <Link
          href="/dashboard?location=palermo"
          className="mx-auto mt-6 inline-flex items-center justify-center rounded-lg bg-leaf px-5 py-3 font-semibold text-white shadow-soft transition hover:bg-moss"
        >
          Volver al dashboard
        </Link>
      </section>
    </main>
  );
}

function Info({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="rounded-lg bg-white/10 p-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-white/45">{label}</dt>
      <dd className="mt-1 text-sm font-semibold">{value}</dd>
      {detail ? <dd className="mt-1 text-xs text-white/55">{detail}</dd> : null}
    </div>
  );
}

function statusLabel(status: ContainerStatus) {
  const labels: Record<ContainerStatus, string> = {
    AVAILABLE: "Disponible",
    IN_CIRCULATION: "En circulacion",
    UNAVAILABLE: "No disponible",
  };

  return labels[status];
}
