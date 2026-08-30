import React from "react";
import { Box, Layers, BarChart } from "lucide-react";
import { ObjectInventoryItem } from "@/services/ai/types";

interface ObjectInventoryProps {
  inventory: ObjectInventoryItem[];
}

export const ObjectInventory: React.FC<ObjectInventoryProps> = ({
  inventory,
}) => {
  const totalObjects = inventory.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="space-y-6">
      <div className="glass-panel p-5 rounded-2xl border border-cyan-900/50 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Box className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-semibold text-slate-100">
              Kho Đồ Vật Phát Hiện
            </h2>
          </div>
          <span className="text-xs font-medium px-2 py-1 bg-cyan-500/20 text-cyan-400 rounded-md">
            Tổng: {totalObjects}
          </span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed mb-2">
          Danh mục thống kê các đồ vật đang xuất hiện trong khung hình theo thời
          gian thực.
        </p>

        <div className="max-h-80 overflow-y-auto space-y-3 pr-1">
          {inventory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-slate-500 gap-2">
              <Layers className="w-8 h-8 opacity-50" />
              <p className="text-xs">Chưa có đồ vật nào trong khung hình</p>
            </div>
          ) : (
            inventory.map((item, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-2"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-200 capitalize">
                    {item.categoryName}
                  </span>
                  <span className="font-mono text-cyan-400 bg-cyan-900/30 px-2 py-0.5 rounded text-xs">
                    x{item.count}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <BarChart className="w-3 h-3" />
                  <span>
                    Độ tin cậy Max: {Math.round(item.maxScore * 100)}%
                  </span>
                </div>
                {/* Visual Confidence Bar */}
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
                  <div
                    className="h-full bg-cyan-500 rounded-full"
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
