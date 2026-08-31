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
      <div className="glass-card p-4 rounded-xl border border-purple-100 dark:border-purple-900/40 flex items-center gap-3 transition-colors duration-300">
        <div className="p-2.5 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800/60 shadow-xs">
          <Eye className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Khuôn mặt</p>
          <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100">{stats.faces}</p>
        </div>
      </div>

      {/* Hand count */}
      <div className="glass-card p-4 rounded-xl border border-rose-100 dark:border-rose-900/40 flex items-center gap-3 transition-colors duration-300">
        <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 shadow-xs">
          <Hand className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Bàn tay</p>
          <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100">{stats.hands}</p>
        </div>
      </div>

      {/* Object count */}
      <div className="glass-card p-4 rounded-xl border border-cyan-100 dark:border-cyan-900/40 flex items-center gap-3 transition-colors duration-300">
        <div className="p-2.5 rounded-lg bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800/60 shadow-xs">
          <Box className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Đồ vật</p>
          <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100">{stats.objects}</p>
        </div>
      </div>
    </div>
  );
};
