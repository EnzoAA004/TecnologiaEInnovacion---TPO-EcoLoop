"use client";

import { useFormStatus } from "react-dom";

export function ConfirmButton({ children, disabled = false }: { children: React.ReactNode; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return <button disabled={pending || disabled} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-leaf px-5 py-4 font-semibold text-white transition hover:bg-moss disabled:cursor-not-allowed disabled:opacity-50">{pending ? "Registrando…" : children}</button>;
}
