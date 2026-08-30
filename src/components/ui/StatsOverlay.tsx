import React from "react";
import { Eye, Hand, Box } from "lucide-react";
import { AiStats } from "@/services/ai/types";

interface StatsOverlayProps {
  stats: AiStats;
}

export const StatsOverlay: React.FC<StatsOverlayProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-3 gap-4">
      {/* Face count */}
      <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center gap-3">
        <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-400">
          <Eye className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-slate-400">Khuôn mặt</p>
          <p className="text-xl font-bold text-slate-100">{stats.faces}</p>
        </div>
      </div>

      {/* Hand count */}
      <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center gap-3">
        <div className="p-2.5 rounded-lg bg-rose-500/10 text-rose-400">
          <Hand className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-slate-400">Bàn tay</p>
          <p className="text-xl font-bold text-slate-100">{stats.hands}</p>
        </div>
      </div>

      {/* Object count */}
      <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center gap-3">
        <div className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-400">
          <Box className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs text-slate-400">Đồ vật</p>
          <p className="text-xl font-bold text-slate-100">{stats.objects}</p>
        </div>
      </div>
    </div>
  );
};
