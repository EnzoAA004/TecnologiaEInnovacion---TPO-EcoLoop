import "server-only";

import { cache } from "react";
import type { ContainerStatus, MovementType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { deriveLoans, summarizeLoans } from "@/lib/loan-metrics";

export type LocationSummary = {
  id: string;
  slug: string;
  name: string;
  address: string;
  neighborhood: string;
  active: boolean;
};

export type DashboardContainer = {
  id: string;
  qrCode: string;
  type: string;
  status: ContainerStatus;
  reuseCount: number;
  currentLocationName: string;
  currentLocationNeighborhood: string;
  updatedAt: Date;
};

export type RecentMovement = {
  id: string;
  type: MovementType;
  containerQrCode: string;
  fromLocationName: string | null;
  toLocationName: string | null;
  createdAt: Date;
};

export type LocalInventoryContainer = {
  id: string;
  qrCode: string;
  status: ContainerStatus;
  lastMovementAt: Date;
  lastMovementType: MovementType | null;
};

export type GlobalMetrics = {
  totalContainers: number;
  activeLocations: number;
  available: number;
  inCirculation: number;
  unavailable: number;
  totalReuse: number;
  returnRate: number;
};

export type DashboardData = {
  location: LocationSummary;
  locations: LocationSummary[];
  metrics: {
    available: number;
    inCirculation: number;
    unavailable: number;
    totalReuse: number;
    returnRate: number;
    totalContainers: number;
    returnsToday: number;
  };
  containers: DashboardContainer[];
  inventory: LocalInventoryContainer[];
  recentMovements: RecentMovement[];
  global: GlobalMetrics;
};

export type ContainerOperationPreview = {
  id: string;
  qrCode: string;
  type: string;
  status: ContainerStatus;
  reuseCount: number;
  currentLocationName: string | null;
  currentLocationNeighborhood: string | null;
};

export type ContainerOperationResult = {
  qrCode: string;
  status: ContainerStatus;
  currentLocationSlug: string | null;
  reuseCount: number;
  movementId: string;
};

export type PublicContainerData = {
  container: {
    qrCode: string;
    type: string;
    status: ContainerStatus;
    reuseCount: number;
    currentLocation: {
      name: string;
      address: string;
      neighborhood: string;
    } | null;
  } | null;
  returnLocations: Array<{
    id: string;
    name: string;
    address: string;
    neighborhood: string;
  }>;
};

export type ContainerQrData = {
  qrCode: string;
  type: string;
  status: ContainerStatus;
  reuseCount: number;
  currentLocationName: string | null;
  currentLocationNeighborhood: string | null;
};

export class EcoLoopDomainError extends Error {
  constructor(
    public readonly code:
      | "LOCATION_NOT_FOUND"
      | "CONTAINER_NOT_FOUND"
      | "CONTAINER_ALREADY_IN_CIRCULATION"
      | "CONTAINER_UNAVAILABLE"
      | "CONTAINER_IN_ANOTHER_LOCATION"
      | "CONTAINER_ALREADY_AVAILABLE"
      | "INVALID_OPERATION",
    message: string,
  ) {
    super(message);
    this.name = "EcoLoopDomainError";
  }
}

export const getLandingData = cache(async () => {
  const [locations, global] = await Promise.all([getActiveLocations(), getGlobalMetrics()]);

  return {
    locations,
    global,
  };
});

export const getDashboardData = cache(async (locationSlug: string): Promise<DashboardData> => {
  const locations = await getActiveLocations();
  const location =
    locations.find((candidate) => candidate.slug === locationSlug) ?? locations[0];

  if (!location) {
    throw new Error("No demo locations found. Run npm run db:seed first.");
  }

  const [allContainers, recentMovements, global, movements] = await Promise.all([
    prisma.container.findMany({
      orderBy: [{ status: "asc" }, { qrCode: "asc" }],
      select: {
        id: true,
        qrCode: true,
        type: true,
        status: true,
        reuseCount: true,
        currentLocationId: true,
        updatedAt: true,
        movements: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { type: true, createdAt: true },
        },
        currentLocation: {
          select: {
            name: true,
            neighborhood: true,
          },
        },
      },
    }),
    prisma.movement.findMany({
      where: {
        OR: [{ fromLocationId: location.id }, { toLocationId: location.id }],
      },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        type: true,
        createdAt: true,
        container: {
          select: {
            qrCode: true,
          },
        },
        fromLocation: {
          select: {
            name: true,
          },
        },
        toLocation: {
          select: {
            name: true,
          },
        },
      },
    }),
    getGlobalMetrics(),
    prisma.movement.findMany({ orderBy: { createdAt: "asc" } }),
  ]);

  const loans = deriveLoans(movements).filter((loan) => loan.locationId === location.id);
  const loanMetrics = summarizeLoans(loans);
  const pendingIds = new Set(loans.filter((loan) => !loan.returnedAt).map((loan) => loan.containerId));
  const containers = allContainers.filter((container) => container.currentLocationId === location.id && container.status !== "IN_CIRCULATION");
  const inventory = allContainers.filter((container) =>
    container.status === "IN_CIRCULATION" ? pendingIds.has(container.id) : container.currentLocationId === location.id,
  );

  const available = containers.filter((container) => container.status === "AVAILABLE").length;
  const inCirculation = loans.filter((loan) => !loan.returnedAt).length;
  const unavailable = containers.filter((container) => container.status === "UNAVAILABLE").length;
  const totalReuse = containers.reduce((sum, container) => sum + container.reuseCount, 0);

  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date());
  const returnsToday = movements.filter((movement) => movement.type === "RETURNED" && movement.toLocationId === location.id && new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(movement.createdAt) === today).length;

  return {
    location,
    locations,
    metrics: {
      available,
      inCirculation,
      unavailable,
      totalReuse,
      returnRate: loanMetrics.returnRate,
      returnsToday,
      totalContainers: containers.length,
    },
    containers: containers.map((container) => ({
      id: container.id,
      qrCode: container.qrCode,
      type: container.type,
      status: container.status,
      reuseCount: container.reuseCount,
      currentLocationName: container.currentLocation?.name ?? "Sin ubicacion asignada",
      currentLocationNeighborhood: container.currentLocation?.neighborhood ?? "-",
      updatedAt: container.updatedAt,
    })),
    inventory: inventory.map((container) => ({
      id: container.id,
      qrCode: container.qrCode,
      status: container.status,
      lastMovementAt: container.movements[0]?.createdAt ?? container.updatedAt,
      lastMovementType: container.movements[0]?.type ?? null,
    })),
    recentMovements: recentMovements.map((movement) => ({
      id: movement.id,
      type: movement.type,
      containerQrCode: movement.container.qrCode,
      fromLocationName: movement.fromLocation?.name ?? null,
      toLocationName: movement.toLocation?.name ?? null,
      createdAt: movement.createdAt,
    })),
    global,
  };
});

export const getContainerOperationPreview = cache(
  async (qrCode: string): Promise<ContainerOperationPreview | null> => {
    const normalizedQrCode = normalizeQrCode(qrCode);

    if (!normalizedQrCode) {
      return null;
    }

    const container = await prisma.container.findUnique({
      where: { qrCode: normalizedQrCode },
      select: {
        id: true,
        qrCode: true,
        type: true,
        status: true,
        reuseCount: true,
        currentLocation: {
          select: {
            name: true,
            neighborhood: true,
          },
        },
      },
    });

    if (!container) {
      return null;
    }

    return {
      id: container.id,
      qrCode: container.qrCode,
      type: container.type,
      status: container.status,
      reuseCount: container.reuseCount,
      currentLocationName: container.currentLocation?.name ?? null,
      currentLocationNeighborhood: container.currentLocation?.neighborhood ?? null,
    };
  },
);

export const getPublicContainerData = cache(
  async (qrCode: string): Promise<PublicContainerData> => {
    const normalizedQrCode = normalizeQrCode(qrCode);

    const [container, returnLocations] = await Promise.all([
      normalizedQrCode
        ? prisma.container.findUnique({
            where: { qrCode: normalizedQrCode },
            select: {
              qrCode: true,
              type: true,
              status: true,
              reuseCount: true,
              currentLocation: {
                select: {
                  name: true,
                  address: true,
                  neighborhood: true,
                },
              },
            },
          })
        : Promise.resolve(null),
      prisma.location.findMany({
        where: { active: true },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          address: true,
          neighborhood: true,
        },
      }),
    ]);

    return {
      container,
      returnLocations,
    };
  },
);

export const getContainerQrData = cache(async (qrCode: string): Promise<ContainerQrData | null> => {
  const normalizedQrCode = normalizeQrCode(qrCode);

  if (!normalizedQrCode) {
    return null;
  }

  const container = await prisma.container.findUnique({
    where: { qrCode: normalizedQrCode },
    select: {
      qrCode: true,
      type: true,
      status: true,
      reuseCount: true,
      currentLocation: {
        select: {
          name: true,
          neighborhood: true,
        },
      },
    },
  });

  if (!container) {
    return null;
  }

  return {
    qrCode: container.qrCode,
    type: container.type,
    status: container.status,
    reuseCount: container.reuseCount,
    currentLocationName: container.currentLocation?.name ?? null,
    currentLocationNeighborhood: container.currentLocation?.neighborhood ?? null,
  };
});

export async function getLocationBySlug(locationSlug: string): Promise<LocationSummary> {
  const location = await prisma.location.findUnique({
    where: { slug: locationSlug },
    select: {
      id: true,
      slug: true,
      name: true,
      address: true,
      neighborhood: true,
      active: true,
    },
  });

  if (!location || !location.active) {
    throw new EcoLoopDomainError("LOCATION_NOT_FOUND", "No encontramos ese comercio demo.");
  }

  return location;
}

export async function handOutContainer({
  qrCode,
  locationSlug,
}: {
  qrCode: string;
  locationSlug: string;
}): Promise<ContainerOperationResult> {
  const normalizedQrCode = normalizeQrCode(qrCode);

  if (!normalizedQrCode) {
    throw new EcoLoopDomainError("CONTAINER_NOT_FOUND", "Ingresa un codigo de envase valido.");
  }

  return prisma.$transaction(async (tx) => {
    const location = await getLocationBySlugInTransaction(tx, locationSlug);
    const container = await getContainerByQrInTransaction(tx, normalizedQrCode);

    assertContainerCanBeHandedOut(container, location.id);

    const updatedContainer = await tx.container.update({
      where: { id: container.id },
      data: {
        status: "IN_CIRCULATION",
        currentLocationId: null,
      },
      select: {
        qrCode: true,
        status: true,
        reuseCount: true,
      },
    });

    const movement = await tx.movement.create({
      data: {
        containerId: container.id,
        type: "HANDED_OUT",
        fromLocationId: location.id,
        toLocationId: null,
      },
      select: { id: true },
    });

    return {
      qrCode: updatedContainer.qrCode,
      status: updatedContainer.status,
      currentLocationSlug: null,
      reuseCount: updatedContainer.reuseCount,
      movementId: movement.id,
    };
  });
}

export async function returnContainer({
  qrCode,
  locationSlug,
}: {
  qrCode: string;
  locationSlug: string;
}): Promise<ContainerOperationResult> {
  const normalizedQrCode = normalizeQrCode(qrCode);

  if (!normalizedQrCode) {
    throw new EcoLoopDomainError("CONTAINER_NOT_FOUND", "Ingresa un codigo de envase valido.");
  }

  return prisma.$transaction(async (tx) => {
    const location = await getLocationBySlugInTransaction(tx, locationSlug);
    const container = await getContainerByQrInTransaction(tx, normalizedQrCode);

    assertContainerCanBeReturned(container);

    const updatedContainer = await tx.container.update({
      where: { id: container.id },
      data: {
        status: "AVAILABLE",
        currentLocationId: location.id,
        reuseCount: { increment: 1 },
      },
      select: {
        qrCode: true,
        status: true,
        reuseCount: true,
      },
    });

    const movement = await tx.movement.create({
      data: {
        containerId: container.id,
        type: "RETURNED",
        fromLocationId: null,
        toLocationId: location.id,
      },
      select: { id: true },
    });

    return {
      qrCode: updatedContainer.qrCode,
      status: updatedContainer.status,
      currentLocationSlug: location.slug,
      reuseCount: updatedContainer.reuseCount,
      movementId: movement.id,
    };
  });
}

async function getActiveLocations(): Promise<LocationSummary[]> {
  return prisma.location.findMany({
    where: { active: true },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      address: true,
      neighborhood: true,
      active: true,
    },
  });
}

async function getGlobalMetrics(): Promise<GlobalMetrics> {
  const [
    totalContainers,
    activeLocations,
    available,
    inCirculation,
    unavailable,
    reuseAggregate,
    movements,
  ] = await Promise.all([
    prisma.container.count(),
    prisma.location.count({ where: { active: true } }),
    prisma.container.count({ where: { status: "AVAILABLE" } }),
    prisma.container.count({ where: { status: "IN_CIRCULATION" } }),
    prisma.container.count({ where: { status: "UNAVAILABLE" } }),
    prisma.container.aggregate({ _sum: { reuseCount: true } }),
    prisma.movement.findMany({ orderBy: { createdAt: "asc" } }),
  ]);

  return {
    totalContainers,
    activeLocations,
    available,
    inCirculation,
    unavailable,
    totalReuse: reuseAggregate._sum.reuseCount ?? 0,
    returnRate: summarizeLoans(deriveLoans(movements)).returnRate,
  };
}

type TransactionClient = Prisma.TransactionClient;

async function getLocationBySlugInTransaction(tx: TransactionClient, locationSlug: string) {
  const location = await tx.location.findUnique({
    where: { slug: locationSlug },
    select: { id: true, slug: true, name: true, active: true },
  });

  if (!location || !location.active) {
    throw new EcoLoopDomainError("LOCATION_NOT_FOUND", "No encontramos ese comercio demo.");
  }

  return location;
}

async function getContainerByQrInTransaction(tx: TransactionClient, qrCode: string) {
  const container = await tx.container.findUnique({
    where: { qrCode },
    select: {
      id: true,
      qrCode: true,
      status: true,
      currentLocationId: true,
      currentLocation: {
        select: {
          name: true,
        },
      },
    },
  });

  if (!container) {
    throw new EcoLoopDomainError("CONTAINER_NOT_FOUND", "No encontramos un envase con ese codigo.");
  }

  return container;
}

function assertContainerCanBeHandedOut(
  container: Awaited<ReturnType<typeof getContainerByQrInTransaction>>,
  locationId: string,
) {
  if (container.status === "IN_CIRCULATION") {
    throw new EcoLoopDomainError(
      "CONTAINER_ALREADY_IN_CIRCULATION",
      `El envase ${container.qrCode} ya esta en circulacion.`,
    );
  }

  if (container.status === "UNAVAILABLE") {
    throw new EcoLoopDomainError(
      "CONTAINER_UNAVAILABLE",
      `El envase ${container.qrCode} no esta disponible para entrega.`,
    );
  }

  if (container.status !== "AVAILABLE") {
    throw new EcoLoopDomainError("INVALID_OPERATION", "La operacion no es valida para este envase.");
  }

  if (container.currentLocationId !== locationId) {
    const locationName = container.currentLocation?.name ?? "otro comercio";
    throw new EcoLoopDomainError(
      "CONTAINER_IN_ANOTHER_LOCATION",
      `El envase ${container.qrCode} esta disponible en ${locationName}, no en este comercio.`,
    );
  }
}

function assertContainerCanBeReturned(
  container: Awaited<ReturnType<typeof getContainerByQrInTransaction>>,
) {
  if (container.status === "AVAILABLE") {
    throw new EcoLoopDomainError(
      "CONTAINER_ALREADY_AVAILABLE",
      `El envase ${container.qrCode} ya figura como disponible.`,
    );
  }

  if (container.status === "UNAVAILABLE") {
    throw new EcoLoopDomainError(
      "CONTAINER_UNAVAILABLE",
      `El envase ${container.qrCode} no puede recibirse porque esta no disponible.`,
    );
  }

  if (container.status !== "IN_CIRCULATION") {
    throw new EcoLoopDomainError("INVALID_OPERATION", "La operacion no es valida para este envase.");
  }
}

function normalizeQrCode(qrCode: string) {
  return qrCode.trim().toUpperCase();
}

export const getNetworkData = cache(async () => {
  const [locations, containers, movements, global] = await Promise.all([
    getActiveLocations(),
    prisma.container.findMany({ orderBy: { qrCode: "asc" }, include: { currentLocation: true } }),
    prisma.movement.findMany({ orderBy: { createdAt: "asc" } }),
    getGlobalMetrics(),
  ]);
  const loans = deriveLoans(movements);
  const now = new Date();
  return { locations, containers, global, loans, now: now.getTime(), pilot: summarizeLoans(loans, now) };
});

export const getContainerHistory = cache(async (qrCode: string) => {
  return prisma.container.findUnique({
    where: { qrCode: normalizeQrCode(qrCode) },
    include: {
      currentLocation: true,
      movements: {
        orderBy: { createdAt: "desc" },
        include: { fromLocation: true, toLocation: true },
      },
    },
  });
});
