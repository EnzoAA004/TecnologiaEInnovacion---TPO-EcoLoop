"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  EcoLoopDomainError,
  getLocationBySlug,
  handOutContainer,
  returnContainer,
} from "@/lib/repositories/ecoloop";

type OperationKind = "entregar" | "recibir";

export async function handOutContainerAction(formData: FormData) {
  await runOperation("entregar", formData);
}

export async function returnContainerAction(formData: FormData) {
  await runOperation("recibir", formData);
}

async function runOperation(kind: OperationKind, formData: FormData) {
  const location = String(formData.get("location") ?? "palermo");
  const code = String(formData.get("code") ?? "");

  try {
    if (kind === "entregar") {
      const result = await handOutContainer({ qrCode: code, locationSlug: location });
      revalidateContainerViews(result.qrCode);
      redirect(
        `/dashboard/entregar?location=${location}&success=${encodeURIComponent(
          `${result.qrCode} quedó prestado. El cliente puede devolverlo en cualquier local EcoLoop.`,
        )}`,
      );
    }

    const result = await returnContainer({ qrCode: code, locationSlug: location });
    const targetLocation = await getLocationBySlug(location);
    revalidateContainerViews(result.qrCode);
    redirect(
      `/dashboard/recibir?location=${location}&success=${encodeURIComponent(
        `${result.qrCode} volvió a ${targetLocation.name}. Ya sumó una nueva reutilización.`,
      )}`,
    );
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    const message =
      error instanceof EcoLoopDomainError
        ? error.message
        : "No pudimos completar la operacion. Revisá el codigo e intentalo nuevamente.";

    redirect(
      `/dashboard/${kind}?location=${location}&code=${encodeURIComponent(
        code,
      )}&error=${encodeURIComponent(message)}`,
    );
  }
}

function revalidateContainerViews(qrCode: string) {
  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath(`/dashboard/envases/${qrCode}`);
  revalidatePath("/dashboard/entregar");
  revalidatePath("/dashboard/recibir");
  revalidatePath(`/dashboard/qr/${qrCode}`);
  revalidatePath(`/envase/${qrCode}`);
}

function isRedirectError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.startsWith("NEXT_REDIRECT")
  );
}
