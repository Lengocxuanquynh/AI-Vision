"use client";

import React from "react";
import { Sun, Contrast, Sliders, RotateCcw, Eye } from "lucide-react";

export interface CameraSettings {
  brightness: number; // 50 to 200 (%)
  contrast: number;   // 50 to 200 (%)
  saturation: number; // 0 to 200 (%)
}

interface CameraControlsProps {
  settings: CameraSettings;
  onChange: (newSettings: CameraSettings) => void;
  onReset: () => void;
}

export const CameraControls: React.FC<CameraControlsProps> = ({
  settings,
  onChange,
  onReset,
}) => {
  const isDefault =
    settings.brightness === 100 &&
    settings.contrast === 100 &&
    settings.saturation === 100;

  return (
    <div className="glass-panel p-4 md:p-5 rounded-2xl space-y-4 transition-all duration-300">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Sliders className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
            Điều Chỉnh Ánh Sáng & Hiển Thị Camera
          </h3>
        </div>
        <button
          onClick={onReset}
          disabled={isDefault}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold transition cursor-pointer ${
            isDefault
              ? "opacity-50 cursor-not-allowed text-slate-400 border border-slate-200 dark:border-slate-800"
              : "bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700"
          }`}
          title="Đặt lại mức ánh sáng mặc định (100%)"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Đặt lại</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Brightness Slider */}
        <div className="space-y-2 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/70 dark:border-slate-800">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <Sun className="w-4 h-4 text-amber-500" />
              Độ sáng (Brightness)
            </span>
            <span className="text-cyan-700 dark:text-cyan-400 font-mono px-2 py-0.5 bg-cyan-50 dark:bg-cyan-950/60 rounded border border-cyan-200 dark:border-cyan-800/60">
              {settings.brightness}%
            </span>
          </div>
          <input
            type="range"
            min="50"
            max="200"
            value={settings.brightness}
            onChange={(e) =>
              onChange({ ...settings, brightness: Number(e.target.value) })
            }
            className="w-full accent-cyan-600 dark:accent-cyan-400 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
          />
        </div>

        {/* Contrast Slider */}
        <div className="space-y-2 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/70 dark:border-slate-800">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <Contrast className="w-4 h-4 text-indigo-500" />
              Tương phản (Contrast)
            </span>
            <span className="text-indigo-700 dark:text-indigo-400 font-mono px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/60 rounded border border-indigo-200 dark:border-indigo-800/60">
              {settings.contrast}%
            </span>
          </div>
          <input
            type="range"
            min="50"
            max="200"
            value={settings.contrast}
            onChange={(e) =>
              onChange({ ...settings, contrast: Number(e.target.value) })
            }
            className="w-full accent-indigo-600 dark:accent-indigo-400 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
          />
        </div>

        {/* Saturation Slider */}
        <div className="space-y-2 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/70 dark:border-slate-800">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-emerald-500" />
              Bão hòa (Saturation)
            </span>
            <span className="text-emerald-700 dark:text-emerald-400 font-mono px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 rounded border border-emerald-200 dark:border-emerald-800/60">
              {settings.saturation}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="200"
            value={settings.saturation}
            onChange={(e) =>
              onChange({ ...settings, saturation: Number(e.target.value) })
            }
            className="w-full accent-emerald-600 dark:accent-emerald-400 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
