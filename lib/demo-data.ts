export type ContainerStatus = "DISPONIBLE" | "EN_CIRCULACION";

export type Location = {
  id: string;
  name: string;
  address: string;
  neighborhood: string;
  active: boolean;
};

export type Container = {
  id: string;
  qrCode: string;
  status: ContainerStatus;
  currentLocationId: string;
  reuseCount: number;
  lastMovementAt: string;
};

export type Movement = {
  id: string;
  containerQrCode: string;
  type: "DELIVERY" | "RETURN";
  locationId: string;
  timestamp: string;
};

export const locations: Location[] = [
  {
    id: "palermo",
    name: "Eco Cafe Palermo",
    address: "Guatemala 4820, CABA (demo)",
    neighborhood: "Palermo",
    active: true,
  },
  {
    id: "belgrano",
    name: "Eco Cafe Belgrano",
    address: "Juramento 2190, CABA (demo)",
    neighborhood: "Belgrano",
    active: true,
  },
  {
    id: "microcentro",
    name: "Eco Cafe Microcentro",
    address: "Reconquista 620, CABA (demo)",
    neighborhood: "Microcentro",
    active: true,
  },
];

export const containers: Container[] = [
  {
    id: "container-001",
    qrCode: "ECO-001",
    status: "DISPONIBLE",
    currentLocationId: "palermo",
    reuseCount: 7,
    lastMovementAt: "2026-08-19T11:20:00-03:00",
  },
  {
    id: "container-002",
    qrCode: "ECO-002",
    status: "DISPONIBLE",
    currentLocationId: "palermo",
    reuseCount: 4,
    lastMovementAt: "2026-08-19T10:15:00-03:00",
  },
  {
    id: "container-003",
    qrCode: "ECO-003",
    status: "EN_CIRCULACION",
    currentLocationId: "palermo",
    reuseCount: 5,
    lastMovementAt: "2026-08-19T09:10:00-03:00",
  },
  {
    id: "container-004",
    qrCode: "ECO-004",
    status: "DISPONIBLE",
    currentLocationId: "belgrano",
    reuseCount: 9,
    lastMovementAt: "2026-08-18T17:00:00-03:00",
  },
  {
    id: "container-005",
    qrCode: "ECO-005",
    status: "EN_CIRCULACION",
    currentLocationId: "belgrano",
    reuseCount: 3,
    lastMovementAt: "2026-08-19T12:05:00-03:00",
  },
  {
    id: "container-006",
    qrCode: "ECO-006",
    status: "DISPONIBLE",
    currentLocationId: "belgrano",
    reuseCount: 6,
    lastMovementAt: "2026-08-19T08:40:00-03:00",
  },
  {
    id: "container-007",
    qrCode: "ECO-007",
    status: "DISPONIBLE",
    currentLocationId: "microcentro",
    reuseCount: 2,
    lastMovementAt: "2026-08-18T14:30:00-03:00",
  },
  {
    id: "container-008",
    qrCode: "ECO-008",
    status: "EN_CIRCULACION",
    currentLocationId: "microcentro",
    reuseCount: 8,
    lastMovementAt: "2026-08-19T13:00:00-03:00",
  },
  {
    id: "container-009",
    qrCode: "ECO-009",
    status: "DISPONIBLE",
    currentLocationId: "microcentro",
    reuseCount: 1,
    lastMovementAt: "2026-08-17T18:45:00-03:00",
  },
  {
    id: "container-010",
    qrCode: "ECO-010",
    status: "DISPONIBLE",
    currentLocationId: "palermo",
    reuseCount: 10,
    lastMovementAt: "2026-08-19T15:20:00-03:00",
  },
];

export const movements: Movement[] = [
  {
    id: "mov-001",
    containerQrCode: "ECO-010",
    type: "RETURN",
    locationId: "palermo",
    timestamp: "2026-08-19T15:20:00-03:00",
  },
  {
    id: "mov-002",
    containerQrCode: "ECO-008",
    type: "DELIVERY",
    locationId: "microcentro",
    timestamp: "2026-08-19T13:00:00-03:00",
  },
  {
    id: "mov-003",
    containerQrCode: "ECO-005",
    type: "DELIVERY",
    locationId: "belgrano",
    timestamp: "2026-08-19T12:05:00-03:00",
  },
  {
    id: "mov-004",
    containerQrCode: "ECO-001",
    type: "RETURN",
    locationId: "palermo",
    timestamp: "2026-08-19T11:20:00-03:00",
  },
];

export function getLocationById(id: string) {
  return locations.find((location) => location.id === id);
}

export function getDashboardData(locationId: string) {
  const locationContainers = containers.filter(
    (container) => container.currentLocationId === locationId,
  );
  const available = locationContainers.filter(
    (container) => container.status === "DISPONIBLE",
  ).length;
  const inCirculation = locationContainers.filter(
    (container) => container.status === "EN_CIRCULACION",
  ).length;
  const todayReturns = movements.filter(
    (movement) => movement.locationId === locationId && movement.type === "RETURN",
  ).length;
  const totalReuse = locationContainers.reduce(
    (sum, container) => sum + container.reuseCount,
    0,
  );

  return {
    available,
    inCirculation,
    todayReturns,
    totalReuse,
    totalContainers: locationContainers.length,
    containers: locationContainers,
    recentMovements: movements
      .filter((movement) => movement.locationId === locationId)
      .slice(0, 4),
  };
}

export function getGlobalMetrics() {
  const totalReturns = movements.filter((movement) => movement.type === "RETURN").length;
  const totalDeliveries = movements.filter(
    (movement) => movement.type === "DELIVERY",
  ).length;

  return {
    totalContainers: containers.length,
    activeLocations: locations.filter((location) => location.active).length,
    available: containers.filter((container) => container.status === "DISPONIBLE").length,
    inCirculation: containers.filter(
      (container) => container.status === "EN_CIRCULACION",
    ).length,
    totalReuse: containers.reduce((sum, container) => sum + container.reuseCount, 0),
    returnRate: Math.round((totalReturns / Math.max(totalDeliveries + totalReturns, 1)) * 100),
  };
}
