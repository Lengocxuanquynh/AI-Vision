import React from "react";
import { Layers, Eye, Hand, Box } from "lucide-react";
import { AiMode } from "@/services/ai/types";

interface ModeSelectorProps {
  activeMode: AiMode;
  onModeChange: (mode: AiMode) => void;
  fps: number;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({
  activeMode,
  onModeChange,
  fps,
}) => {
  const modes: { id: AiMode; label: string; icon: React.ReactNode }[] = [
    { id: "all", label: "Tất cả", icon: <Layers className="w-3.5 h-3.5" /> },
    { id: "face", label: "Khuôn mặt", icon: <Eye className="w-3.5 h-3.5" /> },
    { id: "hand", label: "Bàn tay", icon: <Hand className="w-3.5 h-3.5" /> },
    { id: "object", label: "Đồ vật", icon: <Box className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="glass-panel p-3 rounded-2xl flex flex-wrap items-center justify-between gap-2 transition-colors duration-300">
      {/* Modes Switcher Tabs */}
      <div className="flex items-center gap-1.5 bg-slate-100/90 dark:bg-slate-900/90 p-1.5 rounded-xl border border-slate-200/80 dark:border-slate-800 transition-colors">
        {modes.map((mode) => (
          <button
            key={mode.id}
            onClick={() => onModeChange(mode.id)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeMode === mode.id
                ? "bg-white text-cyan-700 shadow-sm border border-slate-200 dark:bg-slate-800 dark:text-cyan-400 dark:border-slate-700"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60"
            }`}
          >
            {mode.icon} {mode.label}
          </button>
        ))}
      </div>

      {/* FPS Badge */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-mono font-bold px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 shadow-xs">
          FPS: {fps}
        </span>
      </div>
    </div>
  );
};
