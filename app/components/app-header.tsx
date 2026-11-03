import Link from "next/link";
import { Recycle } from "lucide-react";

export function AppHeader({ wide = false }: { wide?: boolean }) {
  return (
    <header className="border-b border-ink/10 bg-white">
      <div className={`mx-auto flex ${wide ? "max-w-7xl" : "max-w-3xl"} items-center justify-between gap-4 px-5 py-5 sm:px-8`}>
        <Link href="/" className="inline-flex items-center gap-2 text-lg font-semibold text-moss">
          <Recycle aria-hidden="true" className="h-5 w-5" /> EcoLoop
        </Link>
        <span className="text-xs text-ink/50">Demo académica</span>
      </div>
    </header>
  );
}
