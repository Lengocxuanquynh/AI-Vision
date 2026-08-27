"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as faceapi from "@vladmandic/face-api";
import { FilesetResolver, ObjectDetector, HandLandmarker } from "@mediapipe/tasks-vision";
import { Camera, UserPlus, Eye, Hand, Box, Layers, RefreshCw, CheckCircle, AlertCircle } from "lucide-react";

interface SavedFace {
  name: string;
  descriptor: number[];
}

export default function CameraView() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // States
  const [activeMode, setActiveMode] = useState<"all" | "face" | "hand" | "object">("all");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadingText, setLoadingText] = useState<string>("Khởi tạo mô hình AI...");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Input đăng ký khuôn mặt
  const [newPersonName, setNewPersonName] = useState<string>("");
  const [savedFaces, setSavedFaces] = useState<SavedFace[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Performance FPS & Stats
  const [fps, setFps] = useState<number>(0);
  const [detectedStats, setDetectedStats] = useState<{ faces: number; hands: number; objects: number }>({
    faces: 0,
    hands: 0,
    objects: 0,
  });

  // AI Detectors Refs
  const objectDetectorRef = useRef<ObjectDetector | null>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const faceMatcherRef = useRef<faceapi.FaceMatcher | null>(null);
  const isAiLoadedRef = useRef<boolean>(false);
  const currentFaceDescriptorRef = useRef<Float32Array | null>(null);

  // Tải danh sách khuôn mặt đã lưu từ LocalStorage
  const loadSavedFaces = useCallback(() => {
    try {
      const stored = localStorage.getItem("ai_vision_saved_faces");
      if (stored) {
        const parsed: SavedFace[] = JSON.parse(stored);
        setSavedFaces(parsed);
        if (parsed.length > 0) {
          const labeledDescriptors = parsed.map(
            (f) => new faceapi.LabeledFaceDescriptors(f.name, [new Float32Array(f.descriptor)])
          );
          faceMatcherRef.current = new faceapi.FaceMatcher(labeledDescriptors, 0.6);
        } else {
          faceMatcherRef.current = null;
        }
      }
    } catch (e) {
      console.error("Lỗi khi đọc LocalStorage khuôn mặt:", e);
    }
  }, []);

  // Khởi tạo các Mô hình AI (MediaPipe & Face-API)
  useEffect(() => {
    let isMounted = true;

    async function initAiModels() {
      try {
        setIsLoading(true);
        setLoadingText("1/3 Đang nạp mô hình Nhận diện Vật thể (MediaPipe)...");

        // 1. MediaPipe Object Detector
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        if (!isMounted) return;
        objectDetectorRef.current = await ObjectDetector.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite",
            delegate: "GPU",
          },
          scoreThreshold: 0.4,
          runningMode: "VIDEO",
        });

        // 2. MediaPipe Hand Landmarker
        if (!isMounted) return;
        setLoadingText("2/3 Đang nạp mô hình Bàn tay & Cử chỉ (MediaPipe)...");
        handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numHands: 2,
        });

        // 3. Face-API.js Models
        if (!isMounted) return;
        setLoadingText("3/3 Đang nạp mô hình Khuôn mặt (Face-API.js)...");
        const MODEL_URL = "https://vladmandic.github.io/face-api/model/";
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);

        loadSavedFaces();

        if (isMounted) {
          isAiLoadedRef.current = true;
          setIsLoading(false);
        }
      } catch (err: unknown) {
        console.error("Lỗi khởi tạo AI models:", err);
        if (isMounted) {
          setErrorMsg("Không thể tải mô hình AI. Vui lòng kiểm tra kết nối mạng của bạn.");
          setIsLoading(false);
        }
      }
    }

    initAiModels();

    return () => {
      isMounted = false;
    };
  }, [loadSavedFaces]);

  // Khởi động Camera Webcam
  useEffect(() => {
    let stream: MediaStream | null = null;

    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Không thể mở Webcam:", err);
        setErrorMsg("Không thể truy cập Camera. Vui lòng cấp quyền truy cập webcam trên trình duyệt.");
      }
    }

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Đăng ký khuôn mặt mới
  const handleRegisterFace = () => {
    if (!newPersonName.trim()) {
      showToast("Vui lòng nhập tên người dùng!");
      return;
    }
    if (!currentFaceDescriptorRef.current) {
      showToast("Không tìm thấy khuôn mặt trong khung hình camera!");
      return;
    }

    const descriptorArr = Array.from(currentFaceDescriptorRef.current);
    const updated = [...savedFaces, { name: newPersonName.trim(), descriptor: descriptorArr }];
    
    setSavedFaces(updated);
    localStorage.setItem("ai_vision_saved_faces", JSON.stringify(updated));

    // Cập nhật FaceMatcher
    const labeledDescriptors = updated.map(
      (f) => new faceapi.LabeledFaceDescriptors(f.name, [new Float32Array(f.descriptor)])
    );
    faceMatcherRef.current = new faceapi.FaceMatcher(labeledDescriptors, 0.6);

    setNewPersonName("");
    showToast(`Đã lưu thành công khuôn mặt: ${newPersonName.trim()}!`);
  };

  // Xóa danh sách khuôn mặt
  const handleClearFaces = () => {
    if (confirm("Bạn có chắc chắn muốn xóa tất cả khuôn mặt đã lưu?")) {
      localStorage.removeItem("ai_vision_saved_faces");
      setSavedFaces([]);
      faceMatcherRef.current = null;
      showToast("Đã xóa toàn bộ dữ liệu khuôn mặt đã lưu!");
    }
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Phân tích cử chỉ ngón tay từ 21 điểm mốc (Hand Landmarks)
  const detectGesture = (landmarks: { x: number; y: number; z: number }[]): string => {
    // 0: Wrist
    // 4: Thumb tip, 3: Thumb IP, 2: Thumb MCP
    // 8: Index tip, 6: Index PIP
    // 12: Middle tip, 10: Middle PIP
    // 16: Ring tip, 14: Ring PIP
    // 20: Pinky tip, 18: Pinky PIP

    const isThumbOpen = landmarks[4].x < landmarks[3].x; // Đối với tay phải / góc nhìn đối diện
    const isIndexOpen = landmarks[8].y < landmarks[6].y;
    const isMiddleOpen = landmarks[12].y < landmarks[10].y;
    const isRingOpen = landmarks[16].y < landmarks[14].y;
    const isPinkyOpen = landmarks[20].y < landmarks[18].y;

    const count = [isIndexOpen, isMiddleOpen, isRingOpen, isPinkyOpen].filter(Boolean).length + (isThumbOpen ? 1 : 0);

    if (isIndexOpen && isMiddleOpen && !isRingOpen && !isPinkyOpen) return "Chiến thắng ✌️";
    if (isIndexOpen && !isMiddleOpen && !isRingOpen && !isPinkyOpen) return "Số 1 ☝️";
    if (count === 5) return "Chào bạn 🖐️";
    if (count === 0) return "Nắm đấm ✊";
    if (isThumbOpen && !isIndexOpen && !isMiddleOpen && !isRingOpen && !isPinkyOpen) return "Thích 👍";

    return `${count} ngón tay`;
  };

  // Vòng lặp Real-time Render & AI Processing
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();
    let frameCount = 0;

    const renderLoop = async () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (video && canvas && video.readyState >= 2 && isAiLoadedRef.current) {
        // Cân bằng kích thước canvas theo video
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          let faceCount = 0;
          let handCount = 0;
          let objectCount = 0;

          const now = performance.now();

          // A. NHẬN DIỆN VẬT THỂ (OBJECT DETECTION)
          if ((activeMode === "all" || activeMode === "object") && objectDetectorRef.current) {
            try {
              const objResults = objectDetectorRef.current.detectForVideo(video, now);
              if (objResults.detections) {
                objectCount = objResults.detections.length;
                objResults.detections.forEach((det) => {
                  if (det.boundingBox && det.categories.length > 0) {
                    const { originX, originY, width, height } = det.boundingBox;
                    const cat = det.categories[0];

                    // Bounding Box Cyan
                    ctx.strokeStyle = "#06b6d4";
                    ctx.lineWidth = 2;
                    ctx.strokeRect(originX, originY, width, height);

                    // Label Background
                    const label = `${cat.categoryName} (${Math.round(cat.score * 100)}%)`;
                    ctx.fillStyle = "rgba(6, 182, 212, 0.85)";
                    ctx.font = "bold 14px sans-serif";
                    const textWidth = ctx.measureText(label).width;
                    ctx.fillRect(originX, Math.max(0, originY - 24), textWidth + 12, 24);

                    ctx.fillStyle = "#ffffff";
                    ctx.fillText(label, originX + 6, Math.max(16, originY - 7));
                  }
                });
              }
            } catch (e) {
              console.error("Lỗi Object Detection:", e);
            }
          }

          // B. NHẬN DIỆN BÀN TAY & CỬ CHỈ (HAND LANDMARKER)
          if ((activeMode === "all" || activeMode === "hand") && handLandmarkerRef.current) {
            try {
              const handResults = handLandmarkerRef.current.detectForVideo(video, now);
              if (handResults.landmarks) {
                handCount = handResults.landmarks.length;
                handResults.landmarks.forEach((landmarks) => {
                  // Vẽ kết nối các điểm mốc bàn tay
                  ctx.fillStyle = "#ec4899";
                  ctx.strokeStyle = "#f43f5e";
                  ctx.lineWidth = 2;

                  landmarks.forEach((pt) => {
                    const x = pt.x * canvas.width;
                    const y = pt.y * canvas.height;
                    ctx.beginPath();
                    ctx.arc(x, y, 4, 0, 2 * Math.PI);
                    ctx.fill();
                  });

                  // Nhận diện cử chỉ
                  const gesture = detectGesture(landmarks);
                  const wristX = landmarks[0].x * canvas.width;
                  const wristY = landmarks[0].y * canvas.height;

                  ctx.fillStyle = "rgba(244, 63, 94, 0.9)";
                  ctx.font = "bold 16px sans-serif";
                  ctx.fillRect(wristX - 10, wristY + 10, ctx.measureText(gesture).width + 16, 28);
                  ctx.fillStyle = "#ffffff";
                  ctx.fillText(gesture, wristX - 2, wristY + 30);
                });
              }
            } catch (e) {
              console.error("Lỗi Hand Landmark:", e);
            }
          }

          // C. NHẬN DIỆN KHUÔN MẶT (FACE-API.JS)
          if (activeMode === "all" || activeMode === "face") {
            try {
              const detections = await faceapi
                .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }))
                .withFaceLandmarks()
                .withFaceDescriptors();

              faceCount = detections.length;

              if (detections.length > 0) {
                // Lưu descriptor của khuôn mặt đầu tiên phục vụ đăng ký
                currentFaceDescriptorRef.current = detections[0].descriptor;

                detections.forEach((det) => {
                  const box = det.detection.box;
                  let label = "Người lạ";

                  if (faceMatcherRef.current) {
                    const match = faceMatcherRef.current.findBestMatch(det.descriptor);
                    if (match.label !== "unknown") {
                      label = `${match.label} (${Math.round((1 - match.distance) * 100)}%)`;
                    }
                  }

                  // Khung nhận diện khuôn mặt
                  ctx.strokeStyle = label.startsWith("Người lạ") ? "#eab308" : "#22c55e";
                  ctx.lineWidth = 3;
                  ctx.strokeRect(box.x, box.y, box.width, box.height);

                  // Vẽ 68 Landmarks khuôn mặt
                  ctx.fillStyle = "#a855f7";
                  det.landmarks.positions.forEach((pt) => {
                    ctx.beginPath();
                    ctx.arc(pt.x, pt.y, 2, 0, 2 * Math.PI);
                    ctx.fill();
                  });

                  // Label Tên
                  ctx.fillStyle = label.startsWith("Người lạ") ? "rgba(234, 179, 8, 0.9)" : "rgba(34, 197, 94, 0.9)";
                  ctx.font = "bold 15px sans-serif";
                  const textW = ctx.measureText(label).width;
                  ctx.fillRect(box.x, Math.max(0, box.y - 26), textW + 14, 26);
                  ctx.fillStyle = "#ffffff";
                  ctx.fillText(label, box.x + 7, Math.max(18, box.y - 8));
                });
              } else {
                currentFaceDescriptorRef.current = null;
              }
            } catch (e) {
              console.error("Lỗi Face Detection:", e);
            }
          }

          setDetectedStats({ faces: faceCount, hands: handCount, objects: objectCount });

          // Tính toán FPS
          frameCount++;
          if (now - lastTime >= 1000) {
            setFps(Math.round((frameCount * 1000) / (now - lastTime)));
            frameCount = 0;
            lastTime = now;
          }
        }
      }

      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animId);
  }, [activeMode]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2 bg-emerald-500 text-white px-4 py-3 rounded-xl shadow-2xl animate-bounce">
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium text-sm">{toastMsg}</span>
        </div>
      )}

      {/* Main Video Screen Container (2 Cols) */}
      <div className="lg:col-span-2 space-y-4">
        {/* Top Control Bar */}
        <div className="glass-panel p-3 rounded-2xl flex flex-wrap items-center justify-between gap-2">
          {/* Modes Switcher */}
          <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveMode("all")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeMode === "all" ? "bg-cyan-500 text-slate-950 shadow-md" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Tất cả
            </button>
            <button
              onClick={() => setActiveMode("face")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeMode === "face" ? "bg-cyan-500 text-slate-950 shadow-md" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Eye className="w-3.5 h-3.5" /> Khuôn mặt
            </button>
            <button
              onClick={() => setActiveMode("hand")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeMode === "hand" ? "bg-cyan-500 text-slate-950 shadow-md" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Hand className="w-3.5 h-3.5" /> Bàn tay
            </button>
            <button
              onClick={() => setActiveMode("object")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeMode === "object" ? "bg-cyan-500 text-slate-950 shadow-md" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Box className="w-3.5 h-3.5" /> Đồ vật
            </button>
          </div>

          {/* FPS Badge */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-slate-900 text-emerald-400 border border-emerald-500/30">
              FPS: {fps}
            </span>
          </div>
        </div>

        {/* Video & Canvas Viewport Card */}
        <div className="relative glass-panel rounded-2xl overflow-hidden border border-slate-700/60 aspect-video flex items-center justify-center bg-slate-950">
          {isLoading && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-md p-6 text-center">
              <RefreshCw className="w-10 h-10 text-cyan-400 animate-spin mb-3" />
              <p className="text-sm font-medium text-slate-200">{loadingText}</p>
              <p className="text-xs text-slate-500 mt-2">Vui lòng chờ trong giây lát...</p>
            </div>
          )}

          {errorMsg && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/95 p-6 text-center">
              <AlertCircle className="w-12 h-12 text-rose-500 mb-3" />
              <p className="text-base font-semibold text-rose-400">{errorMsg}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-xl transition"
              >
                Tải lại trang
              </button>
            </div>
          )}

          {/* Video Stream */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover transform -scale-x-100"
          />

          {/* Overlay Canvas */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none transform -scale-x-100"
          />
        </div>

        {/* Dynamic Detection Counter Badges */}
        <div className="grid grid-cols-3 gap-4">
          <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-400">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Khuôn mặt</p>
              <p className="text-xl font-bold text-slate-100">{detectedStats.faces}</p>
            </div>
          </div>

          <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-rose-500/10 text-rose-400">
              <Hand className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Bàn tay</p>
              <p className="text-xl font-bold text-slate-100">{detectedStats.hands}</p>
            </div>
          </div>

          <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-400">
              <Box className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Đồ vật</p>
              <p className="text-xl font-bold text-slate-100">{detectedStats.objects}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar Control Panel (1 Col) */}
      <div className="space-y-6">
        {/* Register Face Form Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-semibold text-slate-100">Đăng ký khuôn mặt</h2>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Nhìn thẳng vào Camera và nhập tên để lưu vector đặc trưng khuôn mặt vào cơ sở dữ liệu.
          </p>

          <div className="space-y-3">
            <input
              type="text"
              placeholder="Nhập tên người dùng (VD: Anh Nam)..."
              value={newPersonName}
              onChange={(e) => setNewPersonName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition"
            />
            <button
              onClick={handleRegisterFace}
              disabled={isLoading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-semibold text-sm shadow-lg shadow-cyan-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Camera className="w-4 h-4" /> Lưu khuôn mặt hiện tại
            </button>
          </div>
        </div>

        {/* Database List Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-100">Khuôn mặt đã lưu ({savedFaces.length})</h2>
            {savedFaces.length > 0 && (
              <button
                onClick={handleClearFaces}
                className="text-xs text-rose-400 hover:text-rose-300 font-medium transition"
              >
                Xóa tất cả
              </button>
            )}
          </div>

          <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
            {savedFaces.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500">Chưa có khuôn mặt nào được đăng ký.</div>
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
    </div>
  );
}
