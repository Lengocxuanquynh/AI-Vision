import { FilesetResolver, HandLandmarker, HandLandmarkerResult } from "@mediapipe/tasks-vision";
import { HandGestureResult } from "../types";

export class HandService {
  private landmarker: HandLandmarker | null = null;
  private isLoaded = false;

  public async loadModel(
    vision: Awaited<ReturnType<typeof FilesetResolver.forVisionTasks>>,
    onProgress?: (msg: string) => void
  ): Promise<void> {
    if (this.isLoaded) return;
    if (onProgress) onProgress("Đang nạp mô hình Bàn tay & Cử chỉ (MediaPipe)...");

    this.landmarker = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
        delegate: "GPU",
      },
      runningMode: "VIDEO",
      numHands: 2,
    });

    this.isLoaded = true;
  }

  public isModelLoaded(): boolean {
    return this.isLoaded;
  }

  public detect(video: HTMLVideoElement, timestamp: number): HandLandmarkerResult | null {
    if (!this.landmarker || !this.isLoaded) return null;

    try {
      return this.landmarker.detectForVideo(video, timestamp);
    } catch (e) {
      console.error("Lỗi khi chạy Hand Landmark Detection:", e);
      return null;
    }
  }

  public extractNormalizedVector(landmarks: { x: number; y: number; z: number }[]): number[] {
    // Lấy gốc tọa độ là điểm cổ tay (wrist)
    const wrist = landmarks[0];
    const vector: number[] = [];

    // Tính toán khoảng cách lớn nhất để chuẩn hóa scale
    let maxDist = 0;
    for (let i = 1; i < landmarks.length; i++) {
      const dist = Math.sqrt(
        Math.pow(landmarks[i].x - wrist.x, 2) +
        Math.pow(landmarks[i].y - wrist.y, 2) +
        Math.pow(landmarks[i].z - wrist.z, 2)
      );
      if (dist > maxDist) maxDist = dist;
    }

    if (maxDist === 0) maxDist = 1; // Prevent division by zero

    // Chuyển 21 điểm mốc thành vector 63 chiều (relative coords normalized by scale)
    for (let i = 0; i < landmarks.length; i++) {
      vector.push((landmarks[i].x - wrist.x) / maxDist);
      vector.push((landmarks[i].y - wrist.y) / maxDist);
      vector.push((landmarks[i].z - wrist.z) / maxDist);
    }
    return vector;
  }

  public analyzeGestures(handResults: HandLandmarkerResult | null): HandGestureResult[] {
    if (!handResults || !handResults.landmarks) return [];

    return handResults.landmarks.map((landmarks, idx) => {
      const handedness =
        handResults.handednesses && handResults.handednesses[idx] && handResults.handednesses[idx][0]
          ? handResults.handednesses[idx][0].categoryName
          : "Hand";

      return this.recognizeGesture(landmarks, handedness);
    });
  }

  private recognizeGesture(
    landmarks: { x: number; y: number; z: number }[],
    handedness: string
  ): HandGestureResult {
    const isThumbOpen = handedness === "Left" 
      ? landmarks[4].x > landmarks[3].x 
      : landmarks[4].x < landmarks[3].x; 

    const isIndexOpen = landmarks[8].y < landmarks[6].y;
    const isMiddleOpen = landmarks[12].y < landmarks[10].y;
    const isRingOpen = landmarks[16].y < landmarks[14].y;
    const isPinkyOpen = landmarks[20].y < landmarks[18].y;

    const fingerCount = [isIndexOpen, isMiddleOpen, isRingOpen, isPinkyOpen].filter(Boolean).length + (isThumbOpen ? 1 : 0);

    if (fingerCount === 5) return { gesture: "Chào bạn", emoji: "🖐️", fingerCount, handedness };
    if (fingerCount === 0) return { gesture: "Nắm đấm", emoji: "✊", fingerCount, handedness };
    if (isIndexOpen && isMiddleOpen && !isRingOpen && !isPinkyOpen && !isThumbOpen) return { gesture: "Chiến thắng", emoji: "✌️", fingerCount, handedness };
    if (isIndexOpen && !isMiddleOpen && !isRingOpen && !isPinkyOpen && !isThumbOpen) return { gesture: "Số 1", emoji: "☝️", fingerCount, handedness };
    if (isThumbOpen && !isIndexOpen && !isMiddleOpen && !isRingOpen && !isPinkyOpen) {
      const thumbUp = landmarks[4].y < landmarks[3].y;
      if (thumbUp) return { gesture: "Thích", emoji: "👍", fingerCount, handedness };
      else return { gesture: "Không thích", emoji: "👎", fingerCount, handedness };
    }
    if (isThumbOpen && isIndexOpen && !isMiddleOpen && !isRingOpen && !isPinkyOpen) return { gesture: "Bắn súng", emoji: "👉", fingerCount, handedness };
    if (isThumbOpen && isPinkyOpen && !isIndexOpen && !isMiddleOpen && !isRingOpen) return { gesture: "Gọi tôi", emoji: "🤙", fingerCount, handedness };
    if (isThumbOpen && isIndexOpen && !isMiddleOpen && !isRingOpen && isPinkyOpen) return { gesture: "Rock On", emoji: "🤘", fingerCount, handedness };
    if (!isThumbOpen && isIndexOpen && isMiddleOpen && isRingOpen && isPinkyOpen) {
      const dist = Math.sqrt(Math.pow(landmarks[4].x - landmarks[8].x, 2) + Math.pow(landmarks[4].y - landmarks[8].y, 2));
      if (dist < 0.05) return { gesture: "OK", emoji: "👌", fingerCount, handedness };
    }
    if (isThumbOpen && isIndexOpen && !isMiddleOpen && !isRingOpen && !isPinkyOpen) {
      const dist = Math.sqrt(Math.pow(landmarks[4].x - landmarks[8].x, 2) + Math.pow(landmarks[4].y - landmarks[8].y, 2));
      if (dist < 0.08 && landmarks[4].y > landmarks[6].y) {
        return { gesture: "Bắn tim", emoji: "🫰", fingerCount, handedness };
      }
    }
    return { gesture: `${fingerCount} ngón tay`, emoji: "✋", fingerCount, handedness };
  }
}

export const handService = new HandService();
