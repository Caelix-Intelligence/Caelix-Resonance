import React, { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, Check, X, AlertCircle, Upload } from 'lucide-react';

interface CameraSelfieCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (imageDataUrl: string) => void;
  isDarkTheme?: boolean;
}

export const CameraSelfieCaptureModal: React.FC<CameraSelfieCaptureModalProps> = ({
  isOpen,
  onClose,
  onCapture,
  isDarkTheme = true,
}) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
      setCapturedImage(null);
      setCameraError(null);
    }
    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const startCamera = async () => {
    stopCamera();
    setCameraError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 480 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.warn('Camera access denied or unavailable:', err);
      setCameraError('Geen toegang tot camera of camera niet beschikbaar. Je kunt ook een foto uploaden.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const handleTakeSnap = () => {
    if (!videoRef.current) return;
    setIsCapturing(true);

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    const size = 160; // compact avatar size
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      // Calculate center crop square
      const minDim = Math.min(video.videoWidth || 300, video.videoHeight || 300);
      const startX = ((video.videoWidth || 300) - minDim) / 2;
      const startY = ((video.videoHeight || 300) - minDim) / 2;

      // Draw mirrored / normal face
      ctx.drawImage(video, startX, startY, minDim, minDim, 0, 0, size, size);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      setCapturedImage(dataUrl);
      stopCamera();
    }
    setIsCapturing(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 160;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const minDim = Math.min(img.width, img.height);
          const startX = (img.width - minDim) / 2;
          const startY = (img.height - minDim) / 2;
          ctx.drawImage(img, startX, startY, minDim, minDim, 0, 0, size, size);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          setCapturedImage(dataUrl);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleConfirm = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      onClose();
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    startCamera();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div
        className={`w-full max-w-sm rounded-3xl p-6 border shadow-2xl transition-all ${
          isDarkTheme ? 'bg-zinc-900 border-zinc-700 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">Maak Gezichtsfoto</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">Jouw avatar voor de luistersessie</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera Viewfinder or Preview */}
        <div className="relative w-48 h-48 mx-auto my-4 rounded-full overflow-hidden border-4 border-cyan-500/60 shadow-lg bg-black flex items-center justify-center">
          {capturedImage ? (
            <img
              src={capturedImage}
              alt="Gezichtsfoto"
              className="w-full h-full object-cover"
            />
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover -scale-x-100"
              />
              {/* Circular guide overlay */}
              <div className="absolute inset-0 border-2 border-dashed border-white/40 rounded-full pointer-events-none" />
            </>
          )}

          {cameraError && !capturedImage && (
            <div className="absolute inset-0 p-4 bg-zinc-100 dark:bg-zinc-900/95 flex flex-col items-center justify-center text-center">
              <AlertCircle className="w-8 h-8 text-amber-400 mb-2" />
              <p className="text-xs text-zinc-800 dark:text-zinc-300 mb-3">{cameraError}</p>
            </div>
          )}
        </div>

        {/* Hidden File Input for fallback */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileUpload}
        />

        {/* Action Controls */}
        <div className="space-y-3 mt-4">
          {!capturedImage ? (
            <div className="space-y-2">
              <button
                onClick={handleTakeSnap}
                disabled={isCapturing || Boolean(cameraError)}
                className="w-full py-3 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold flex items-center justify-center gap-2 shadow-md transition disabled:opacity-50"
              >
                <Camera className="w-4 h-4" />
                <span>Foto Maken</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className={`w-full py-2.5 px-4 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition ${
                  isDarkTheme ? 'border-zinc-700 hover:bg-zinc-800 text-zinc-300' : 'border-zinc-300 hover:bg-zinc-100 text-zinc-700'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Foto Uploaden vanuit Galerij</span>
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={handleRetake}
                className={`flex-1 py-3 px-4 rounded-xl border font-semibold flex items-center justify-center gap-2 transition ${
                  isDarkTheme ? 'border-zinc-700 hover:bg-zinc-800 text-zinc-300' : 'border-zinc-300 hover:bg-zinc-100 text-zinc-700'
                }`}
              >
                <RefreshCw className="w-4 h-4" />
                <span>Opnieuw</span>
              </button>

              <button
                onClick={handleConfirm}
                className="flex-1 py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold flex items-center justify-center gap-2 shadow-md transition"
              >
                <Check className="w-4 h-4" />
                <span>Gebruik Foto</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
