import React from "react";
import { Box, Layers, BarChart } from "lucide-react";
import { ObjectInventoryItem } from "@/services/ai/types";

interface ObjectInventoryProps {
  inventory: ObjectInventoryItem[];
}

export const ObjectInventory: React.FC<ObjectInventoryProps> = ({ inventory }) => {
  const totalObjects = inventory.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="space-y-6">
      <div className="glass-panel p-5 rounded-2xl border border-cyan-200/90 dark:border-cyan-900/40 space-y-4 shadow-sm transition-colors duration-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Box className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">Kho Đồ Vật Phát Hiện</h2>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 bg-cyan-100 dark:bg-cyan-950/80 text-cyan-800 dark:text-cyan-300 rounded-md border border-cyan-200 dark:border-cyan-800">
            Tổng: {totalObjects}
          </span>
        </div>
        
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium mb-2">
          Danh mục thống kê các đồ vật đang xuất hiện trong khung hình theo thời gian thực.
        </p>

        <div className="max-h-80 overflow-y-auto space-y-3 pr-1">
          {inventory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-slate-400 dark:text-slate-500 gap-2">
              <Layers className="w-8 h-8 opacity-40" />
              <p className="text-xs font-medium">Chưa có đồ vật nào trong khung hình</p>
            </div>
          ) : (
            inventory.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-2 shadow-2xs"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-slate-700 dark:text-slate-200 capitalize">{item.categoryName}</span>
                  <span className="font-mono font-bold text-cyan-700 dark:text-cyan-300 bg-cyan-100 dark:bg-cyan-950/80 px-2 py-0.5 rounded text-xs border border-cyan-200 dark:border-cyan-800">
                    x{item.count}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  <BarChart className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                  <span>Độ tin cậy Max: {Math.round(item.maxScore * 100)}%</span>
                </div>
                {/* Visual Confidence Bar */}
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mt-1">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full" 
                    style={{ width: `${item.maxScore * 100}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
