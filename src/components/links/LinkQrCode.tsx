"use client";

import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";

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
    <div className="flex items-center gap-5">
      <div className="shrink-0 rounded-[18px] bg-paper p-2">
        <QRCodeCanvas ref={canvasRef} aria-label="QR code for this page" value={url} size={336} style={{ width: "6.5rem", height: "6.5rem" }} bgColor="#ffffff" fgColor="#120339" level="M" marginSize={1} />
      </div>
      <div>
        <p className="mb-3 text-mist">Share this page</p>
        <Button type="button" tone="line" onClick={handleDownload} className="!min-h-11 !px-5 !text-sm">
          <Download className="size-3.5" aria-hidden />
          Save QR code
        </Button>
      </div>
    </div>
  );
}
