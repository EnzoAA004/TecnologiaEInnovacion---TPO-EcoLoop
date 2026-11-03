"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Camera, X } from "lucide-react";
import type { IScannerControls } from "@zxing/browser";
import { extractContainerCode } from "@/lib/container-code";

export function ContainerCodeCapture({ locationSlug, initialCode }: { locationSlug: string; initialCode: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const attemptRef = useRef(0);
  const [scanning, setScanning] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState("Apuntá al QR del envase.");

  const stopScanner = useCallback(() => {
    attemptRef.current += 1;
    controlsRef.current?.stop();
    controlsRef.current = null;
    setScanning(false);
    setStarting(false);
  }, []);

  async function startScanner() {
    controlsRef.current?.stop();
    controlsRef.current = null;
    const attempt = ++attemptRef.current;
    setError(null);
    setScanning(true);
    setStarting(true);
    setStatus("Iniciando cámara…");
    try {
      if (!navigator.mediaDevices?.getUserMedia || !videoRef.current) throw new Error("Camera unavailable");
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      if (attempt !== attemptRef.current) return;
      const reader = new BrowserQRCodeReader(undefined, { delayBetweenScanAttempts: 280 });
      const controls = await reader.decodeFromConstraints(
        { video: { facingMode: { ideal: "environment" } } },
        videoRef.current,
        (result, _error, scannerControls) => {
          if (!result || attempt !== attemptRef.current) return;
          const code = extractContainerCode(result.getText());
          if (!code) {
            setError("Ese QR no es de EcoLoop. Probá con el del envase.");
            return;
          }
          scannerControls.stop();
          stopScanner();
          const params = new URLSearchParams({ location: locationSlug, code });
          router.push(`${pathname}?${params.toString()}`);
        },
      );
      if (attempt !== attemptRef.current) {
        controls.stop();
        return;
      }
      controlsRef.current = controls;
      setStatus("Apuntá al QR del envase.");
    } catch {
      if (attempt !== attemptRef.current) return;
      setError("No pudimos abrir la cámara. Escribí el código que está en el envase.");
      setScanning(false);
    } finally {
      if (attempt === attemptRef.current) setStarting(false);
    }
  }

  useEffect(() => () => {
    attemptRef.current += 1;
    controlsRef.current?.stop();
  }, []);

  return (
    <section className="mt-7">
      <button type="button" onClick={startScanner} disabled={scanning || starting} className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-leaf px-5 py-4 font-semibold text-white hover:bg-moss disabled:opacity-60">
        <Camera aria-hidden="true" className="h-5 w-5" />{starting ? "Abriendo cámara…" : "Escanear QR"}
      </button>
      <div hidden={!scanning} className="mt-4">
        <video ref={videoRef} className="aspect-[4/3] w-full rounded-xl bg-ink object-cover" muted playsInline aria-label="Cámara para leer el QR" />
        <div className="mt-3 flex items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm text-ink/60">{status}</p>
          <button type="button" onClick={stopScanner} className="inline-flex items-center gap-1 py-2 text-sm font-medium text-moss"><X aria-hidden="true" className="h-4 w-4" />Cerrar</button>
        </div>
      </div>
      {error ? <p role="alert" className="mt-4 rounded-lg bg-[#fff1eb] p-4 text-sm leading-6 text-clay">{error}</p> : null}
      <form action={pathname} className="mt-7 border-t border-ink/10 pt-6">
        <input type="hidden" name="location" value={locationSlug} />
        <label htmlFor="container-code" className="text-sm font-medium text-ink/70">O escribí el código</label>
        <div className="mt-3 flex gap-2">
          <input id="container-code" name="code" defaultValue={initialCode} required placeholder="ECO-001" autoCapitalize="characters" autoComplete="off" spellCheck={false} className="h-14 min-w-0 flex-1 rounded-xl border border-ink/20 bg-white px-4 text-lg uppercase outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/15" />
          <button className="rounded-xl border border-ink/20 bg-white px-5 font-semibold text-moss hover:bg-mint">Continuar</button>
        </div>
      </form>
    </section>
  );
}
