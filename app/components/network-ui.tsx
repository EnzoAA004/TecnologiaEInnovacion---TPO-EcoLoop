import type { ContainerStatus, MovementType } from "@prisma/client";

export const statusLabels: Record<ContainerStatus, string> = {
  AVAILABLE: "Disponible",
  IN_CIRCULATION: "Prestado",
  UNAVAILABLE: "No disponible",
};

export const movementLabels: Record<MovementType, string> = {
  REGISTERED: "Alta en la red",
  HANDED_OUT: "Entrega al cliente",
  RETURNED: "Devolución registrada",
  MARKED_UNAVAILABLE: "Retirado de circulación",
};

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(date);
}
