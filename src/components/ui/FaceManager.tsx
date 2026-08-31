import React, { useState } from "react";
import { UserPlus, Camera } from "lucide-react";
import { SavedFace } from "@/services/ai/types";

interface FaceManagerProps {
  savedFaces: SavedFace[];
  isLoading: boolean;
  onRegisterFace: (name: string) => void;
  onClearFaces: () => void;
}

export const FaceManager: React.FC<FaceManagerProps> = ({
  savedFaces,
  isLoading,
  onRegisterFace,
  onClearFaces,
}) => {
  const [newPersonName, setNewPersonName] = useState<string>("");

  const handleRegister = () => {
    if (!newPersonName.trim()) return;
    onRegisterFace(newPersonName.trim());
    setNewPersonName("");
  };

  return (
    <div className="space-y-6">
      {/* Register Face Form Card */}
      <div className="glass-panel p-5 rounded-2xl space-y-4 shadow-sm transition-colors duration-300">
        <div className="flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">
            Đăng ký khuôn mặt
          </h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
          Nhìn thẳng vào Camera và nhập tên để lưu vector đặc trưng khuôn mặt vào cơ sở dữ liệu.
        </p>

        <div className="space-y-3">
          <input
            type="text"
            placeholder="Nhập tên người dùng (VD: Anh Nam)..."
            value={newPersonName}
            onChange={(e) => setNewPersonName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleRegister();
            }}
            className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-cyan-600 dark:focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 dark:focus:ring-cyan-950 transition shadow-2xs"
          />
          <button
            onClick={handleRegister}
            disabled={isLoading || !newPersonName.trim()}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-sm shadow-md shadow-cyan-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <Camera className="w-4 h-4" /> Lưu khuôn mặt hiện tại
          </button>
        </div>
      </div>

      {/* Database List Card */}
      <div className="glass-panel p-5 rounded-2xl space-y-4 shadow-sm transition-colors duration-300">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">
            Khuôn mặt đã lưu ({savedFaces.length})
          </h2>
          {savedFaces.length > 0 && (
            <button
              onClick={onClearFaces}
              className="text-xs text-rose-600 dark:text-rose-400 hover:text-rose-700 font-semibold transition cursor-pointer"
            >
              Xóa tất cả
            </button>
          )}
        </div>

        <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
          {savedFaces.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-400 dark:text-slate-500 font-medium">
              Chưa có khuôn mặt nào được đăng ký.
            </div>
          ) : (
            savedFaces.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-sm shadow-2xs"
              >
                <span className="font-semibold text-slate-700 dark:text-slate-200">{item.name}</span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  128-d Vector
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
