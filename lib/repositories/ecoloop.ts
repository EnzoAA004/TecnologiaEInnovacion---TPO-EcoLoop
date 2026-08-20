import "server-only";

import { cache } from "react";
import type { ContainerStatus, MovementType } from "@prisma/client";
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

function calculateReturnRate(returns: number, handouts: number) {
  if (handouts === 0) {
    return 0;
  }

  return Math.round((returns / handouts) * 100);
}
