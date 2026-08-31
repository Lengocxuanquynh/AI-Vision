"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { CheckCircle } from "lucide-react";
import { AiMode, AiStats, SavedFace } from "@/services/ai/types";
import { aiEngine } from "@/services/ai/aiEngine";
import { useCamera } from "@/components/camera/useCamera";
import { CameraStream } from "@/components/camera/CameraStream";
import { CameraControls, CameraSettings } from "@/components/camera/CameraControls";
import { ModeSelector } from "@/components/ui/ModeSelector";
import { StatsOverlay } from "@/components/ui/StatsOverlay";
import { FaceManager } from "@/components/ui/FaceManager";
import { GestureManager } from "@/components/ui/GestureManager";
import { ObjectInventory } from "@/components/ui/ObjectInventory";

const STORAGE_KEY_FACES = "ai_vision_saved_faces";
const STORAGE_KEY_GESTURES = "ai_vision_saved_gestures";
const STORAGE_KEY_CAMERA_SETTINGS = "ai_vision_camera_settings";

export default function CameraView() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentFaceDescriptorRef = useRef<Float32Array | null>(null);
  const currentHandVectorRef = useRef<number[] | null>(null);

  // States
  const [activeMode, setActiveMode] = useState<AiMode>("all");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadingText, setLoadingText] = useState<string>(
    "Khởi tạo mô hình AI...",
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Performance & Detection Stats
  const [fps, setFps] = useState<number>(0);
  const [stats, setStats] = useState<AiStats>({
    faces: 0,
    hands: 0,
    objects: 0,
  });
  const [savedFaces, setSavedFaces] = useState<SavedFace[]>([]);
  const [savedGestures, setSavedGestures] = useState<any[]>([]);
  const [currentInventory, setCurrentInventory] = useState<any[]>([]);
  const [cameraSettings, setCameraSettings] = useState<CameraSettings>({
    brightness: 100,
    contrast: 100,
    saturation: 100,
  });

  // Camera hook
  const { videoRef, error: cameraError, startCamera } = useCamera();

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const loadSavedData = useCallback(() => {
    try {
      const storedFaces = localStorage.getItem(STORAGE_KEY_FACES);
      if (storedFaces) {
        const parsedFaces = JSON.parse(storedFaces);
        setSavedFaces(parsedFaces);
        aiEngine.updateSavedFaces(parsedFaces);
      }

      const storedGestures = localStorage.getItem(STORAGE_KEY_GESTURES);
      if (storedGestures) {
        setSavedGestures(JSON.parse(storedGestures));
      }

      const storedCameraSettings = localStorage.getItem(STORAGE_KEY_CAMERA_SETTINGS);
      if (storedCameraSettings) {
        setCameraSettings(JSON.parse(storedCameraSettings));
      }
    } catch (e) {
      console.error("Lỗi khi đọc dữ liệu LocalStorage:", e);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    async function initAI() {
      try {
        setIsLoading(true);
        await aiEngine.initialize((step, total, msg) => {
          if (isMounted) setLoadingText(`${step}/${total} ${msg}`);
        });
        loadSavedData();
        if (isMounted) setIsLoading(false);
      } catch (err: unknown) {
        console.error("Lỗi khởi tạo AI models:", err);
        if (isMounted) {
          setErrorMsg("Không thể tải mô hình AI. Vui lòng kiểm tra mạng.");
          setIsLoading(false);
        }
      }
    }
    initAI();
    return () => {
      isMounted = false;
    };
  }, [loadSavedData]);

  const displayError = errorMsg || cameraError;

  const handleRegisterFace = (name: string) => {
    if (!currentFaceDescriptorRef.current) {
      showToast("Không tìm thấy khuôn mặt trong khung hình camera!");
      return;
    }
    const descriptorArr = Array.from(currentFaceDescriptorRef.current);
    const updated = [...savedFaces, { name, descriptor: descriptorArr }];
    setSavedFaces(updated);
    localStorage.setItem(STORAGE_KEY_FACES, JSON.stringify(updated));
    aiEngine.updateSavedFaces(updated);
    showToast(`Đã lưu khuôn mặt: ${name}!`);
  };

  const handleClearFaces = () => {
    if (confirm("Xóa tất cả khuôn mặt đã lưu?")) {
      localStorage.removeItem(STORAGE_KEY_FACES);
      setSavedFaces([]);
      aiEngine.updateSavedFaces([]);
      showToast("Đã xóa toàn bộ khuôn mặt!");
    }
  };

  const handleRegisterGesture = (name: string) => {
    if (!currentHandVectorRef.current) {
      showToast("Không phát hiện bàn tay nào trong khung hình!");
      return;
    }
    const updated = [
      ...savedGestures,
      { name, vector: currentHandVectorRef.current },
    ];
    setSavedGestures(updated);
    localStorage.setItem(STORAGE_KEY_GESTURES, JSON.stringify(updated));
    showToast(`Đã lưu cử chỉ: ${name}!`);
  };

  const handleClearGestures = () => {
    if (confirm("Xóa tất cả cử chỉ tùy biến đã lưu?")) {
      localStorage.removeItem(STORAGE_KEY_GESTURES);
      setSavedGestures([]);
      showToast("Đã xóa toàn bộ cử chỉ tùy biến!");
    }
  };

  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();
    let frameCount = 0;

    const renderLoop = async () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (video && canvas && video.readyState >= 2 && aiEngine.isReady()) {
        if (
          canvas.width !== video.videoWidth ||
          canvas.height !== video.videoHeight
        ) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }

        const now = performance.now();
        const { result, stats: frameStats } = await aiEngine.processFrame(
          video,
          canvas,
          activeMode,
          now,
        );

        setStats(frameStats);

        if (result.objectInventory) {
          setCurrentInventory(result.objectInventory);
        }

        if (result.faces.length > 0) {
          currentFaceDescriptorRef.current = result.faces[0].descriptor;
        } else {
          currentFaceDescriptorRef.current = null;
        }

        if (
          result.hands &&
          result.hands.landmarks &&
          result.hands.landmarks.length > 0
        ) {
          const wrist = result.hands.landmarks[0][0];
          let maxDist = 1;
          for (let i = 1; i < 21; i++) {
            const pt = result.hands.landmarks[0][i];
            const d = Math.sqrt(
              Math.pow(pt.x - wrist.x, 2) +
                Math.pow(pt.y - wrist.y, 2) +
                Math.pow(pt.z - wrist.z, 2),
            );
            if (d > maxDist) maxDist = d;
          }
          const vector: number[] = [];
          for (let i = 0; i < 21; i++) {
            const pt = result.hands.landmarks[0][i];
            vector.push(
              (pt.x - wrist.x) / maxDist,
              (pt.y - wrist.y) / maxDist,
              (pt.z - wrist.z) / maxDist,
            );
          }
          currentHandVectorRef.current = vector;
        } else {
          currentHandVectorRef.current = null;
        }

        frameCount++;
        if (now - lastTime >= 1000) {
          setFps(Math.round((frameCount * 1000) / (now - lastTime)));
          frameCount = 0;
          lastTime = now;
        }
      }
      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animId);
  }, [activeMode, videoRef]);

  const renderSidebarPanel = () => {
    if (activeMode === "hand") {
      return (
        <GestureManager
          customGestures={savedGestures}
          isLoading={isLoading}
          onRegisterGesture={handleRegisterGesture}
          onClearGestures={handleClearGestures}
        />
      );
    }
    if (activeMode === "object") {
      return <ObjectInventory inventory={currentInventory} />;
    }
    return (
      <FaceManager
        savedFaces={savedFaces}
        isLoading={isLoading}
        onRegisterFace={handleRegisterFace}
        onClearFaces={handleClearFaces}
      />
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {toastMsg && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2 bg-emerald-500 text-white px-4 py-3 rounded-xl shadow-2xl animate-bounce">
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium text-sm">{toastMsg}</span>
        </div>
      )}

      <div className="lg:col-span-2 space-y-4">
        <ModeSelector
          activeMode={activeMode}
          onModeChange={setActiveMode}
          fps={fps}
        />
        <CameraStream
          videoRef={videoRef}
          canvasRef={canvasRef}
          isLoading={isLoading}
          loadingText={loadingText}
          errorMsg={displayError}
          onRetry={startCamera}
          settings={cameraSettings}
        />
        <CameraControls
          settings={cameraSettings}
          onChange={(newSettings) => {
            setCameraSettings(newSettings);
            localStorage.setItem(STORAGE_KEY_CAMERA_SETTINGS, JSON.stringify(newSettings));
          }}
          onReset={() => {
            const defaultSettings = { brightness: 100, contrast: 100, saturation: 100 };
            setCameraSettings(defaultSettings);
            localStorage.setItem(STORAGE_KEY_CAMERA_SETTINGS, JSON.stringify(defaultSettings));
          }}
        />
        <StatsOverlay stats={stats} />
      </div>

      <div className="space-y-6">{renderSidebarPanel()}</div>
    </div>
  );
}
