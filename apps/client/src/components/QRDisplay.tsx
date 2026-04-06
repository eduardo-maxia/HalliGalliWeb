// ─── QR Display ───────────────────────────────────────────────
// Shows QR code containing the host's PeerJS peer ID for joining.

import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";

type QRDisplayProps = {
  hostPeerId: string;
};

export function QRDisplay({ hostPeerId }: QRDisplayProps) {
  const [copied, setCopied] = useState(false);

  const joinData = JSON.stringify({ hostPeerId });

  const handleCopy = () => {
    navigator.clipboard.writeText(hostPeerId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="flex flex-col items-center gap-4 animate-scale-in">
      {/* QR Code */}
      <div className="bg-white p-4 rounded-2xl shadow-xl">
        <QRCodeSVG
          value={joinData}
          size={180}
          level="M"
          bgColor="#ffffff"
          fgColor="#0c0a1a"
        />
      </div>

      {/* Peer ID */}
      <div className="text-center">
        <p className="text-xs text-white/40 mb-1">ID do Host</p>
        <p className="text-sm font-mono font-bold tracking-wider text-primary-400 break-all px-4">
          {hostPeerId}
        </p>
      </div>

      {/* Copy button */}
      <button
        onClick={handleCopy}
        // Se tiver em light mode tem que botar o texto preto
        className="text-xs text-black/40 hover:text-black/60 transition-colors flex items-center gap-1 cursor-pointer dark:text-white/40 dark:hover:text-white/60"
      >
        {copied ? "✓ Copiado!" : "📋 Copiar ID do Host"}
      </button>
    </div>
  );
}
