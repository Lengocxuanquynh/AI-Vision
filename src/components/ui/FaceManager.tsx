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
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-semibold text-slate-100">
            Đăng ký khuôn mặt
          </h2>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Nhìn thẳng vào Camera và nhập tên để lưu vector đặc trưng khuôn mặt
          vào cơ sở dữ liệu.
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
            className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
          />
          <button
            onClick={handleRegister}
            disabled={isLoading || !newPersonName.trim()}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-semibold text-sm shadow-lg shadow-cyan-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Camera className="w-4 h-4" /> Lưu khuôn mặt hiện tại
          </button>
        </div>
      </div>

      {/* Database List Card */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-100">
            Khuôn mặt đã lưu ({savedFaces.length})
          </h2>
          {savedFaces.length > 0 && (
            <button
              onClick={onClearFaces}
              className="text-xs text-rose-400 hover:text-rose-300 font-medium transition"
            >
              Xóa tất cả
            </button>
          )}
        </div>

        <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
          {savedFaces.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-500">
              Chưa có khuôn mặt nào được đăng ký.
            </div>
          ) : (
            savedFaces.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-sm"
              >
                <span className="font-medium text-slate-200">{item.name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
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
