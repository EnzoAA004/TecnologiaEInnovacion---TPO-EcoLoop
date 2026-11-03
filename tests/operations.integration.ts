import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";

// Use an isolated SQLite file; never mutate the presenter's demo database.
async function main() {
  const directory = mkdtempSync(join(tmpdir(), "ecoloop-flow-"));
  process.env.DATABASE_URL = `file:${join(directory, "test.db")}`;
  const require = createRequire(import.meta.url);
  const Database = require("better-sqlite3");
  const sqlite = new Database(join(directory, "test.db"));
  sqlite.exec(readFileSync("prisma/migrations/20260820000000_init/migration.sql", "utf8"));
  sqlite.close();
  const { prisma } = await import("../lib/db");
  const { handOutContainer, returnContainer, getDashboardData, getNetworkData, EcoLoopDomainError } = await import("../lib/repositories/ecoloop");
  try {
    const palermo = await prisma.location.create({ data: { slug: "palermo", name: "Palermo", address: "Demo", neighborhood: "Palermo" } });
    await prisma.location.create({ data: { slug: "belgrano", name: "Belgrano", address: "Demo", neighborhood: "Belgrano" } });
    await prisma.location.create({ data: { slug: "inactive", name: "Inactivo", address: "Demo", neighborhood: "Demo", active: false } });
    await prisma.container.create({ data: { qrCode: "ECO-001", type: "Vaso", currentLocationId: palermo.id, reuseCount: 7 } });
    await assert.rejects(handOutContainer({ qrCode: "ECO-001", locationSlug: "belgrano" }), (error: unknown) => error instanceof EcoLoopDomainError && error.code === "CONTAINER_IN_ANOTHER_LOCATION");
    await handOutContainer({ qrCode: "ECO-001", locationSlug: "palermo" });
    const out = await getDashboardData("palermo");
    assert.equal(out.metrics.available, 0);
    assert.equal(out.metrics.inCirculation, 1);
    assert.equal(out.containers.length, 0);
    assert.equal(out.inventory.length, 1);
    assert.equal(out.inventory[0].status, "IN_CIRCULATION");
    assert.equal(out.inventory[0].lastMovementType, "HANDED_OUT");
    await assert.rejects(handOutContainer({ qrCode: "ECO-001", locationSlug: "palermo" }));
    await assert.rejects(returnContainer({ qrCode: "ECO-001", locationSlug: "inactive" }));
    const returned = await returnContainer({ qrCode: "ECO-001", locationSlug: "belgrano" });
    assert.equal(returned.reuseCount, 8);
    assert.equal(returned.currentLocationSlug, "belgrano");
    await assert.rejects(returnContainer({ qrCode: "ECO-001", locationSlug: "belgrano" }));
    const origin = await getDashboardData("palermo");
    const target = await getDashboardData("belgrano");
    assert.equal(origin.metrics.inCirculation, 0);
    assert.equal(origin.metrics.returnRate, 100);
    assert.equal(origin.inventory.length, 0);
    assert.equal(target.metrics.available, 1);
    assert.equal(target.inventory[0].qrCode, "ECO-001");
    assert.equal(target.inventory[0].status, "AVAILABLE");
    assert.equal(target.inventory[0].lastMovementType, "RETURNED");
    assert.ok(target.inventory[0].lastMovementAt instanceof Date);
    assert.equal(target.metrics.returnsToday, 1);
    assert.equal((await getNetworkData()).pilot.returnRate, 100);
    assert.equal(await prisma.movement.count(), 2);
    console.log("OK: entrega → circulación → devolución cruzada; stock, retorno, duplicados y comercios inactivos.");
  } finally {
    await prisma.$disconnect();
    rmSync(directory, { recursive: true, force: true });
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
