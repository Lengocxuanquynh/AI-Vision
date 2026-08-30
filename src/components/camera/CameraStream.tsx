import React, { RefObject } from "react";
import { RefreshCw, AlertCircle } from "lucide-react";

interface CameraStreamProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  isLoading: boolean;
  loadingText: string;
  errorMsg: string | null;
  onRetry?: () => void;
}

export const CameraStream: React.FC<CameraStreamProps> = ({
  videoRef,
  canvasRef,
  isLoading,
  loadingText,
  errorMsg,
  onRetry,
}) => {
  return (
    <div className="relative glass-panel rounded-2xl overflow-hidden border border-slate-700/60 aspect-video flex items-center justify-center bg-slate-950">
      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-md p-6 text-center">
          <RefreshCw className="w-10 h-10 text-cyan-400 animate-spin mb-3" />
          <p className="text-sm font-medium text-slate-200">{loadingText}</p>
          <p className="text-xs text-slate-500 mt-2">
            Vui lòng chờ trong giây lát...
          </p>
        </div>
      )}

      {/* Error Overlay */}
      {errorMsg && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/95 p-6 text-center">
          <AlertCircle className="w-12 h-12 text-rose-500 mb-3" />
          <p className="text-base font-semibold text-rose-400">{errorMsg}</p>
          <button
            onClick={onRetry || (() => window.location.reload())}
            className="mt-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-xl transition"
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
        className="w-full h-full object-cover transform -scale-x-100"
      />

      {/* Overlay Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none transform -scale-x-100"
      />
    </div>
  );
};
