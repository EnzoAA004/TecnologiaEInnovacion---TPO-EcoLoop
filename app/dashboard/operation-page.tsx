import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, CircleAlert } from "lucide-react";
import { AppHeader } from "@/app/components/app-header";
import { ContainerCodeCapture } from "@/app/dashboard/container-code-capture";
import { ConfirmButton } from "@/app/dashboard/confirm-button";
import { handOutContainerAction, returnContainerAction } from "@/app/dashboard/actions";
import { extractContainerCode } from "@/lib/container-code";
import { EcoLoopDomainError, getContainerOperationPreview, getLocationBySlug } from "@/lib/repositories/ecoloop";

export type OperationParams = { location?: string; code?: string; error?: string; success?: string };

export async function OperationPage({ kind, params }: { kind: "entregar" | "recibir"; params: OperationParams }) {
  const isDelivery = kind === "entregar";
  const slug = params.location ?? "palermo";
  const code = extractContainerCode(params.code ?? "") ?? params.code?.trim() ?? "";
  const [location, container] = await Promise.all([
    getLocationBySlug(slug).catch((error: unknown) => {
      if (error instanceof EcoLoopDomainError) notFound();
      throw error;
    }),
    code ? getContainerOperationPreview(code) : null,
  ]);
  const backUrl = `/dashboard?location=${location.slug}`;
  const restartUrl = `/dashboard/${kind}?location=${location.slug}`;
  const canConfirm = container && (isDelivery
    ? container.status === "AVAILABLE" && container.currentLocationName === location.name
    : container.status === "IN_CIRCULATION");
  const unavailableMessage = !container
    ? "No encontramos ese envase. Revisá el código."
    : container.status === "UNAVAILABLE"
      ? "Este envase está fuera de uso."
      : isDelivery
        ? container.status === "IN_CIRCULATION"
          ? "Este envase ya está prestado."
          : `Este envase está en ${container.currentLocationName ?? "otro comercio"}.`
        : "Este envase ya fue devuelto.";
  const message = params.error || (code && !canConfirm ? unavailableMessage : null);

  return (
    <main className="min-h-screen">
      <AppHeader />
      <div className="mx-auto max-w-xl px-5 py-8 sm:px-8">
        {!params.success ? <Link href={backUrl} className="inline-flex items-center gap-2 py-2 text-sm font-medium text-moss">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Volver al comercio
        </Link> : null}

        {params.success ? (
          <section className="mt-8 rounded-2xl border border-leaf/20 bg-white p-7 text-center" role="status">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-mint text-leaf"><Check aria-hidden="true" className="h-8 w-8" /></div>
            <h1 className="mt-6 text-3xl font-semibold">{isDelivery ? "Envase entregado" : "Devolución registrada"}</h1>
            <p className="mt-4 leading-7 text-ink/65">{params.success}</p>
            <Link href={backUrl} className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-leaf px-5 py-4 font-semibold text-white hover:bg-moss">Listo, volver al comercio</Link>
          </section>
        ) : (
          <>
            <p className="mt-7 text-sm text-ink/60">{location.name}</p>
            <h1 className="mt-2 text-3xl font-semibold">{isDelivery ? "Entregar envase" : "Recibir devolución"}</h1>

            {!code ? (
              <>
                <p className="mt-3 leading-7 text-ink/65">Escaneá el QR o escribí el código del envase.</p>
                <ContainerCodeCapture locationSlug={location.slug} initialCode="" />
              </>
            ) : (
              <section className="mt-6 rounded-2xl border border-ink/10 bg-white p-6">
                <p className="text-sm text-ink/60">Envase</p>
                <h2 className="mt-1 text-3xl font-semibold">{container?.qrCode ?? code.toUpperCase()}</h2>
                {message ? (
                  <p role="alert" className="mt-5 flex items-start gap-2 rounded-lg bg-[#fff1eb] p-4 text-sm leading-6 text-clay">
                    <CircleAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />{message}
                  </p>
                ) : (
                  <p className="mt-4 leading-7 text-ink/65">{isDelivery ? "Está disponible en tu local. ¿Lo entregás al cliente?" : "Está prestado. ¿Confirmás que lo recibiste?"}</p>
                )}
                {canConfirm ? (
                  <form action={isDelivery ? handOutContainerAction : returnContainerAction} className="mt-6">
                    <input type="hidden" name="location" value={location.slug} />
                    <input type="hidden" name="code" value={container.qrCode} />
                    <ConfirmButton>{isDelivery ? "Confirmar entrega" : "Confirmar devolución"}</ConfirmButton>
                  </form>
                ) : null}
                <Link href={restartUrl} className="mt-5 inline-block py-2 text-sm font-medium text-moss underline underline-offset-4">
                  {canConfirm ? "Cambiar envase" : "Probar otro código"}
                </Link>
              </section>
            )}
            {!isDelivery ? <p className="mt-5 text-xs leading-5 text-ink/50">Antes de volver a usarlo, el comercio debe higienizar el envase.</p> : null}
          </>
        )}
      </div>
    </main>
  );
}
