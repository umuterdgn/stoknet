"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import { Flashlight, CameraOff } from "lucide-react";

export interface LiveCameraHandle {
  captureFrame: () => string | null;
  flipCamera: () => void;
}

interface LiveCameraBoxProps {
  mode: "barcode" | "ocr";
  active: boolean;
  onBarcodeDetected?: (code: string) => void;
}

export const LiveCameraBox = forwardRef<LiveCameraHandle, LiveCameraBoxProps>(
  function LiveCameraBox({ mode, active, onBarcodeDetected }, ref) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
    const [torchOn, setTorchOn] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const lastDetectedRef = useRef<string>("");

    const stopStream = useCallback(() => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }, []);

    const startStream = useCallback(async () => {
      stopStream();
      setCameraError(null);
      setTorchOn(false);

      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setCameraError("Bu cihazda canlı kamera desteği yok. Fotoğraf çek veya galeri butonlarını kullanın.");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch {
        setCameraError("Kamera izni verilmedi veya kamera bulunamadı. Alt butonlardan fotoğraf seçebilirsiniz.");
      }
    }, [facingMode, stopStream]);

    useEffect(() => {
      if (active) {
        startStream();
      } else {
        stopStream();
      }
      return () => stopStream();
    }, [active, startStream, stopStream]);

    // Native BarcodeDetector polling in barcode mode (Chrome Android, Edge, etc.)
    useEffect(() => {
      if (!active || mode !== "barcode" || !onBarcodeDetected) return;
      if (typeof window === "undefined" || !("BarcodeDetector" in window)) return;

      let cancelled = false;
      type DetectorCtor = new (opts: { formats: string[] }) => {
        detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
      };
      const BarcodeDetectorApi = (window as unknown as { BarcodeDetector: DetectorCtor })
        .BarcodeDetector;
      let detector: InstanceType<DetectorCtor> | null = null;
      try {
        detector = new BarcodeDetectorApi({
          formats: ["ean_13", "ean_8", "code_128", "code_39", "upc_a", "upc_e", "qr_code"],
        });
      } catch {
        return;
      }

      const interval = setInterval(async () => {
        if (cancelled || !detector || !videoRef.current) return;
        if (videoRef.current.readyState < 2) return;
        try {
          const codes = await detector.detect(videoRef.current);
          const raw = codes[0]?.rawValue?.trim();
          if (raw && raw !== lastDetectedRef.current) {
            lastDetectedRef.current = raw;
            onBarcodeDetected(raw);
            setTimeout(() => {
              lastDetectedRef.current = "";
            }, 3000);
          }
        } catch {
          // Ignore single frame errors
        }
      }, 450);

      return () => {
        cancelled = true;
        clearInterval(interval);
      };
    }, [active, mode, onBarcodeDetected]);

    const toggleTorch = async () => {
      if (!streamRef.current) return;
      const track = streamRef.current.getVideoTracks()[0];
      if (!track) return;
      try {
        const next = !torchOn;
        await (
          track as MediaStreamTrack & {
            applyConstraints: (c: unknown) => Promise<void>;
          }
        ).applyConstraints({ advanced: [{ torch: next }] });
        setTorchOn(next);
      } catch {
        // Torch not supported on this device
      }
    };

    useImperativeHandle(ref, () => ({
      captureFrame: () => {
        const video = videoRef.current;
        if (!video || !video.videoWidth) return null;
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/jpeg", 0.9);
      },
      flipCamera: () => {
        setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
      },
    }));

    return (
      <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-black border border-white/[0.08] shadow-inner">
        {cameraError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center text-white/75 gap-2">
            <CameraOff className="w-8 h-8 text-[var(--muted)]" />
            <p className="text-xs leading-relaxed max-w-[260px]">{cameraError}</p>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        )}

        {/* Flashlight toggle button (top-right, white pill like reference screenshots) */}
        {!cameraError && (
          <button
            type="button"
            onClick={toggleTorch}
            aria-label="Fener"
            className={`absolute top-2.5 right-2.5 z-10 w-10 h-8 rounded-lg flex items-center justify-center shadow-md border transition-all active:scale-95 ${
              torchOn
                ? "bg-[#FF9F0A] border-[#FF9F0A]/50 text-white"
                : "bg-[var(--surface)]/95 border-white/[0.08] text-white"
            }`}
          >
            <Flashlight className="w-4 h-4" />
          </button>
        )}

        {/* Overlay Frame matching reference screenshots */}
        {!cameraError && mode === "barcode" && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6">
            <div className="relative w-full h-[38%] rounded-xl border-[2.5px] border-[#0A84FF] shadow-[0_0_0_9999px_rgba(0,0,0,0.22)]">
              <div className="absolute left-1 right-1 bottom-[22%] h-[2px] bg-[#FF453A]/80 shadow-[0_0_6px_rgba(239,68,68,0.9)]" />
            </div>
          </div>
        )}

        {!cameraError && mode === "ocr" && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full h-[80%] rounded-xl border-2 border-dashed border-[var(--accent)]/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.16)]" />
          </div>
        )}
      </div>
    );
  }
);

