// ─── QR Scanner ───────────────────────────────────────────────
// Camera-based QR scanner with manual Host ID input fallback.

import { useEffect, useRef, useState, useCallback } from "react";
import { Html5Qrcode } from "html5-qrcode";

type QRScannerProps = {
  onScan: (hostPeerId: string) => void;
  onClose: () => void;
};

export function QRScanner({ onScan, onClose }: QRScannerProps) {
  const [error, setError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [showManual, setShowManual] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    const elementId = "qr-reader";
    let scanner: Html5Qrcode | null = null;

    const startScanner = async () => {
      try {
        scanner = new Html5Qrcode(elementId);
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            try {
              const data = JSON.parse(decodedText);
              if (data.hostPeerId) {
                onScan(data.hostPeerId);
                scanner?.stop();
              }
            } catch {
              // Might be a plain peer ID string
              if (decodedText.trim()) {
                onScan(decodedText.trim());
                scanner?.stop();
              }
            }
          },
          () => {}
        );
      } catch {
        setError("Acesso à câmera negado ou não disponível");
        setShowManual(true);
      }
    };

    startScanner();

    return () => {
      scanner?.stop().catch(() => {});
    };
  }, [onScan]);

  const handleManualSubmit = useCallback(() => {
    const trimmed = manualCode.trim();
    if (!trimmed) {
      setError("Por favor, digite o ID do Host");
      return;
    }

    // Try parsing as JSON first
    try {
      const data = JSON.parse(trimmed);
      if (data.hostPeerId) {
        onScan(data.hostPeerId);
        return;
      }
    } catch {
      // Not JSON — treat as plain peer ID
    }

    onScan(trimmed);
  }, [manualCode, onScan]);

  return (
    <div className="fixed inset-0 z-50 bg-surface-900/95 flex flex-col items-center justify-center p-6">
      {/* Close */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-10 h-10 rounded-full glass flex items-center justify-center text-white/60 hover:text-white transition-colors cursor-pointer"
      >
        ✕
      </button>

      <h2 className="text-xl font-bold mb-6">Escanear QR Code do Host</h2>

      {!showManual && (
        <div
          id="qr-reader"
          className="w-72 h-72 rounded-2xl overflow-hidden mb-4"
        />
      )}

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

      <button
        onClick={() => setShowManual(!showManual)}
        className="text-sm text-primary-400 hover:text-primary-300 mb-4 cursor-pointer"
      >
        {showManual ? "Usar câmera" : "Digitar ID do Host manualmente"}
      </button>

      {showManual && (
        <div className="w-full max-w-sm flex flex-col gap-3">
          <input
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Cole o ID do Host aqui"
            className="w-full bg-surface-700 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 border border-white/10 focus:border-primary-400 focus:outline-none"
          />
          <button
            onClick={handleManualSubmit}
            className="w-full py-3 bg-primary-500 rounded-xl font-semibold text-white hover:bg-primary-600 transition-colors cursor-pointer"
          >
            Entrar no Jogo
          </button>
        </div>
      )}
    </div>
  );
}
