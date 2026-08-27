"use client";

import dynamic from "next/dynamic";
import { Sparkles } from "lucide-react";

// Tải động Component CameraView và tắt SSR để không bị lỗi khi dùng Web APIs
const CameraView = dynamic(() => import("@/components/CameraView"), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center h-[500px] w-full glass-panel rounded-2xl border border-slate-700/50 p-8">
      <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-cyan-400 font-medium">Đang khởi tạo AI Vision Engine...</p>
      <p className="text-xs text-slate-400 mt-2">Đang nạp mô hình MediaPipe & Face-API</p>
    </div>
  ),
});

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.2),rgba(255,255,255,0))] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 glass-panel p-6 rounded-2xl">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-cyan-400 animate-pulse" />
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 bg-clip-text text-transparent">
                AI Vision Studio
              </h1>
            </div>
            <p className="text-slate-400 text-sm mt-1">
              Hệ thống nhận diện Vật thể, Bàn tay & Khuôn mặt thời gian thực
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
              Real-time AI Active
            </span>
          </div>
        </header>

        {/* Camera Component chính */}
        <CameraView />
      </div>
    </main>
  );
}
