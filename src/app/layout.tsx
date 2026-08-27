import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Vision Studio - Real-time Object, Face & Gesture Recognition",
  description: "Web app nhận diện khuôn mặt, vật thể và cử chỉ thời gian thực với Next.js, MediaPipe và Face-API.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="antialiased bg-slate-900 text-slate-100 min-h-screen">
        {children}
      </body>
    </html>
  );
}
