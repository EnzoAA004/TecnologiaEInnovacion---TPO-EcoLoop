import Link from "next/link";
import QRCode from "qrcode";
import { Recycle } from "lucide-react";
import { getContainerQrData } from "@/lib/repositories/ecoloop";
import { PrintButton } from "@/app/dashboard/qr/print-button";
import { notFound } from "next/navigation";

export default async function ContainerQrPage({ params, searchParams }: {
  params: Promise<{ qrCode: string }>;
  searchParams: Promise<{ location?: string }>;
}) {
  const [{ qrCode }, { location }] = await Promise.all([params, searchParams]);
  const container = await getContainerQrData(qrCode);
  if (!container) notFound();
  const qrSvg = await QRCode.toString(container.qrCode, { type: "svg", margin: 2, width: 320, errorCorrectionLevel: "M" });
  return (
    <main className="min-h-screen px-5 py-8">
      <div className="screen-only mx-auto flex max-w-xl items-center justify-between gap-3">
        <Link href={location ? `/dashboard?location=${encodeURIComponent(location)}` : "/demo"} className="text-sm font-medium text-moss">← Volver</Link>
        <PrintButton />
      </div>
      <section className="print-label mx-auto mt-8 max-w-md rounded-2xl border border-ink/10 bg-white p-6 text-center print:mt-0 print:border-0">
        <p className="inline-flex items-center gap-2 text-xl font-semibold text-moss"><Recycle aria-hidden="true" className="h-5 w-5" />EcoLoop</p>
        <h1 className="mt-5 text-3xl font-semibold">{container.qrCode}</h1>
        <div className="qr-art mx-auto mt-4 max-w-80" dangerouslySetInnerHTML={{ __html: qrSvg }} />
        <p className="mt-4 leading-7 text-ink/65">El comercio escanea este QR al entregar o recibir el envase.</p>
      </section>
    </main>
  );
}
