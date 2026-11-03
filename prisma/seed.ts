import "dotenv/config";

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient, type ContainerStatus, type MovementType } from "@prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

const demoLocations = [
  {
    slug: "palermo",
    name: "Eco Cafe Palermo",
    address: "Guatemala 4820, CABA (demo)",
    neighborhood: "Palermo",
    createdAt: new Date("2026-08-10T08:00:00-03:00"),
  },
  {
    slug: "belgrano",
    name: "Eco Cafe Belgrano",
    address: "Juramento 2190, CABA (demo)",
    neighborhood: "Belgrano",
    createdAt: new Date("2026-08-10T08:05:00-03:00"),
  },
  {
    slug: "recoleta",
    name: "Eco Cafe Recoleta",
    address: "Av. Santa Fe 1820, CABA (demo)",
    neighborhood: "Recoleta",
    createdAt: new Date("2026-08-10T08:10:00-03:00"),
  },
];

const demoContainers: Array<{
  qrCode: string;
  type: string;
  status: ContainerStatus;
  currentLocationSlug?: string;
  reuseCount: number;
  createdAt: Date;
  updatedAt: Date;
}> = [
  container("ECO-001", "palermo", "AVAILABLE", 7, "2026-08-10T09:00:00-03:00", "2026-08-19T11:20:00-03:00"),
  container("ECO-002", "palermo", "AVAILABLE", 4, "2026-08-10T09:05:00-03:00", "2026-08-19T10:15:00-03:00"),
  container("ECO-003", "palermo", "IN_CIRCULATION", 5, "2026-08-10T09:10:00-03:00", "2026-08-19T09:10:00-03:00"),
  container("ECO-004", "belgrano", "AVAILABLE", 9, "2026-08-10T09:15:00-03:00", "2026-08-18T17:00:00-03:00"),
  container("ECO-005", "belgrano", "IN_CIRCULATION", 3, "2026-08-10T09:20:00-03:00", "2026-08-19T12:05:00-03:00"),
  container("ECO-006", "belgrano", "AVAILABLE", 6, "2026-08-10T09:25:00-03:00", "2026-08-19T08:40:00-03:00"),
  container("ECO-007", "recoleta", "AVAILABLE", 2, "2026-08-10T09:30:00-03:00", "2026-08-18T14:30:00-03:00"),
  container("ECO-008", "recoleta", "IN_CIRCULATION", 8, "2026-08-10T09:35:00-03:00", "2026-08-19T13:00:00-03:00"),
  container("ECO-009", "recoleta", "UNAVAILABLE", 1, "2026-08-10T09:40:00-03:00", "2026-08-17T18:45:00-03:00"),
  container("ECO-010", "palermo", "AVAILABLE", 10, "2026-08-10T09:45:00-03:00", "2026-08-19T15:20:00-03:00"),
];

// Reconstruct every completed cycle so counters and history agree.
const demoNow = new Date();
const day = 86_400_000;
const movementDefinitions: Array<{
  containerQrCode: string;
  type: MovementType;
  fromLocationSlug?: string;
  toLocationSlug?: string;
  createdAt: Date;
}> = [];
for (const [index, item] of demoContainers.entries()) {
  const home = item.currentLocationSlug!;
  const previous = demoLocations[(demoLocations.findIndex((location) => location.slug === home) + 1) % demoLocations.length].slug;
  const at = (daysAgo: number) => new Date(demoNow.getTime() - daysAgo * day - index * 60_000);
  item.createdAt = at(60);
  movementDefinitions.push({ containerQrCode: item.qrCode, type: "REGISTERED", toLocationSlug: previous, createdAt: item.createdAt });
  for (let cycle = 0; cycle < item.reuseCount; cycle++) {
    const daysAgo = 50 - cycle * 3;
    movementDefinitions.push({ containerQrCode: item.qrCode, type: "HANDED_OUT", fromLocationSlug: cycle === 0 ? previous : home, createdAt: at(daysAgo) });
    movementDefinitions.push({ containerQrCode: item.qrCode, type: "RETURNED", toLocationSlug: home, createdAt: at(daysAgo - 1) });
    item.updatedAt = at(daysAgo - 1);
  }
  if (item.status === "IN_CIRCULATION") {
    item.updatedAt = at(index === 2 ? 9 : 2);
    movementDefinitions.push({ containerQrCode: item.qrCode, type: "HANDED_OUT", fromLocationSlug: home, createdAt: item.updatedAt });
    item.currentLocationSlug = undefined;
  } else if (item.status === "UNAVAILABLE") {
    item.updatedAt = at(1);
    movementDefinitions.push({ containerQrCode: item.qrCode, type: "MARKED_UNAVAILABLE", fromLocationSlug: home, createdAt: item.updatedAt });
  }
}

async function main() {
  assertDemoDatabase();

  await prisma.movement.deleteMany();
  await prisma.container.deleteMany();
  await prisma.location.deleteMany();

  const locationsBySlug = new Map<string, { id: string }>();

  for (const location of demoLocations) {
    const savedLocation = await prisma.location.create({
      data: {
        slug: location.slug,
        name: location.name,
        address: location.address,
        neighborhood: location.neighborhood,
        active: true,
        createdAt: location.createdAt,
      },
      select: { id: true, slug: true },
    });

    locationsBySlug.set(savedLocation.slug, { id: savedLocation.id });
  }

  const containersByQr = new Map<string, { id: string }>();

  for (const demoContainer of demoContainers) {
    const locationId = demoContainer.currentLocationSlug
      ? locationsBySlug.get(demoContainer.currentLocationSlug)?.id
      : undefined;

    const savedContainer = await prisma.container.create({
      data: {
        qrCode: demoContainer.qrCode,
        type: demoContainer.type,
        status: demoContainer.status,
        reuseCount: demoContainer.reuseCount,
        currentLocationId: locationId,
        createdAt: demoContainer.createdAt,
        updatedAt: demoContainer.updatedAt,
      },
      select: { id: true, qrCode: true },
    });

    containersByQr.set(savedContainer.qrCode, { id: savedContainer.id });
  }

  for (const demoMovement of movementDefinitions) {
    const containerId = containersByQr.get(demoMovement.containerQrCode)?.id;
    const fromLocationId = demoMovement.fromLocationSlug
      ? locationsBySlug.get(demoMovement.fromLocationSlug)?.id
      : undefined;
    const toLocationId = demoMovement.toLocationSlug
      ? locationsBySlug.get(demoMovement.toLocationSlug)?.id
      : undefined;

    if (!containerId) {
      throw new Error(`Missing seeded container ${demoMovement.containerQrCode}`);
    }

    await prisma.movement.create({
      data: {
        containerId,
        type: demoMovement.type,
        fromLocationId,
        toLocationId,
        createdAt: demoMovement.createdAt,
      },
    });
  }
}

function assertDemoDatabase() {
  const databaseUrl = process.env.DATABASE_URL ?? "";

  if (!/^file:(?:\.\/)?dev\.db$/.test(databaseUrl)) {
    throw new Error(
      "Demo reset aborted: DATABASE_URL must point to the local development SQLite dev.db.",
    );
  }
}

function container(
  qrCode: string,
  currentLocationSlug: string | undefined,
  status: ContainerStatus,
  reuseCount: number,
  createdAt: string,
  updatedAt: string,
) {
  return {
    qrCode,
    type: "Vaso reutilizable 350ml",
    status,
    currentLocationSlug,
    reuseCount,
    createdAt: new Date(createdAt),
    updatedAt: new Date(updatedAt),
  };
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
