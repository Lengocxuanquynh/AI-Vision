import { FilesetResolver } from "@mediapipe/tasks-vision";
import { AiMode, AiDetectionResult, AiStats, SavedFace } from "./types";
import { faceService } from "./face/faceService";
import { objectService } from "./object/objectService";
import { handService } from "./hand/handService";
import { drawFaces } from "./face/faceDrawing";
import { drawObjects } from "./object/objectDrawing";
import { drawHands } from "./hand/handDrawing";

export class AiEngine {
  private isInitialized = false;

  public async initialize(
    onProgress?: (step: number, total: number, message: string) => void,
  ): Promise<void> {
    if (this.isInitialized) return;

    // 1. MediaPipe WASM Resolver
    if (onProgress)
      onProgress(1, 3, "Đang nạp mô hình Nhận diện Vật thể (MediaPipe)...");
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm",
    );

    // 2. Load Object & Hand models
    await objectService.loadModel(vision);
    if (onProgress)
      onProgress(2, 3, "Đang nạp mô hình Bàn tay & Cử chỉ (MediaPipe)...");
    await handService.loadModel(vision);

    // 3. Load Face-API models
    if (onProgress)
      onProgress(3, 3, "Đang nạp mô hình Khuôn mặt (Face-API.js)...");
    await faceService.loadModels();

    this.isInitialized = true;
  }

  public isReady(): boolean {
    return this.isInitialized;
  }

  public updateSavedFaces(savedFaces: SavedFace[]): void {
    faceService.updateFaceMatcher(savedFaces);
  }

  public async processFrame(
    video: HTMLVideoElement,
    canvas: HTMLCanvasElement,
    mode: AiMode,
    timestamp: number,
  ): Promise<{ result: AiDetectionResult; stats: AiStats }> {
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return {
        result: {
          faces: [],
          objects: [],
          hands: null,
          gestures: [],
          matchedFaces: [],
        },
        stats: { faces: 0, hands: 0, objects: 0 },
      };
    }

    // Xóa canvas trước mỗi frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const detectionResult: AiDetectionResult = {
      faces: [],
      objects: [],
      hands: null,
      gestures: [],
      matchedFaces: [],
    };

    // A. NHẬN DIỆN VẬT THỂ (OBJECT DETECTION)
    if (mode === "all" || mode === "object") {
      detectionResult.objects = objectService.detect(video, timestamp);
      detectionResult.objectInventory = objectService.buildInventory(
        detectionResult.objects,
      );
      drawObjects(ctx, detectionResult.objects);
    }

    // B. NHẬN DIỆN BÀN TAY & CỬ CHỈ (HAND LANDMARKER)
    if (mode === "all" || mode === "hand") {
      detectionResult.hands = handService.detect(video, timestamp);
      detectionResult.gestures = handService.analyzeGestures(
        detectionResult.hands,
      );
      if (detectionResult.hands) {
        drawHands(
          ctx,
          detectionResult.hands,
          detectionResult.gestures,
          canvas.width,
          canvas.height,
        );
      }
    }

    // C. NHẬN DIỆN KHUÔN MẶT (FACE-API.JS)
    if (mode === "all" || mode === "face") {
      detectionResult.faces = await faceService.detectFaces(video);
      detectionResult.matchedFaces = drawFaces(
        ctx,
        detectionResult.faces,
        faceService.getFaceMatcher(),
      );
    }

    const stats: AiStats = {
      faces: detectionResult.faces.length,
      hands: detectionResult.hands?.landmarks
        ? detectionResult.hands.landmarks.length
        : 0,
      objects: detectionResult.objects.length,
    };

    return { result: detectionResult, stats };
  }
}

export const aiEngine = new AiEngine();
