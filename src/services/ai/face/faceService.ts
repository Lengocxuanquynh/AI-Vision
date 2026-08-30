import * as faceapi from "@vladmandic/face-api";
import { SavedFace } from "../types";

export class FaceService {
  private isLoaded = false;
  private faceMatcher: faceapi.FaceMatcher | null = null;
  private modelUrl = "https://vladmandic.github.io/face-api/model/";

  public async loadModels(onProgress?: (msg: string) => void): Promise<void> {
    if (this.isLoaded) return;
    if (onProgress) onProgress("Đang nạp mô hình Khuôn mặt (Face-API.js)...");

    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(this.modelUrl),
      faceapi.nets.faceLandmark68Net.loadFromUri(this.modelUrl),
      faceapi.nets.faceRecognitionNet.loadFromUri(this.modelUrl),
    ]);

    this.isLoaded = true;
  }

  public isModelLoaded(): boolean {
    return this.isLoaded;
  }

  public updateFaceMatcher(
    savedFaces: SavedFace[],
    distanceThreshold = 0.6,
  ): void {
    if (savedFaces.length === 0) {
      this.faceMatcher = null;
      return;
    }

    const labeledDescriptors = savedFaces.map(
      (f) =>
        new faceapi.LabeledFaceDescriptors(f.name, [
          new Float32Array(f.descriptor),
        ]),
    );
    this.faceMatcher = new faceapi.FaceMatcher(
      labeledDescriptors,
      distanceThreshold,
    );
  }

  public getFaceMatcher(): faceapi.FaceMatcher | null {
    return this.faceMatcher;
  }

  public async detectFaces(
    video: HTMLVideoElement,
  ): Promise<
    faceapi.WithFaceDescriptor<
      faceapi.WithFaceLandmarks<
        { detection: faceapi.FaceDetection },
        faceapi.FaceLandmarks68
      >
    >[]
  > {
    if (!this.isLoaded) return [];

    return await faceapi
      .detectAllFaces(
        video,
        new faceapi.TinyFaceDetectorOptions({
          inputSize: 224,
          scoreThreshold: 0.5,
        }),
      )
      .withFaceLandmarks()
      .withFaceDescriptors();
  }
}

export const faceService = new FaceService();
