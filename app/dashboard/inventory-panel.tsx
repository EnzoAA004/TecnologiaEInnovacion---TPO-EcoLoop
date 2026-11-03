"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Package } from "lucide-react";
import type { ContainerStatus } from "@prisma/client";

export type InventoryRow = {
  id: string;
  qrCode: string;
  status: ContainerStatus;
  lastMovementAt: string;
  lastMovementDate: string;
  lastMovementLabel: string;
};

const statuses = {
  AVAILABLE: { label: "Disponible", tone: "bg-mint text-moss" },
  IN_CIRCULATION: { label: "Prestado", tone: "bg-amber-50 text-amber-800" },
  UNAVAILABLE: { label: "Fuera de uso", tone: "bg-slate-100 text-slate-600" },
};

export function InventoryPanel({ rows, location }: { rows: InventoryRow[]; location: string }) {
  const [filter, setFilter] = useState("ALL");
  const visible = rows.filter((row) => filter === "ALL" || (filter === "NOT_AVAILABLE" ? row.status !== "AVAILABLE" : row.status === filter));

  return (
    <details className="group min-w-0 rounded-xl border border-ink/10 bg-white/40">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4 text-ink/65 [&::-webkit-details-marker]:hidden">
        <Package aria-hidden="true" className="h-4 w-4 shrink-0" />
        <h2 id="inventory-title" className="flex-1 text-sm font-medium">Envases del local</h2>
        <span className="text-xs text-ink/45">{rows.length} envases</span>
        <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 transition group-open:rotate-180" />
      </summary>
      <div className="border-t border-ink/10 bg-white/70">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <label htmlFor="inventory-filter" className="text-sm text-ink/65">Filtrar por estado</label>
        <select id="inventory-filter" value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm font-medium text-ink">
          <option value="ALL">Todos</option>
          <option value="AVAILABLE">Disponibles</option>
          <option value="NOT_AVAILABLE">No disponibles</option>
          <option value="IN_CIRCULATION">Prestados</option>
          <option value="UNAVAILABLE">Fuera de uso</option>
        </select>
      </div>
      <div className="max-h-[440px] overflow-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Envase, estado y fecha del último movimiento en la red</caption>
          <thead className="sticky top-0 bg-[#f7faf6] text-xs text-ink/60">
            <tr><th scope="col" className="px-5 py-3 font-medium">Envase</th><th scope="col" className="px-3 py-3 font-medium">Estado</th><th scope="col" className="px-3 py-3 pr-5 font-medium">Último movimiento</th></tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {visible.map((row) => (
              <tr key={row.id}>
                <td className="whitespace-nowrap px-5 py-4 align-top"><Link href={`/dashboard/envases/${row.qrCode}?location=${location}`} className="font-semibold text-moss underline decoration-moss/30 underline-offset-4">{row.qrCode}</Link></td>
                <td className="px-3 py-4 align-top"><span className={`inline-block whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium ${statuses[row.status].tone}`}>{statuses[row.status].label}</span></td>
                <td className="px-3 py-4 pr-5 align-top"><span className="block text-xs text-ink/60">{row.lastMovementLabel}</span><time dateTime={row.lastMovementAt} className="mt-1 block text-xs leading-5 text-ink/80">{row.lastMovementDate}</time></td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 ? <p role="status" className="px-5 py-8 text-sm leading-6 text-ink/60">{rows.length ? "No hay envases con este estado." : "Este local todavía no tiene envases. Podés recibir devoluciones de la red."}</p> : null}
      </div>
      <p className="border-t border-ink/10 px-5 py-3 text-xs leading-5 text-ink/50">Incluye los envases en el local y los que se prestaron desde acá.</p>
      </div>
    </details>
  );
}
