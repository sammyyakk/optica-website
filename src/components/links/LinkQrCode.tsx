"use client";

import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download } from "lucide-react";

interface LinkQrCodeProps {
  url: string;
}

export default function LinkQrCode({ url }: LinkQrCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = "bvpoptica-links-qr.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <span aria-hidden className="pointer-events-none absolute -inset-8 bg-[radial-gradient(closest-side,rgb(111_76_255/0.55),rgb(233_30_99/0.18)_60%,transparent)] blur-2xl" />
        <div className="card relative p-2">
        <div className="rounded-[14px] bg-paper p-3">
        <QRCodeCanvas
          ref={canvasRef}
          value={url}
          size={168}
          bgColor="#ffffff"
          fgColor="#120339"
          level="M"
          marginSize={1}
        />
        </div>
        </div>
      </div>
      <button
        type="button"
        onClick={handleDownload}
        className="link-draw inline-flex min-h-11 items-center gap-2 px-2 font-mono text-xs uppercase tracking-[0.14em] text-violet transition-colors duration-300 hover:text-paper"
      >
        <Download className="h-3.5 w-3.5" />
        Save QR code
      </button>
    </div>
  );
}
