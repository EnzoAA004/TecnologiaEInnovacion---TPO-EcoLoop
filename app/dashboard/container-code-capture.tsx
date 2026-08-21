"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Camera, Keyboard, QrCode, Search, X } from "lucide-react";
import type { IScannerControls } from "@zxing/browser";
import { extractContainerCode } from "@/lib/container-code";

type CaptureMode = "scan" | "manual";

type ContainerCodeCaptureProps = {
  locationSlug: string;
  initialCode: string;
};

const CAMERA_FALLBACK_MESSAGE =
  "No pudimos acceder a la camara. Podes ingresar el codigo manualmente.";

export function ContainerCodeCapture({ locationSlug, initialCode }: ContainerCodeCaptureProps) {
  const router = useRouter();
  const pathname = usePathname();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const [mode, setMode] = useState<CaptureMode>("manual");
  const [scannerStatus, setScannerStatus] = useState("Camara apagada.");
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  const navigateToPreview = useCallback(
    (code: string) => {
      const params = new URLSearchParams();
      params.set("location", locationSlug);
      params.set("code", code);
      router.push(`${pathname}?${params.toString()}`);
    },
    [locationSlug, pathname, router],
  );

  const stopScanner = useCallback(() => {
    controlsRef.current?.stop();
    controlsRef.current = null;
    setIsStarting(false);
    setScannerStatus("Camara apagada.");
  }, []);

  const startScanner = useCallback(async () => {
    setMode("scan");
    setScannerError(null);

    if (!("mediaDevices" in navigator) || !navigator.mediaDevices?.getUserMedia) {
      setScannerError(CAMERA_FALLBACK_MESSAGE);
      setScannerStatus("Este navegador no permite usar la camara desde esta pagina.");
      return;
    }

    if (!videoRef.current) {
      setScannerError(CAMERA_FALLBACK_MESSAGE);
      return;
    }

    try {
      setIsStarting(true);
      setScannerStatus("Solicitando permiso de camara...");
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      const codeReader = new BrowserQRCodeReader(undefined, {
        delayBetweenScanAttempts: 280,
      });

      const controls = await codeReader.decodeFromConstraints(
        {
          video: {
            facingMode: { ideal: "environment" },
          },
        },
        videoRef.current,
        (result) => {
          if (!result) {
            return;
          }

          const code = extractContainerCode(result.getText());

          if (!code) {
            setScannerError("Este QR no corresponde a un envase EcoLoop.");
            setScannerStatus("Segui apuntando al QR del envase.");
            return;
          }

          controlsRef.current?.stop();
          controlsRef.current = null;
          setScannerStatus(`QR detectado: ${code}.`);
          setScannerError(null);
          navigateToPreview(code);
        },
      );

      controlsRef.current = controls;
      setScannerStatus("Apunta la camara al QR del envase.");
    } catch {
      setScannerError(CAMERA_FALLBACK_MESSAGE);
      setScannerStatus("Camara no disponible.");
    } finally {
      setIsStarting(false);
    }
  }, [navigateToPreview]);

  useEffect(() => {
    return () => {
      controlsRef.current?.stop();
    };
  }, []);

  return (
    <section className="mt-6 rounded-lg border border-ink/10 bg-[#f7faf6] p-4">
      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={startScanner}
          className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 font-semibold transition focus:outline-none focus:ring-4 focus:ring-leaf/15 ${
            mode === "scan" ? "bg-leaf text-white shadow-soft" : "border border-ink/10 bg-white text-ink"
          }`}
        >
          <Camera className="h-5 w-5" />
          Escanear QR
        </button>
        <button
          type="button"
          onClick={() => {
            stopScanner();
            setMode("manual");
            setScannerError(null);
          }}
          className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 font-semibold transition focus:outline-none focus:ring-4 focus:ring-leaf/15 ${
            mode === "manual"
              ? "bg-ink text-white"
              : "border border-ink/10 bg-white text-ink"
          }`}
        >
          <Keyboard className="h-5 w-5" />
          Ingresar codigo manualmente
        </button>
      </div>

      {mode === "scan" ? (
        <div className="mt-4 grid gap-3">
          <div className="overflow-hidden rounded-lg border border-ink/10 bg-ink">
            <video
              ref={videoRef}
              className="aspect-[4/3] w-full bg-ink object-cover"
              muted
              playsInline
              aria-label="Vista previa de la camara para escanear el QR del envase"
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-ink/70" aria-live="polite">
              {isStarting ? "Iniciando camara..." : scannerStatus}
            </p>
            <button
              type="button"
              onClick={stopScanner}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-ink/10 bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:border-leaf/40 focus:outline-none focus:ring-4 focus:ring-leaf/15"
            >
              <X className="h-4 w-4" />
              Cerrar camara
            </button>
          </div>
          {scannerError ? (
            <p
              className="rounded-lg border border-clay/25 bg-[#fff1eb] p-3 text-sm font-semibold text-clay"
              role="alert"
            >
              {scannerError}
            </p>
          ) : null}
        </div>
      ) : null}

      <form className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
        <input type="hidden" name="location" value={locationSlug} />
        <label className="grid gap-2">
          <span className="text-sm font-semibold text-ink">Codigo del envase</span>
          <input
            name="code"
            defaultValue={initialCode}
            placeholder="ECO-001"
            autoCapitalize="characters"
            autoComplete="off"
            className="h-12 rounded-lg border border-ink/15 bg-white px-4 text-base font-semibold uppercase text-ink outline-none transition focus:border-leaf focus:ring-4 focus:ring-leaf/10"
          />
        </label>
        <button className="inline-flex h-12 items-center justify-center gap-2 self-end rounded-lg bg-ink px-5 font-semibold text-white transition hover:bg-moss focus:outline-none focus:ring-4 focus:ring-ink/15">
          <Search className="h-4 w-4" />
          Buscar
        </button>
      </form>
      <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-ink/60">
        <QrCode className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
        El escaneo solo identifica el envase. La entrega o devolucion se confirma en el paso
        siguiente.
      </p>
    </section>
  );
}
