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
    <div className="glass-panel p-3 rounded-2xl flex flex-wrap items-center justify-between gap-2">
      {/* Modes Switcher Tabs */}
      <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
        {modes.map((mode) => (
          <button
            key={mode.id}
            onClick={() => onModeChange(mode.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeMode === mode.id
                ? "bg-cyan-500 text-slate-950 shadow-md"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {mode.icon} {mode.label}
          </button>
        ))}
      </div>

      {/* FPS Badge */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-slate-900 text-emerald-400 border border-emerald-500/30">
          FPS: {fps}
        </span>
      </div>
    </div>
  );
};
