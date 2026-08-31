import { FaceDetection, FaceLandmarks68, WithFaceDescriptor, WithFaceLandmarks } from "@vladmandic/face-api";
import { HandLandmarkerResult, Detection } from "@mediapipe/tasks-vision";

export type AiMode = "all" | "face" | "hand" | "object";

export interface SavedFace {
  name: string;
  descriptor: number[]; // Chuyển từ Float32Array sang mảng thông thường để dễ serialize JSON
}

export interface HandGestureResult {
  gesture: string;
  emoji: string;
  fingerCount: number;
  handedness: string;
}

export interface CustomGesture {
  id?: string;
  name: string;
  vector: number[];
}

export interface CustomObjectItem {
  id?: string;
  name: string;
  features: number[];
}

export interface ObjectInventoryItem {
  categoryName: string;
  count: number;
  maxScore: number;
}

export interface AiDetectionResult {
  faces: WithFaceDescriptor<
    WithFaceLandmarks<{ detection: FaceDetection }, FaceLandmarks68>
  >[];
  objects: Detection[];
  objectInventory?: ObjectInventoryItem[];
  hands: HandLandmarkerResult | null;
  gestures: HandGestureResult[];
  matchedFaces: string[];
}

export interface AiStats {
  faces: number;
  hands: number;
  objects: number;
}
