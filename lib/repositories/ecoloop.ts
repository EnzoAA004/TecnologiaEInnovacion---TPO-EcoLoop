import "server-only";

import { cache } from "react";
import type { ContainerStatus, MovementType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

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
  };
  containers: DashboardContainer[];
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

  const [containers, recentMovements, global] = await Promise.all([
    prisma.container.findMany({
      where: { currentLocationId: location.id },
      orderBy: [{ status: "asc" }, { qrCode: "asc" }],
      select: {
        id: true,
        qrCode: true,
        type: true,
        status: true,
        reuseCount: true,
        updatedAt: true,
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
  ]);

  const available = containers.filter((container) => container.status === "AVAILABLE").length;
  const inCirculation = containers.filter(
    (container) => container.status === "IN_CIRCULATION",
  ).length;
  const unavailable = containers.filter((container) => container.status === "UNAVAILABLE").length;
  const totalReuse = containers.reduce((sum, container) => sum + container.reuseCount, 0);

  const [returnsToLocation, handoutsFromLocation] = await Promise.all([
    prisma.movement.count({
      where: { type: "RETURNED", toLocationId: location.id },
    }),
    prisma.movement.count({
      where: { type: "HANDED_OUT", fromLocationId: location.id },
    }),
  ]);

  return {
    location,
    locations,
    metrics: {
      available,
      inCirculation,
      unavailable,
      totalReuse,
      returnRate: calculateReturnRate(returnsToLocation, handoutsFromLocation),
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

  if (!location) {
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
    returns,
    handouts,
  ] = await Promise.all([
    prisma.container.count(),
    prisma.location.count({ where: { active: true } }),
    prisma.container.count({ where: { status: "AVAILABLE" } }),
    prisma.container.count({ where: { status: "IN_CIRCULATION" } }),
    prisma.container.count({ where: { status: "UNAVAILABLE" } }),
    prisma.container.aggregate({ _sum: { reuseCount: true } }),
    prisma.movement.count({ where: { type: "RETURNED" } }),
    prisma.movement.count({ where: { type: "HANDED_OUT" } }),
  ]);

  return {
    totalContainers,
    activeLocations,
    available,
    inCirculation,
    unavailable,
    totalReuse: reuseAggregate._sum.reuseCount ?? 0,
    returnRate: calculateReturnRate(returns, handouts),
  };
}

type TransactionClient = Prisma.TransactionClient;

async function getLocationBySlugInTransaction(tx: TransactionClient, locationSlug: string) {
  const location = await tx.location.findUnique({
    where: { slug: locationSlug },
    select: { id: true, slug: true, name: true },
  });

  if (!location) {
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

function calculateReturnRate(returns: number, handouts: number) {
  if (handouts === 0) {
    return 0;
  }

  return Math.round((returns / handouts) * 100);
}

function normalizeQrCode(qrCode: string) {
  return qrCode.trim().toUpperCase();
}
