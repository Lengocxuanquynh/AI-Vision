import { FilesetResolver, ObjectDetector, Detection } from "@mediapipe/tasks-vision";
import { ObjectInventoryItem } from "../types";

export class ObjectService {
  private detector: ObjectDetector | null = null;
  private isLoaded = false;

  public async loadModel(
    vision: Awaited<ReturnType<typeof FilesetResolver.forVisionTasks>>,
    onProgress?: (msg: string) => void
  ): Promise<void> {
    if (this.isLoaded) return;
    if (onProgress) onProgress("Đang nạp mô hình Nhận diện Vật thể (MediaPipe)...");

    this.detector = await ObjectDetector.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite",
        delegate: "GPU",
      },
      scoreThreshold: 0.4,
      runningMode: "VIDEO",
    });

    this.isLoaded = true;
  }

  public isModelLoaded(): boolean {
    return this.isLoaded;
  }

  public detect(video: HTMLVideoElement, timestamp: number): Detection[] {
    if (!this.detector || !this.isLoaded) return [];

    try {
      const result = this.detector.detectForVideo(video, timestamp);
      return result.detections || [];
    } catch (e) {
      console.error("Lỗi khi chạy Object Detection:", e);
      return [];
    }
  }

  public buildInventory(detections: Detection[]): ObjectInventoryItem[] {
    const inventoryMap = new Map<string, ObjectInventoryItem>();

    detections.forEach(det => {
      if (det.categories && det.categories.length > 0) {
        const cat = det.categories[0];
        const name = cat.categoryName || "Unknown";
        
        if (inventoryMap.has(name)) {
          const item = inventoryMap.get(name)!;
          item.count += 1;
          item.maxScore = Math.max(item.maxScore, cat.score);
        } else {
          inventoryMap.set(name, {
            categoryName: name,
            count: 1,
            maxScore: cat.score
          });
        }
      }
    });

    return Array.from(inventoryMap.values()).sort((a, b) => b.count - a.count);
  }
}

export const objectService = new ObjectService();
