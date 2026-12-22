import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser';
import { BarcodeFormat, DecodeHintType } from '@zxing/library';
import { Barcode, Camera, CheckCircle2, ImagePlus, RefreshCw, Search, X, Zap } from 'lucide-react';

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

function createBarcodeReader(): BrowserMultiFormatReader {
  const hints = new Map();
  hints.set(DecodeHintType.POSSIBLE_FORMATS, [
    BarcodeFormat.EAN_13,
    BarcodeFormat.EAN_8,
    BarcodeFormat.UPC_A,
    BarcodeFormat.UPC_E,
    BarcodeFormat.CODE_128,
    BarcodeFormat.CODE_39,
    BarcodeFormat.ITF,
  ]);
  hints.set(DecodeHintType.TRY_HARDER, true);
  return new BrowserMultiFormatReader(hints, {
    delayBetweenScanAttempts: 180,
    delayBetweenScanSuccess: 600,
  });
}

export const BarcodeScannerModal: React.FC<Props> = ({ onClose, onBarcodeDetected }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);
  const handledRef = useRef(false);

  const [manualCode, setManualCode] = useState('');
  const [cameraState, setCameraState] = useState<'starting' | 'active' | 'unsupported' | 'denied'>('starting');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceIdx, setDeviceIdx] = useState(0);
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [statusMsg, setStatusMsg] = useState('Starting live barcode camera...');
  const [lookingUp, setLookingUp] = useState(false);

  const stopCamera = () => {
    try {
      controlsRef.current?.stop();
    } catch {
      // ignore stop errors
    }
    controlsRef.current = null;
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
  };

  const triggerLookup = async (raw: string) => {
    const cleaned = raw.replace(/\D+/g, '').trim();
    if (!cleaned || lookingUp) return;
    handledRef.current = true;
    stopCamera();
    setLookingUp(true);
    setStatusMsg(`Detected #${cleaned} — fetching nutrition label...`);
    try {
      await onBarcodeDetected(cleaned);
    } finally {
      setLookingUp(false);
    }
  };

  const startScanner = async (preferredDeviceId?: string) => {
    stopCamera();
    handledRef.current = false;
    setCameraState('starting');
    setTorchSupported(false);
    setTorchOn(false);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraState('unsupported');
      setStatusMsg('Live camera unavailable in this browser — upload a barcode photo or enter digits below.');
      return;
    }

    try {
      const reader = createBarcodeReader();
      readerRef.current = reader;

      const videoConstraints: MediaTrackConstraints = preferredDeviceId
        ? { deviceId: { exact: preferredDeviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
        : { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } };

      const videoEl = videoRef.current;
      if (!videoEl) return;

      const controls = await reader.decodeFromConstraints(
        { video: videoConstraints, audio: false },
        videoEl,
        (result) => {
          if (result && !handledRef.current) {
            const text = result.getText();
            if (text && /\d{6,14}/.test(text.replace(/\D+/g, ''))) {
              triggerLookup(text);
            }
          }
        },
      );

      controlsRef.current = controls;
      setCameraState('active');
      setStatusMsg('Hold barcode steady inside the frame — auto-decoding live...');

      if (typeof controls.switchTorch === 'function') {
        setTorchSupported(true);
      }

      // Discover available cameras for quick front/back switching
      try {
        const allCams = await BrowserMultiFormatReader.listVideoInputDevices();
        setDevices(allCams);
      } catch {
        // ignore device enumeration errors
      }
    } catch {
      setCameraState('denied');
      setStatusMsg('Camera permission blocked or unavailable — snap a photo, type digits, or tap a sample below.');
    }
  };

  useEffect(() => {
    startScanner();
    return () => {
      handledRef.current = true;
      stopCamera();
    };
  }, []);

  const handleSwitchCamera = () => {
    if (devices.length < 2) return;
    const nextIdx = (deviceIdx + 1) % devices.length;
    setDeviceIdx(nextIdx);
    startScanner(devices[nextIdx].deviceId);
  };

  const handleToggleTorch = async () => {
    if (!controlsRef.current?.switchTorch) return;
    try {
      const next = !torchOn;
      await controlsRef.current.switchTorch(next);
      setTorchOn(next);
    } catch {
      setTorchSupported(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMsg('Decoding barcode from photo...');
    const url = URL.createObjectURL(file);
    try {
      const reader = createBarcodeReader();
      const res = await reader.decodeFromImageUrl(url);
      URL.revokeObjectURL(url);
      if (res?.getText()) {
        await triggerLookup(res.getText());
      } else {
        setStatusMsg('Could not read barcode from that photo — try a sharper, closer shot or type the digits.');
      }
    } catch {
      URL.revokeObjectURL(url);
      setStatusMsg('No barcode detected in photo — try holding closer in good lighting or enter digits manually.');
    } finally {
      e.target.value = '';
    }
  };

  return createPortal(
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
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
          maxHeight: '92vh',
          overflowY: 'auto',
          borderRadius: 22,
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 11,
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
              <div style={{ fontWeight: 900, fontSize: 15 }}>Live Barcode Scanner</div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                EAN-13 · UPC-A · GCC + Global Database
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
            height: 225,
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
            autoPlay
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
                {cameraState === 'starting' ? 'Opening Camera...' : 'Photo / Manual Barcode Mode'}
              </div>
              <div style={{ fontSize: 11, opacity: 0.75, marginTop: 4 }}>
                Supports EAN-13, EAN-8, UPC-A, UPC-E &amp; Code-128
              </div>
            </div>
          )}

          {/* Viewfinder Frame Overlay */}
          <div
            style={{
              position: 'absolute',
              inset: '26px 18px',
              border: '2px solid rgba(255,255,255,0.65)',
              borderRadius: 12,
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: '92%',
                height: 2,
                background: cameraState === 'active' ? '#EF4444' : 'rgba(239,68,68,0.45)',
                boxShadow: '0 0 10px rgba(239,68,68,0.9)',
              }}
            />
          </div>

          {cameraState === 'active' && (
            <span
              style={{
                position: 'absolute',
                top: 10,
                left: 10,
                background: 'rgba(16,185,129,0.92)',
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
              <CheckCircle2 size={11} /> LIVE SCANNING
            </span>
          )}

          {/* Camera Controls (Torch + Switch Camera) */}
          {cameraState === 'active' && (
            <div style={{ position: 'absolute', top: 10, right: 10, display: 'flex', gap: 6 }}>
              {torchSupported && (
                <button
                  type="button"
                  onClick={handleToggleTorch}
                  style={{
                    background: torchOn ? '#F59E0B' : 'rgba(15,23,42,0.72)',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: 8,
                    padding: '5px 7px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                  title="Toggle flashlight"
                >
                  <Zap size={13} />
                </button>
              )}
              {devices.length > 1 && (
                <button
                  type="button"
                  onClick={handleSwitchCamera}
                  style={{
                    background: 'rgba(15,23,42,0.72)',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: 8,
                    padding: '5px 7px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                  title="Switch camera"
                >
                  <RefreshCw size={13} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Status Text + Scan From Photo Button */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 600 }}>{statusMsg}</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            style={{ display: 'none' }}
            onChange={handlePhotoUpload}
          />
          <button
            type="button"
            className="chip active"
            style={{ flexShrink: 0, padding: '5px 9px', fontSize: 11 }}
            onClick={() => fileInputRef.current?.click()}
          >
            <ImagePlus size={12} /> Photo
          </button>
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
            placeholder="Or type barcode digits (e.g. 6281007041123)"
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
    </div>,
    document.body,
  );
};
