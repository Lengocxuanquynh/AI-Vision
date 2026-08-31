"use client";

import dynamic from "next/dynamic";
import { Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeProvider";

// Tải động Component CameraView và tắt SSR để không bị lỗi khi dùng Web APIs
const CameraView = dynamic(() => import("@/components/CameraView"), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center h-[500px] w-full glass-panel rounded-2xl p-8 shadow-sm">
      <div className="w-12 h-12 border-4 border-cyan-600 dark:border-cyan-400 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-cyan-700 dark:text-cyan-400 font-semibold">
        Đang khởi tạo AI Vision Engine...
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
        Đang nạp mô hình MediaPipe & Face-API
      </p>
    </div>
  ),
});

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(186,230,253,0.35),rgba(255,255,255,0))] dark:bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(14,165,233,0.15),rgba(15,23,42,0))] p-4 md:p-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 glass-panel p-6 rounded-2xl shadow-sm transition-all duration-300">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-cyan-600 dark:text-cyan-400 animate-pulse" />
              <h1 className="text-2xl md:text-3xl font-extrabold bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 dark:from-cyan-400 dark:via-sky-300 dark:to-indigo-400 bg-clip-text text-transparent">
                AI Vision Studio
              </h1>
            </div>
            <p className="text-slate-600 dark:text-slate-300 text-sm mt-1 font-medium">
              Hệ thống nhận diện Vật thể, Bàn tay & Khuôn mặt thời gian thực
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 flex items-center gap-2 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              Real-time AI Active
            </span>
          </div>
        </header>

        {/* Camera Component chính */}
        <CameraView />

        {/* Footer */}
        <footer className="text-center py-5 border-t border-slate-200/80 mt-8">
          <p className="text-xs text-slate-500 font-medium flex items-center justify-center gap-1.5">
            <span>AI Vision Studio v2.0</span>
            <span>•</span>
            <span>Phát triển trên nền tảng Next.js, MediaPipe & Face-API</span>
          </p>
        </footer>
      </div>
    </main>
  );
}
