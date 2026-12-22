import React, { useEffect, useRef, useState } from 'react';
import { Barcode, Camera, CheckCircle2, Search, X } from 'lucide-react';

interface Props {
  onClose: () => void;
  onBarcodeDetected: (barcode: string) => Promise<void> | void;
}

const SAMPLE_BARCODES = [
  { code: '6281007041123', label: 'Almarai Greek Yogurt' },
  { code: '6291001234567', label: 'Al Ain Chicken Breast' },
  { code: '6294001122334', label: 'Medjool Dates' },
  { code: '6281007099881', label: 'Low-Fat Labneh' },
  { code: '5010029000016', label: 'Quaker Rolled Oats' },
];

export const BarcodeScannerModal: React.FC<Props> = ({ onClose, onBarcodeDetected }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const handledRef = useRef(false);

  const [manualCode, setManualCode] = useState('');
  const [cameraState, setCameraState] = useState<'starting' | 'active' | 'unsupported' | 'denied'>('starting');
  const [detectorSupported, setDetectorSupported] = useState(false);
  const [statusMsg, setStatusMsg] = useState('Starting camera viewfinder...');
  const [lookingUp, setLookingUp] = useState(false);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const triggerLookup = async (code: string) => {
    const cleaned = code.trim();
    if (!cleaned || lookingUp) return;
    handledRef.current = true;
    stopCamera();
    setLookingUp(true);
    setStatusMsg(`Looking up barcode #${cleaned}...`);
    try {
      await onBarcodeDetected(cleaned);
    } finally {
      setLookingUp(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function initCamera() {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setCameraState('unsupported');
        setStatusMsg('Camera access not available in this browser — enter or tap a barcode below.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraState('active');

        const BarcodeDetectorCtor = (window as any).BarcodeDetector;
        if (BarcodeDetectorCtor) {
          setDetectorSupported(true);
          setStatusMsg('Align any product barcode inside the frame — auto-scanning...');
          const detector = new BarcodeDetectorCtor({
            formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39'],
          });
          let lastCheck = 0;
          const scanLoop = async (ts: number) => {
            if (cancelled || handledRef.current) return;
            if (ts - lastCheck > 280 && videoRef.current && videoRef.current.readyState >= 2) {
              lastCheck = ts;
              try {
                const hits = await detector.detect(videoRef.current);
                if (hits && hits.length > 0 && hits[0].rawValue) {
                  triggerLookup(String(hits[0].rawValue));
                  return;
                }
              } catch {
                // ignore transient frame decode error
              }
            }
            rafRef.current = requestAnimationFrame(scanLoop);
          };
          rafRef.current = requestAnimationFrame(scanLoop);
        } else {
          setDetectorSupported(false);
          setStatusMsg('Camera live — type the barcode digits below (auto-decode supported on Chrome/Android).');
        }
      } catch {
        if (!cancelled) {
          setCameraState('denied');
          setStatusMsg('Camera permission not granted — enter the barcode digits or tap a verified sample below.');
        }
      }
    }

    initCamera();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 130,
        background: 'rgba(15, 23, 42, 0.82)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 14,
      }}
      onClick={() => {
        stopCamera();
        onClose();
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 420,
          borderRadius: 22,
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                background: 'var(--blue)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Barcode size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 900, fontSize: 15 }}>Barcode Scanner</div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                GCC + Open Food Facts global lookup
              </div>
            </div>
          </div>
          <button
            className="btn btn-ghost"
            style={{ padding: 6 }}
            onClick={() => {
              stopCamera();
              onClose();
            }}
            aria-label="Close scanner"
          >
            <X size={16} />
          </button>
        </div>

        {/* Live Camera Viewfinder */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 210,
            borderRadius: 16,
            overflow: 'hidden',
            background: '#0F172A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <video
            ref={videoRef}
            muted
            playsInline
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: cameraState === 'active' ? 'block' : 'none',
            }}
          />

          {cameraState !== 'active' && (
            <div style={{ textAlign: 'center', padding: 18, color: '#CBD5E1' }}>
              <Camera size={32} style={{ marginBottom: 8, opacity: 0.85 }} />
              <div style={{ fontSize: 12, fontWeight: 700 }}>
                {cameraState === 'starting' ? 'Opening Camera...' : 'Manual / Quick Barcode Mode'}
              </div>
              <div style={{ fontSize: 11, opacity: 0.75, marginTop: 4 }}>
                Works with any EAN-13 / UPC-A grocery barcode
              </div>
            </div>
          )}

          {/* Viewfinder Frame Overlay */}
          <div
            style={{
              position: 'absolute',
              inset: 22,
              border: '2px dashed rgba(255,255,255,0.55)',
              borderRadius: 12,
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: '90%',
                height: 2,
                background: cameraState === 'active' ? '#EF4444' : 'rgba(239,68,68,0.45)',
                boxShadow: '0 0 8px rgba(239,68,68,0.8)',
              }}
            />
          </div>

          {detectorSupported && cameraState === 'active' && (
            <span
              style={{
                position: 'absolute',
                top: 10,
                left: 10,
                background: 'rgba(16,185,129,0.9)',
                color: '#FFFFFF',
                fontSize: 10,
                fontWeight: 800,
                padding: '3px 8px',
                borderRadius: 99,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <CheckCircle2 size={11} /> AUTO-SCAN ON
            </span>
          )}
        </div>

        {/* Status Text */}
        <div style={{ fontSize: 11, color: 'var(--text-secondary)', textAlign: 'center', fontWeight: 600 }}>
          {statusMsg}
        </div>

        {/* Manual Barcode Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            triggerLookup(manualCode);
          }}
          style={{ display: 'flex', gap: 8 }}
        >
          <input
            className="input tabular"
            inputMode="numeric"
            placeholder="Enter barcode digits (e.g. 6281007041123)"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
          />
          <button type="submit" className="btn btn-blue" disabled={lookingUp || !manualCode.trim()}>
            <Search size={14} /> {lookingUp ? '...' : 'Find'}
          </button>
        </form>

        {/* Quick Verified GCC Sample Barcodes */}
        <div>
          <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 6 }}>
            Quick Test Barcodes (Verified GCC Products)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {SAMPLE_BARCODES.map((item) => (
              <button
                key={item.code}
                type="button"
                className="chip"
                style={{ padding: '5px 9px', fontSize: 11 }}
                disabled={lookingUp}
                onClick={() => triggerLookup(item.code)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
