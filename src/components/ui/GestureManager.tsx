import React, { useState } from "react";
import { Hand, Save } from "lucide-react";
import { CustomGesture } from "@/services/ai/types";

interface GestureManagerProps {
  customGestures: CustomGesture[];
  isLoading: boolean;
  onRegisterGesture: (name: string) => void;
  onClearGestures: () => void;
}

export const GestureManager: React.FC<GestureManagerProps> = ({
  customGestures,
  isLoading,
  onRegisterGesture,
  onClearGestures,
}) => {
  const [gestureName, setGestureName] = useState<string>("");

  const handleRegister = () => {
    if (!gestureName.trim()) return;
    onRegisterGesture(gestureName.trim());
    setGestureName("");
  };

  return (
    <div className="space-y-6">
      {/* Register Gesture Card */}
      <div className="glass-panel p-5 rounded-2xl border border-rose-200/90 dark:border-rose-900/40 space-y-4 shadow-sm transition-colors duration-300">
        <div className="flex items-center gap-2">
          <Hand className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">Đăng ký Cử chỉ tùy biến</h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
          Đưa bàn tay tạo dáng cử chỉ độc đáo trước Camera và lưu lại thành mẫu tùy chỉnh.
        </p>

        <div className="space-y-3">
          <input
            type="text"
            placeholder="Tên cử chỉ (VD: Bắn tim, Thả tim)..."
            value={gestureName}
            onChange={(e) => setGestureName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleRegister();
            }}
            className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-rose-600 dark:focus:border-rose-400 focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-950 transition shadow-2xs"
          />
          <button
            onClick={handleRegister}
            disabled={isLoading || !gestureName.trim()}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 text-white font-bold text-sm shadow-md shadow-rose-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" /> Lưu cử chỉ tay hiện tại
          </button>
        </div>
      </div>

      {/* Database List Card */}
      <div className="glass-panel p-5 rounded-2xl border border-rose-200/90 dark:border-rose-900/40 space-y-4 shadow-sm transition-colors duration-300">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">
            Cử chỉ đã lưu ({customGestures.length})
          </h2>
          {customGestures.length > 0 && (
            <button
              onClick={onClearGestures}
              className="text-xs text-rose-600 dark:text-rose-400 hover:text-rose-700 font-semibold transition cursor-pointer"
            >
              Xóa tất cả
            </button>
          )}
        </div>

        <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
          {customGestures.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-400 dark:text-slate-500 font-medium">
              Chưa có cử chỉ tay nào được đăng ký.
            </div>
          ) : (
            customGestures.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-sm shadow-2xs"
              >
                <span className="font-semibold text-slate-700 dark:text-slate-200">{item.name}</span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                  63-d Vector
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
