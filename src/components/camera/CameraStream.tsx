import React, { RefObject } from "react";
import { RefreshCw, AlertCircle } from "lucide-react";
import { CameraSettings } from "./CameraControls";

interface CameraStreamProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  isLoading: boolean;
  loadingText: string;
  errorMsg: string | null;
  onRetry?: () => void;
  settings?: CameraSettings;
}

export const CameraStream: React.FC<CameraStreamProps> = ({
  videoRef,
  canvasRef,
  isLoading,
  loadingText,
  errorMsg,
  onRetry,
  settings = { brightness: 100, contrast: 100, saturation: 100 },
}) => {
  const filterStyle = `brightness(${settings.brightness}%) contrast(${settings.contrast}%) saturate(${settings.saturation}%)`;

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-300/80 dark:border-slate-800 aspect-video flex items-center justify-center bg-slate-900 shadow-lg">
      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-6 text-center">
          <RefreshCw className="w-10 h-10 text-cyan-600 dark:text-cyan-400 animate-spin mb-3" />
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{loadingText}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Vui lòng chờ trong giây lát...</p>
        </div>
      )}

      {/* Error Overlay */}
      {errorMsg && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-white/95 dark:bg-slate-900/95 p-6 text-center">
          <AlertCircle className="w-12 h-12 text-rose-500 mb-3" />
          <p className="text-base font-bold text-rose-600 dark:text-rose-400">{errorMsg}</p>
          <button
            onClick={onRetry || (() => window.location.reload())}
            className="mt-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl transition shadow"
          >
            Tải lại trang
          </button>
        </div>
      )}

      {/* Video Stream */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{ filter: filterStyle }}
        className="w-full h-full object-cover transform -scale-x-100 transition-[filter] duration-150"
      />

      {/* Overlay Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none transform -scale-x-100"
      />
    </div>
  );
};
